var rd=Object.defineProperty;var od=(i,t)=>{for(var e in t)rd(i,e,{get:t[e],enumerable:!0})};var ad=0,Yh=1,cd=2;var tf=1,Al=2,Mi=3,ci=0,je=1,In=2,qi=0,Yi=1,No=2,Zh=3,$h=4,Tl=5,hs=100,ld=101,hd=102,ud=103,fd=104,dd=200,El=201,pd=202,md=203,lc=204,Rr=205,gd=206,xd=207,_d=208,vd=209,yd=210,Md=211,bd=212,Sd=213,wd=214,hc=0,uc=1,fc=2,Ws=3,dc=4,pc=5,mc=6,gc=7,Cl=0,Ad=1,Td=2,Zi=0,Ed=1,Cd=2,Rd=3,Pd=4,Id=5,Ld=6,Rl=7;var ef=300,Xs=301,qs=302,xc=303,_c=304,oa=306,Pr=1e3,ds=1001,vc=1002,un=1003,Dd=1004;var no=1005;var Vn=1006,Ia=1007;var Si=1008;var Ti=1009,nf=1010,sf=1011,Ir=1012,Pl=1013,ps=1014,Hn=1015,Or=1016,Il=1017,Ll=1018,Ys=1020,rf=35902,of=1021,af=1022,hn=1023,cf=1024,lf=1025,Vs=1026,Zs=1027,Dl=1028,Ul=1029,hf=1030,Nl=1031;var Fl=1033,Po=33776,Io=33777,Lo=33778,Do=33779,yc=35840,Mc=35841,bc=35842,Sc=35843,wc=36196,Ac=37492,Tc=37496,Ec=37808,Cc=37809,Rc=37810,Pc=37811,Ic=37812,Lc=37813,Dc=37814,Uc=37815,Nc=37816,Fc=37817,Oc=37818,kc=37819,zc=37820,Bc=37821,Uo=36492,Vc=36494,Hc=36495,uf=36283,Gc=36284,Wc=36285,Xc=36286;var Fo=2300,qc=2301,La=2302,Jh=2400,Kh=2401,jh=2402;var Ud=3200,Nd=3201;var ff=0,Fd=1,Xi="",Bn="srgb",tr="srgb-linear",aa="linear",xe="srgb";var As=7680;var Qh=519,Od=512,kd=513,zd=514,df=515,Bd=516,Vd=517,Hd=518,Gd=519,tu=35044,pf=35048;var eu="300 es",wi=2e3,Oo=2001,$i=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Da=Math.PI/180,Yc=180/Math.PI;function kr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[t&255]+nn[t>>8&255]+"-"+nn[t>>16&15|64]+nn[t>>24&255]+"-"+nn[e&63|128]+nn[e>>8&255]+"-"+nn[e>>16&255]+nn[e>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function cn(i,t,e){return Math.max(t,Math.min(e,i))}function Wd(i,t){return(i%t+t)%t}function Ua(i,t,e){return(1-e)*i+e*t}function _r(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function bn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Nt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(cn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Bt=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],m=n[8],x=s[0],g=s[3],p=s[6],v=s[1],y=s[4],_=s[7],R=s[2],T=s[5],C=s[8];return r[0]=o*x+a*v+c*R,r[3]=o*g+a*y+c*T,r[6]=o*p+a*_+c*C,r[1]=l*x+u*v+h*R,r[4]=l*g+u*y+h*T,r[7]=l*p+u*_+h*C,r[2]=f*x+d*v+m*R,r[5]=f*g+d*y+m*T,r[8]=f*p+d*_+m*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,f=a*c-u*r,d=l*r-o*c,m=e*h+n*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=h*x,t[1]=(s*l-u*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Na.makeScale(t,e)),this}rotate(t){return this.premultiply(Na.makeRotation(-t)),this}translate(t,e){return this.premultiply(Na.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Na=new Bt;function mf(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ko(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xd(){let i=ko("canvas");return i.style.display="block",i}var nu={};function Tr(i){i in nu||(nu[i]=!0,console.warn(i))}function qd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Yd(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Zd(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var oe={enabled:!0,workingColorSpace:tr,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===xe&&(i.r=Ai(i.r),i.g=Ai(i.g),i.b=Ai(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===xe&&(i.r=Hs(i.r),i.g=Hs(i.g),i.b=Hs(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Xi?aa:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Ai(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var iu=[.64,.33,.3,.6,.15,.06],su=[.2126,.7152,.0722],ru=[.3127,.329],ou=new Bt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),au=new Bt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[tr]:{primaries:iu,whitePoint:ru,transfer:aa,toXYZ:ou,fromXYZ:au,luminanceCoefficients:su,workingColorSpaceConfig:{unpackColorSpace:Bn},outputColorSpaceConfig:{drawingBufferColorSpace:Bn}},[Bn]:{primaries:iu,whitePoint:ru,transfer:xe,toXYZ:ou,fromXYZ:au,luminanceCoefficients:su,outputColorSpaceConfig:{drawingBufferColorSpace:Bn}}});var Ts,Zc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ts===void 0&&(Ts=ko("canvas")),Ts.width=t.width,Ts.height=t.height;let n=Ts.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ts}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ko("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ai(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ai(e[n]/255)*255):e[n]=Ai(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},$d=0,zo=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=kr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Fa(s[o].image)):r.push(Fa(s[o]))}else r=Fa(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Fa(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Zc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Jd=0,Ln=class i extends $i{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ds,s=ds,r=Vn,o=Si,a=hn,c=Ti,l=i.DEFAULT_ANISOTROPY,u=Xi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=kr(),this.name="",this.source=new zo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Nt(0,0),this.repeat=new Nt(1,1),this.center=new Nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Bt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ef)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pr:t.x=t.x-Math.floor(t.x);break;case ds:t.x=t.x<0?0:1;break;case vc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pr:t.y=t.y-Math.floor(t.y);break;case ds:t.y=t.y<0?0:1;break;case vc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ln.DEFAULT_IMAGE=null;Ln.DEFAULT_MAPPING=ef;Ln.DEFAULT_ANISOTROPY=1;var be=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],m=c[9],x=c[2],g=c[6],p=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(m+g)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(l+1)/2,_=(d+1)/2,R=(p+1)/2,T=(u+f)/4,C=(h+x)/4,I=(m+g)/4;return y>_&&y>R?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=T/n,r=C/n):_>R?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=T/s,r=I/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=C/r,s=I/r),this.set(n,s,r,e),this}let v=Math.sqrt((g-m)*(g-m)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(h-x)/v,this.z=(f-u)/v,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},$c=class extends $i{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Vn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ln(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new zo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ei=class extends $c{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Bo=class extends Ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=ds,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Jc=class extends Ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=ds,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var fn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[o+0],d=r[o+1],m=r[o+2],x=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=x;return}if(h!==x||c!==f||l!==d||u!==m){let g=1-a,p=c*f+l*d+u*m+h*x,v=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let R=Math.sqrt(y),T=Math.atan2(R,p*v);g=Math.sin(g*T)/R,a=Math.sin(a*T)/R}let _=a*v;if(c=c*g+f*_,l=l*g+d*_,u=u*g+m*_,h=h*g+x*_,g===1-a){let R=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=R,l*=R,u*=R,h*=R}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[o],f=r[o+1],d=r[o+2],m=r[o+3];return t[e]=a*m+u*h+c*d-l*f,t[e+1]=c*m+u*f+l*h-a*d,t[e+2]=l*m+u*d+a*f-c*h,t[e+3]=u*m-a*h-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),h=a(r/2),f=c(n/2),d=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=f*u*h+l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h-f*d*m;break;case"YXZ":this._x=f*u*h+l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h+f*d*m;break;case"ZXY":this._x=f*u*h-l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h-f*d*m;break;case"ZYX":this._x=f*u*h-l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h+f*d*m;break;case"YZX":this._x=f*u*h+l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h-f*d*m;break;case"XZY":this._x=f*u*h-l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(cn(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-e)*u)/l,f=Math.sin(e*u)/l;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(cu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(cu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Oa.copy(this).projectOnVector(t),this.sub(Oa)}reflect(t){return this.sub(Oa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(cn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Oa=new L,cu=new fn,Ci=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Kn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Kn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Kn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Kn):Kn.fromBufferAttribute(r,o),Kn.applyMatrix4(t.matrixWorld),this.expandByPoint(Kn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),io.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),io.copy(n.boundingBox)),io.applyMatrix4(t.matrixWorld),this.union(io)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Kn),Kn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(vr),so.subVectors(this.max,vr),Es.subVectors(t.a,vr),Cs.subVectors(t.b,vr),Rs.subVectors(t.c,vr),zi.subVectors(Cs,Es),Bi.subVectors(Rs,Cs),is.subVectors(Es,Rs);let e=[0,-zi.z,zi.y,0,-Bi.z,Bi.y,0,-is.z,is.y,zi.z,0,-zi.x,Bi.z,0,-Bi.x,is.z,0,-is.x,-zi.y,zi.x,0,-Bi.y,Bi.x,0,-is.y,is.x,0];return!ka(e,Es,Cs,Rs,so)||(e=[1,0,0,0,1,0,0,0,1],!ka(e,Es,Cs,Rs,so))?!1:(ro.crossVectors(zi,Bi),e=[ro.x,ro.y,ro.z],ka(e,Es,Cs,Rs,so))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Kn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Kn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(gi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},gi=[new L,new L,new L,new L,new L,new L,new L,new L],Kn=new L,io=new Ci,Es=new L,Cs=new L,Rs=new L,zi=new L,Bi=new L,is=new L,vr=new L,so=new L,ro=new L,ss=new L;function ka(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ss.fromArray(i,r);let a=s.x*Math.abs(ss.x)+s.y*Math.abs(ss.y)+s.z*Math.abs(ss.z),c=t.dot(ss),l=e.dot(ss),u=n.dot(ss);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Kd=new Ci,yr=new L,za=new L,Ri=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Kd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;yr.subVectors(t,this.center);let e=yr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(yr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(za.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(yr.copy(t.center).add(za)),this.expandByPoint(yr.copy(t.center).sub(za))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},xi=new L,Ba=new L,oo=new L,Vi=new L,Va=new L,ao=new L,Ha=new L,Lr=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,xi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=xi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(xi.copy(this.origin).addScaledVector(this.direction,e),xi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ba.copy(t).add(e).multiplyScalar(.5),oo.copy(e).sub(t).normalize(),Vi.copy(this.origin).sub(Ba);let r=t.distanceTo(e)*.5,o=-this.direction.dot(oo),a=Vi.dot(this.direction),c=-Vi.dot(oo),l=Vi.lengthSq(),u=Math.abs(1-o*o),h,f,d,m;if(u>0)if(h=o*c-a,f=o*a-c,m=r*u,h>=0)if(f>=-m)if(f<=m){let x=1/u;h*=x,f*=x,d=h*(h+o*f+2*a)+f*(o*h+f+2*c)+l}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f<=-m?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=m?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ba).addScaledVector(oo,f),d}intersectSphere(t,e){xi.subVectors(t.center,this.origin);let n=xi.dot(this.direction),s=xi.dot(xi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,xi)!==null}intersectTriangle(t,e,n,s,r){Va.subVectors(e,t),ao.subVectors(n,t),Ha.crossVectors(Va,ao);let o=this.direction.dot(Ha),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Vi.subVectors(this.origin,t);let c=a*this.direction.dot(ao.crossVectors(Vi,ao));if(c<0)return null;let l=a*this.direction.dot(Va.cross(Vi));if(l<0||c+l>o)return null;let u=-a*Vi.dot(Ha);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ue=class i{constructor(t,e,n,s,r,o,a,c,l,u,h,f,d,m,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,u,h,f,d,m,x,g)}set(t,e,n,s,r,o,a,c,l,u,h,f,d,m,x,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=m,p[11]=x,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Ps.setFromMatrixColumn(t,0).length(),r=1/Ps.setFromMatrixColumn(t,1).length(),o=1/Ps.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,d=o*h,m=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=d+m*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=m+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,d=c*h,m=l*u,x=l*h;e[0]=f+x*a,e[4]=m*a-d,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-m,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,d=c*h,m=l*u,x=l*h;e[0]=f-x*a,e[4]=-o*h,e[8]=m+d*a,e[1]=d+m*a,e[5]=o*u,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,d=o*h,m=a*u,x=a*h;e[0]=c*u,e[4]=m*l-d,e[8]=f*l+x,e[1]=c*h,e[5]=x*l+f,e[9]=d*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,m=a*c,x=a*l;e[0]=c*u,e[4]=x-f*h,e[8]=m*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=d*h+m,e[10]=f-x*h}else if(t.order==="XZY"){let f=o*c,d=o*l,m=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=f*h+x,e[5]=o*u,e[9]=d*h-m,e[2]=m*h-d,e[6]=a*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(jd,t,Qd)}lookAt(t,e,n){let s=this.elements;return Rn.subVectors(t,e),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),Hi.crossVectors(n,Rn),Hi.lengthSq()===0&&(Math.abs(n.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),Hi.crossVectors(n,Rn)),Hi.normalize(),co.crossVectors(Rn,Hi),s[0]=Hi.x,s[4]=co.x,s[8]=Rn.x,s[1]=Hi.y,s[5]=co.y,s[9]=Rn.y,s[2]=Hi.z,s[6]=co.z,s[10]=Rn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],m=n[2],x=n[6],g=n[10],p=n[14],v=n[3],y=n[7],_=n[11],R=n[15],T=s[0],C=s[4],I=s[8],b=s[12],M=s[1],E=s[5],N=s[9],U=s[13],z=s[2],X=s[6],B=s[10],Z=s[14],V=s[3],j=s[7],st=s[11],xt=s[15];return r[0]=o*T+a*M+c*z+l*V,r[4]=o*C+a*E+c*X+l*j,r[8]=o*I+a*N+c*B+l*st,r[12]=o*b+a*U+c*Z+l*xt,r[1]=u*T+h*M+f*z+d*V,r[5]=u*C+h*E+f*X+d*j,r[9]=u*I+h*N+f*B+d*st,r[13]=u*b+h*U+f*Z+d*xt,r[2]=m*T+x*M+g*z+p*V,r[6]=m*C+x*E+g*X+p*j,r[10]=m*I+x*N+g*B+p*st,r[14]=m*b+x*U+g*Z+p*xt,r[3]=v*T+y*M+_*z+R*V,r[7]=v*C+y*E+_*X+R*j,r[11]=v*I+y*N+_*B+R*st,r[15]=v*b+y*U+_*Z+R*xt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],f=t[10],d=t[14],m=t[3],x=t[7],g=t[11],p=t[15];return m*(+r*c*h-s*l*h-r*a*f+n*l*f+s*a*d-n*c*d)+x*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*u-r*c*u)+g*(+e*l*h-e*a*d-r*o*h+n*o*d+r*a*u-n*l*u)+p*(-s*a*u-e*c*h+e*a*f+s*o*h-n*o*f+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],f=t[10],d=t[11],m=t[12],x=t[13],g=t[14],p=t[15],v=h*g*l-x*f*l+x*c*d-a*g*d-h*c*p+a*f*p,y=m*f*l-u*g*l-m*c*d+o*g*d+u*c*p-o*f*p,_=u*x*l-m*h*l+m*a*d-o*x*d-u*a*p+o*h*p,R=m*h*c-u*x*c-m*a*f+o*x*f+u*a*g-o*h*g,T=e*v+n*y+s*_+r*R;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/T;return t[0]=v*C,t[1]=(x*f*r-h*g*r-x*s*d+n*g*d+h*s*p-n*f*p)*C,t[2]=(a*g*r-x*c*r+x*s*l-n*g*l-a*s*p+n*c*p)*C,t[3]=(h*c*r-a*f*r-h*s*l+n*f*l+a*s*d-n*c*d)*C,t[4]=y*C,t[5]=(u*g*r-m*f*r+m*s*d-e*g*d-u*s*p+e*f*p)*C,t[6]=(m*c*r-o*g*r-m*s*l+e*g*l+o*s*p-e*c*p)*C,t[7]=(o*f*r-u*c*r+u*s*l-e*f*l-o*s*d+e*c*d)*C,t[8]=_*C,t[9]=(m*h*r-u*x*r-m*n*d+e*x*d+u*n*p-e*h*p)*C,t[10]=(o*x*r-m*a*r+m*n*l-e*x*l-o*n*p+e*a*p)*C,t[11]=(u*a*r-o*h*r-u*n*l+e*h*l+o*n*d-e*a*d)*C,t[12]=R*C,t[13]=(u*x*s-m*h*s+m*n*f-e*x*f-u*n*g+e*h*g)*C,t[14]=(m*a*s-o*x*s-m*n*c+e*x*c+o*n*g-e*a*g)*C,t[15]=(o*h*s-u*a*s+u*n*c-e*h*c-o*n*f+e*a*f)*C,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,f=r*l,d=r*u,m=r*h,x=o*u,g=o*h,p=a*h,v=c*l,y=c*u,_=c*h,R=n.x,T=n.y,C=n.z;return s[0]=(1-(x+p))*R,s[1]=(d+_)*R,s[2]=(m-y)*R,s[3]=0,s[4]=(d-_)*T,s[5]=(1-(f+p))*T,s[6]=(g+v)*T,s[7]=0,s[8]=(m+y)*C,s[9]=(g-v)*C,s[10]=(1-(f+x))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Ps.set(s[0],s[1],s[2]).length(),o=Ps.set(s[4],s[5],s[6]).length(),a=Ps.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],jn.copy(this);let l=1/r,u=1/o,h=1/a;return jn.elements[0]*=l,jn.elements[1]*=l,jn.elements[2]*=l,jn.elements[4]*=u,jn.elements[5]*=u,jn.elements[6]*=u,jn.elements[8]*=h,jn.elements[9]*=h,jn.elements[10]*=h,e.setFromRotationMatrix(jn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=wi){let c=this.elements,l=2*r/(e-t),u=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),d,m;if(a===wi)d=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Oo)d=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=wi){let c=this.elements,l=1/(e-t),u=1/(n-s),h=1/(o-r),f=(e+t)*l,d=(n+s)*u,m,x;if(a===wi)m=(o+r)*h,x=-2*h;else if(a===Oo)m=r*h,x=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=x,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ps=new L,jn=new ue,jd=new L(0,0,0),Qd=new L(1,1,1),Hi=new L,co=new L,Rn=new L,lu=new ue,hu=new fn,Gn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-cn(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(cn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-cn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(cn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-cn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return lu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(lu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return hu.setFromEuler(this),this.setFromQuaternion(hu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Gn.DEFAULT_ORDER="XYZ";var Vo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},tp=0,uu=new L,Is=new fn,_i=new ue,lo=new L,Mr=new L,ep=new L,np=new fn,fu=new L(1,0,0),du=new L(0,1,0),pu=new L(0,0,1),mu={type:"added"},ip={type:"removed"},Ls={type:"childadded",child:null},Ga={type:"childremoved",child:null},Qe=class i extends $i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:tp++}),this.uuid=kr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new L,e=new Gn,n=new fn,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ue},normalMatrix:{value:new Bt}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Vo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.multiply(Is),this}rotateOnWorldAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.premultiply(Is),this}rotateX(t){return this.rotateOnAxis(fu,t)}rotateY(t){return this.rotateOnAxis(du,t)}rotateZ(t){return this.rotateOnAxis(pu,t)}translateOnAxis(t,e){return uu.copy(t).applyQuaternion(this.quaternion),this.position.add(uu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(fu,t)}translateY(t){return this.translateOnAxis(du,t)}translateZ(t){return this.translateOnAxis(pu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_i.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?lo.copy(t):lo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_i.lookAt(Mr,lo,this.up):_i.lookAt(lo,Mr,this.up),this.quaternion.setFromRotationMatrix(_i),s&&(_i.extractRotation(s.matrixWorld),Is.setFromRotationMatrix(_i),this.quaternion.premultiply(Is.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(mu),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ip),Ga.child=t,this.dispatchEvent(Ga),Ga.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_i.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_i.multiply(t.parent.matrixWorld)),t.applyMatrix4(_i),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(mu),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,t,ep),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,np,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Qe.DEFAULT_UP=new L(0,1,0);Qe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Qn=new L,vi=new L,Wa=new L,yi=new L,Ds=new L,Us=new L,gu=new L,Xa=new L,qa=new L,Ya=new L,Za=new be,$a=new be,Ja=new be,us=class i{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Qn.subVectors(t,e),s.cross(Qn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Qn.subVectors(s,e),vi.subVectors(n,e),Wa.subVectors(t,e);let o=Qn.dot(Qn),a=Qn.dot(vi),c=Qn.dot(Wa),l=vi.dot(vi),u=vi.dot(Wa),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-a*u)*f,m=(o*u-a*c)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,yi)===null?!1:yi.x>=0&&yi.y>=0&&yi.x+yi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,yi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,yi.x),c.addScaledVector(o,yi.y),c.addScaledVector(a,yi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return Za.setScalar(0),$a.setScalar(0),Ja.setScalar(0),Za.fromBufferAttribute(t,e),$a.fromBufferAttribute(t,n),Ja.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Za,r.x),o.addScaledVector($a,r.y),o.addScaledVector(Ja,r.z),o}static isFrontFacing(t,e,n,s){return Qn.subVectors(n,e),vi.subVectors(t,e),Qn.cross(vi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Qn.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),Qn.cross(vi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Ds.subVectors(s,n),Us.subVectors(r,n),Xa.subVectors(t,n);let c=Ds.dot(Xa),l=Us.dot(Xa);if(c<=0&&l<=0)return e.copy(n);qa.subVectors(t,s);let u=Ds.dot(qa),h=Us.dot(qa);if(u>=0&&h<=u)return e.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(Ds,o);Ya.subVectors(t,r);let d=Ds.dot(Ya),m=Us.dot(Ya);if(m>=0&&d<=m)return e.copy(r);let x=d*l-c*m;if(x<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(Us,a);let g=u*m-d*h;if(g<=0&&h-u>=0&&d-m>=0)return gu.subVectors(r,s),a=(h-u)/(h-u+(d-m)),e.copy(s).addScaledVector(gu,a);let p=1/(g+x+f);return o=x*p,a=f*p,e.copy(n).addScaledVector(Ds,o).addScaledVector(Us,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},gf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Gi={h:0,s:0,l:0},ho={h:0,s:0,l:0};function Ka(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var At=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Bn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=Wd(t,1),e=cn(e,0,1),n=cn(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Ka(o,r,t+1/3),this.g=Ka(o,r,t),this.b=Ka(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Bn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Bn){let n=gf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}copyLinearToSRGB(t){return this.r=Hs(t.r),this.g=Hs(t.g),this.b=Hs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Bn){return oe.fromWorkingColorSpace(sn.copy(this),t),Math.round(cn(sn.r*255,0,255))*65536+Math.round(cn(sn.g*255,0,255))*256+Math.round(cn(sn.b*255,0,255))}getHexString(t=Bn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(sn.copy(this),e);let n=sn.r,s=sn.g,r=sn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(sn.copy(this),e),t.r=sn.r,t.g=sn.g,t.b=sn.b,t}getStyle(t=Bn){oe.fromWorkingColorSpace(sn.copy(this),t);let e=sn.r,n=sn.g,s=sn.b;return t!==Bn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Gi),this.setHSL(Gi.h+t,Gi.s+e,Gi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Gi),t.getHSL(ho);let n=Ua(Gi.h,ho.h,e),s=Ua(Gi.s,ho.s,e),r=Ua(Gi.l,ho.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sn=new At;At.NAMES=gf;var sp=0,Pi=class extends $i{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sp++}),this.uuid=kr(),this.name="",this.blending=Yi,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lc,this.blendDst=Rr,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new At(0,0,0),this.blendAlpha=0,this.depthFunc=Ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Qh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=As,this.stencilZFail=As,this.stencilZPass=As,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Yi&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==lc&&(n.blendSrc=this.blendSrc),this.blendDst!==Rr&&(n.blendDst=this.blendDst),this.blendEquation!==hs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ws&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Qh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==As&&(n.stencilFail=this.stencilFail),this.stencilZFail!==As&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==As&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ho=class extends Pi{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new At(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.combine=Cl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var ke=new L,uo=new Nt,Kt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=tu,this.updateRanges=[],this.gpuType=Hn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)uo.fromBufferAttribute(this,e),uo.applyMatrix3(t),this.setXY(e,uo.x,uo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=_r(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=bn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=_r(e,this.array)),e}setX(t,e){return this.normalized&&(e=bn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=_r(e,this.array)),e}setY(t,e){return this.normalized&&(e=bn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=_r(e,this.array)),e}setZ(t,e){return this.normalized&&(e=bn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=_r(e,this.array)),e}setW(t,e){return this.normalized&&(e=bn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=bn(e,this.array),n=bn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=bn(e,this.array),n=bn(n,this.array),s=bn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=bn(e,this.array),n=bn(n,this.array),s=bn(s,this.array),r=bn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==tu&&(t.usage=this.usage),t}};var Go=class extends Kt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Wo=class extends Kt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ee=class extends Kt{constructor(t,e,n){super(new Float32Array(t),e,n)}},rp=0,zn=new ue,ja=new Qe,Ns=new L,Pn=new Ci,br=new Ci,qe=new L,Yt=class i extends $i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=kr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(mf(t)?Wo:Go)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Bt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return zn.makeRotationFromQuaternion(t),this.applyMatrix4(zn),this}rotateX(t){return zn.makeRotationX(t),this.applyMatrix4(zn),this}rotateY(t){return zn.makeRotationY(t),this.applyMatrix4(zn),this}rotateZ(t){return zn.makeRotationZ(t),this.applyMatrix4(zn),this}translate(t,e,n){return zn.makeTranslation(t,e,n),this.applyMatrix4(zn),this}scale(t,e,n){return zn.makeScale(t,e,n),this.applyMatrix4(zn),this}lookAt(t){return ja.lookAt(t),ja.updateMatrix(),this.applyMatrix4(ja.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ns).negate(),this.translate(Ns.x,Ns.y,Ns.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ee(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Pn.setFromBufferAttribute(r),this.morphTargetsRelative?(qe.addVectors(this.boundingBox.min,Pn.min),this.boundingBox.expandByPoint(qe),qe.addVectors(this.boundingBox.max,Pn.max),this.boundingBox.expandByPoint(qe)):(this.boundingBox.expandByPoint(Pn.min),this.boundingBox.expandByPoint(Pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ri);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(Pn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];br.setFromBufferAttribute(a),this.morphTargetsRelative?(qe.addVectors(Pn.min,br.min),Pn.expandByPoint(qe),qe.addVectors(Pn.max,br.max),Pn.expandByPoint(qe)):(Pn.expandByPoint(br.min),Pn.expandByPoint(br.max))}Pn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)qe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(qe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)qe.fromBufferAttribute(a,l),c&&(Ns.fromBufferAttribute(t,l),qe.add(Ns)),s=Math.max(s,n.distanceToSquared(qe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Kt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new L,c[I]=new L;let l=new L,u=new L,h=new L,f=new Nt,d=new Nt,m=new Nt,x=new L,g=new L;function p(I,b,M){l.fromBufferAttribute(n,I),u.fromBufferAttribute(n,b),h.fromBufferAttribute(n,M),f.fromBufferAttribute(r,I),d.fromBufferAttribute(r,b),m.fromBufferAttribute(r,M),u.sub(l),h.sub(l),d.sub(f),m.sub(f);let E=1/(d.x*m.y-m.x*d.y);isFinite(E)&&(x.copy(u).multiplyScalar(m.y).addScaledVector(h,-d.y).multiplyScalar(E),g.copy(h).multiplyScalar(d.x).addScaledVector(u,-m.x).multiplyScalar(E),a[I].add(x),a[b].add(x),a[M].add(x),c[I].add(g),c[b].add(g),c[M].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let I=0,b=v.length;I<b;++I){let M=v[I],E=M.start,N=M.count;for(let U=E,z=E+N;U<z;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let y=new L,_=new L,R=new L,T=new L;function C(I){R.fromBufferAttribute(s,I),T.copy(R);let b=a[I];y.copy(b),y.sub(R.multiplyScalar(R.dot(b))).normalize(),_.crossVectors(T,b);let E=_.dot(c[I])<0?-1:1;o.setXYZW(I,y.x,y.y,y.z,E)}for(let I=0,b=v.length;I<b;++I){let M=v[I],E=M.start,N=M.count;for(let U=E,z=E+N;U<z;U+=3)C(t.getX(U+0)),C(t.getX(U+1)),C(t.getX(U+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Kt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,o=new L,a=new L,c=new L,l=new L,u=new L,h=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,g),a.add(u),c.add(u),l.add(u),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)qe.fromBufferAttribute(t,e),qe.normalize(),t.setXYZ(e,qe.x,qe.y,qe.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,f=new l.constructor(c.length*u),d=0,m=0;for(let x=0,g=c.length;x<g;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*u;for(let p=0;p<u;p++)f[m++]=l[d++]}return new Kt(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},xu=new ue,rs=new Lr,fo=new Ri,_u=new L,po=new L,mo=new L,go=new L,Qa=new L,xo=new L,vu=new L,_o=new L,ge=class extends Qe{constructor(t=new Yt,e=new Ho){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){xo.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(Qa.fromBufferAttribute(h,t),o?xo.addScaledVector(Qa,u):xo.addScaledVector(Qa.sub(e),u))}e.add(xo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fo.copy(n.boundingSphere),fo.applyMatrix4(r),rs.copy(t.ray).recast(t.near),!(fo.containsPoint(rs.origin)===!1&&(rs.intersectSphere(fo,_u)===null||rs.origin.distanceToSquared(_u)>(t.far-t.near)**2))&&(xu.copy(r).invert(),rs.copy(t.ray).applyMatrix4(xu),!(n.boundingBox!==null&&rs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,rs)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],p=o[g.materialIndex],v=Math.max(g.start,d.start),y=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let _=v,R=y;_<R;_+=3){let T=a.getX(_),C=a.getX(_+1),I=a.getX(_+2);s=vo(this,p,t,n,l,u,h,T,C,I),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=m,p=x;g<p;g+=3){let v=a.getX(g),y=a.getX(g+1),_=a.getX(g+2);s=vo(this,o,t,n,l,u,h,v,y,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],p=o[g.materialIndex],v=Math.max(g.start,d.start),y=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let _=v,R=y;_<R;_+=3){let T=_,C=_+1,I=_+2;s=vo(this,p,t,n,l,u,h,T,C,I),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let g=m,p=x;g<p;g+=3){let v=g,y=g+1,_=g+2;s=vo(this,o,t,n,l,u,h,v,y,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function op(i,t,e,n,s,r,o,a){let c;if(t.side===je?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===ci,a),c===null)return null;_o.copy(a),_o.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(_o);return l<e.near||l>e.far?null:{distance:l,point:_o.clone(),object:i}}function vo(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,po),i.getVertexPosition(c,mo),i.getVertexPosition(l,go);let u=op(i,t,e,n,po,mo,go,vu);if(u){let h=new L;us.getBarycoord(vu,po,mo,go,h),s&&(u.uv=us.getInterpolatedAttribute(s,a,c,l,h,new Nt)),r&&(u.uv1=us.getInterpolatedAttribute(r,a,c,l,h,new Nt)),o&&(u.normal=us.getInterpolatedAttribute(o,a,c,l,h,new L),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new L,materialIndex:0};us.getNormal(po,mo,go,f.normal),u.face=f,u.barycoord=h}return u}var Dr=class i extends Yt{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],f=0,d=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ee(l,3)),this.setAttribute("normal",new Ee(u,3)),this.setAttribute("uv",new Ee(h,2));function m(x,g,p,v,y,_,R,T,C,I,b){let M=_/C,E=R/I,N=_/2,U=R/2,z=T/2,X=C+1,B=I+1,Z=0,V=0,j=new L;for(let st=0;st<B;st++){let xt=st*E-U;for(let Gt=0;Gt<X;Gt++){let pe=Gt*M-N;j[x]=pe*v,j[g]=xt*y,j[p]=z,l.push(j.x,j.y,j.z),j[x]=0,j[g]=0,j[p]=T>0?1:-1,u.push(j.x,j.y,j.z),h.push(Gt/C),h.push(1-st/I),Z+=1}}for(let st=0;st<I;st++)for(let xt=0;xt<C;xt++){let Gt=f+xt+X*st,pe=f+xt+X*(st+1),Y=f+(xt+1)+X*(st+1),nt=f+(xt+1)+X*st;c.push(Gt,pe,nt),c.push(pe,Y,nt),V+=6}a.addGroup(d,V,b),d+=V,f+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function $s(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function an(i){let t={};for(let e=0;e<i.length;e++){let n=$s(i[e]);for(let s in n)t[s]=n[s]}return t}function ap(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function xf(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var cp={clone:$s,merge:an},lp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Wn=class extends Pi{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=lp,this.fragmentShader=hp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=$s(t.uniforms),this.uniformsGroups=ap(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Xo=class extends Qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=wi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Wi=new L,yu=new Nt,Mu=new Nt,ln=class extends Xo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Yc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Da*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Yc*2*Math.atan(Math.tan(Da*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z),Wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z)}getViewSize(t,e){return this.getViewBounds(t,yu,Mu),e.subVectors(Mu,yu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Da*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Fs=-90,Os=1,Kc=class extends Qe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ln(Fs,Os,t,e);s.layers=this.layers,this.add(s);let r=new ln(Fs,Os,t,e);r.layers=this.layers,this.add(r);let o=new ln(Fs,Os,t,e);o.layers=this.layers,this.add(o);let a=new ln(Fs,Os,t,e);a.layers=this.layers,this.add(a);let c=new ln(Fs,Os,t,e);c.layers=this.layers,this.add(c);let l=new ln(Fs,Os,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===wi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Oo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},qo=class extends Ln{constructor(t,e,n,s,r,o,a,c,l,u){t=t!==void 0?t:[],e=e!==void 0?e:Xs,super(t,e,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},jc=class extends Ei{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new qo(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Vn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Dr(5,5,5),r=new Wn({name:"CubemapFromEquirect",uniforms:$s(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:je,blending:qi});r.uniforms.tEquirect.value=e;let o=new ge(s,r),a=e.minFilter;return e.minFilter===Si&&(e.minFilter=Vn),new Kc(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},tc=new L,up=new L,fp=new Bt,bi=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=tc.subVectors(n,e).cross(up.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(tc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||fp.getNormalMatrix(t),s=this.coplanarPoint(tc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},os=new Ri,yo=new L,Ur=class{constructor(t=new bi,e=new bi,n=new bi,s=new bi,r=new bi,o=new bi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=wi){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],u=s[5],h=s[6],f=s[7],d=s[8],m=s[9],x=s[10],g=s[11],p=s[12],v=s[13],y=s[14],_=s[15];if(n[0].setComponents(c-r,f-l,g-d,_-p).normalize(),n[1].setComponents(c+r,f+l,g+d,_+p).normalize(),n[2].setComponents(c+o,f+u,g+m,_+v).normalize(),n[3].setComponents(c-o,f-u,g-m,_-v).normalize(),n[4].setComponents(c-a,f-h,g-x,_-y).normalize(),e===wi)n[5].setComponents(c+a,f+h,g+x,_+y).normalize();else if(e===Oo)n[5].setComponents(a,h,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),os.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),os.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(os)}intersectsSprite(t){return os.center.set(0,0,0),os.radius=.7071067811865476,os.applyMatrix4(t.matrixWorld),this.intersectsSphere(os)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(yo.x=s.normal.x>0?t.max.x:t.min.x,yo.y=s.normal.y>0?t.max.y:t.min.y,yo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(yo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function _f(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function dp(i){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,u),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,u);else{h.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<h.length;d++){let m=h[f],x=h[d];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,h[f]=x)}h.length=f+1;for(let d=0,m=h.length;d<m;d++){let x=h[d];i.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Ji=class i extends Yt{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,h=t/a,f=e/c,d=[],m=[],x=[],g=[];for(let p=0;p<u;p++){let v=p*f-o;for(let y=0;y<l;y++){let _=y*h-r;m.push(_,-v,0),x.push(0,0,1),g.push(y/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let v=0;v<a;v++){let y=v+l*p,_=v+l*(p+1),R=v+1+l*(p+1),T=v+1+l*p;d.push(y,_,T),d.push(_,R,T)}this.setIndex(d),this.setAttribute("position",new Ee(m,3)),this.setAttribute("normal",new Ee(x,3)),this.setAttribute("uv",new Ee(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},pp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mp=`#ifdef USE_ALPHAHASH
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
#endif`,gp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,xp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_p=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yp=`#ifdef USE_AOMAP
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
#endif`,Mp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,bp=`#ifdef USE_BATCHING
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
#endif`,Sp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,wp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ap=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ep=`#ifdef USE_IRIDESCENCE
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
#endif`,Cp=`#ifdef USE_BUMPMAP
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
#endif`,Rp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Pp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ip=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Lp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Up=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Np=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Fp=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Op=`#define PI 3.141592653589793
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
} // validated`,kp=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,zp=`vec3 transformedNormal = objectNormal;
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
#endif`,Bp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Vp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Hp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Wp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Xp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,qp=`#ifdef USE_ENVMAP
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
#endif`,Yp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Zp=`#ifdef USE_ENVMAP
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
#endif`,$p=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Jp=`#ifdef USE_ENVMAP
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
#endif`,Kp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Qp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,tm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,em=`#ifdef USE_GRADIENTMAP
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
}`,nm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,im=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rm=`uniform bool receiveShadow;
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
#endif`,om=`#ifdef USE_ENVMAP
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
#endif`,am=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,cm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,um=`PhysicalMaterial material;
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
#endif`,fm=`struct PhysicalMaterial {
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
}`,dm=`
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
#endif`,pm=`#if defined( RE_IndirectDiffuse )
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
#endif`,mm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_m=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ym=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,bm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Sm=`#if defined( USE_POINTS_UV )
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
#endif`,wm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Am=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Em=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Cm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rm=`#ifdef USE_MORPHTARGETS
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
#endif`,Pm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Im=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Lm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Um=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Fm=`#ifdef USE_NORMALMAP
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
#endif`,Om=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,km=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Vm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Gm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ym=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Zm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$m=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Jm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Km=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,jm=`float getShadowMask() {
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
}`,Qm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,t0=`#ifdef USE_SKINNING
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
#endif`,e0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,n0=`#ifdef USE_SKINNING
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
#endif`,i0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,s0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,r0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,o0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,a0=`#ifdef USE_TRANSMISSION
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
#endif`,c0=`#ifdef USE_TRANSMISSION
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
#endif`,l0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,h0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,u0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,f0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,d0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,p0=`uniform sampler2D t2D;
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
}`,m0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,g0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,x0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v0=`#include <common>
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
}`,y0=`#if DEPTH_PACKING == 3200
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
}`,M0=`#define DISTANCE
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
}`,b0=`#define DISTANCE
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
}`,S0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,w0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A0=`uniform float scale;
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
}`,T0=`uniform vec3 diffuse;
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
}`,E0=`#include <common>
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
}`,C0=`uniform vec3 diffuse;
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
}`,R0=`#define LAMBERT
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
}`,P0=`#define LAMBERT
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
}`,I0=`#define MATCAP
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
}`,L0=`#define MATCAP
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
}`,D0=`#define NORMAL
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
}`,U0=`#define NORMAL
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
}`,N0=`#define PHONG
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
}`,F0=`#define PHONG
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
}`,O0=`#define STANDARD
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
}`,k0=`#define STANDARD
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
}`,z0=`#define TOON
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
}`,B0=`#define TOON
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
}`,V0=`uniform float size;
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
}`,H0=`uniform vec3 diffuse;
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
}`,G0=`#include <common>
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
}`,W0=`uniform vec3 color;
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
}`,X0=`uniform float rotation;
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
}`,q0=`uniform vec3 diffuse;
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
}`,Ht={alphahash_fragment:pp,alphahash_pars_fragment:mp,alphamap_fragment:gp,alphamap_pars_fragment:xp,alphatest_fragment:_p,alphatest_pars_fragment:vp,aomap_fragment:yp,aomap_pars_fragment:Mp,batching_pars_vertex:bp,batching_vertex:Sp,begin_vertex:wp,beginnormal_vertex:Ap,bsdfs:Tp,iridescence_fragment:Ep,bumpmap_pars_fragment:Cp,clipping_planes_fragment:Rp,clipping_planes_pars_fragment:Pp,clipping_planes_pars_vertex:Ip,clipping_planes_vertex:Lp,color_fragment:Dp,color_pars_fragment:Up,color_pars_vertex:Np,color_vertex:Fp,common:Op,cube_uv_reflection_fragment:kp,defaultnormal_vertex:zp,displacementmap_pars_vertex:Bp,displacementmap_vertex:Vp,emissivemap_fragment:Hp,emissivemap_pars_fragment:Gp,colorspace_fragment:Wp,colorspace_pars_fragment:Xp,envmap_fragment:qp,envmap_common_pars_fragment:Yp,envmap_pars_fragment:Zp,envmap_pars_vertex:$p,envmap_physical_pars_fragment:om,envmap_vertex:Jp,fog_vertex:Kp,fog_pars_vertex:jp,fog_fragment:Qp,fog_pars_fragment:tm,gradientmap_pars_fragment:em,lightmap_pars_fragment:nm,lights_lambert_fragment:im,lights_lambert_pars_fragment:sm,lights_pars_begin:rm,lights_toon_fragment:am,lights_toon_pars_fragment:cm,lights_phong_fragment:lm,lights_phong_pars_fragment:hm,lights_physical_fragment:um,lights_physical_pars_fragment:fm,lights_fragment_begin:dm,lights_fragment_maps:pm,lights_fragment_end:mm,logdepthbuf_fragment:gm,logdepthbuf_pars_fragment:xm,logdepthbuf_pars_vertex:_m,logdepthbuf_vertex:vm,map_fragment:ym,map_pars_fragment:Mm,map_particle_fragment:bm,map_particle_pars_fragment:Sm,metalnessmap_fragment:wm,metalnessmap_pars_fragment:Am,morphinstance_vertex:Tm,morphcolor_vertex:Em,morphnormal_vertex:Cm,morphtarget_pars_vertex:Rm,morphtarget_vertex:Pm,normal_fragment_begin:Im,normal_fragment_maps:Lm,normal_pars_fragment:Dm,normal_pars_vertex:Um,normal_vertex:Nm,normalmap_pars_fragment:Fm,clearcoat_normal_fragment_begin:Om,clearcoat_normal_fragment_maps:km,clearcoat_pars_fragment:zm,iridescence_pars_fragment:Bm,opaque_fragment:Vm,packing:Hm,premultiplied_alpha_fragment:Gm,project_vertex:Wm,dithering_fragment:Xm,dithering_pars_fragment:qm,roughnessmap_fragment:Ym,roughnessmap_pars_fragment:Zm,shadowmap_pars_fragment:$m,shadowmap_pars_vertex:Jm,shadowmap_vertex:Km,shadowmask_pars_fragment:jm,skinbase_vertex:Qm,skinning_pars_vertex:t0,skinning_vertex:e0,skinnormal_vertex:n0,specularmap_fragment:i0,specularmap_pars_fragment:s0,tonemapping_fragment:r0,tonemapping_pars_fragment:o0,transmission_fragment:a0,transmission_pars_fragment:c0,uv_pars_fragment:l0,uv_pars_vertex:h0,uv_vertex:u0,worldpos_vertex:f0,background_vert:d0,background_frag:p0,backgroundCube_vert:m0,backgroundCube_frag:g0,cube_vert:x0,cube_frag:_0,depth_vert:v0,depth_frag:y0,distanceRGBA_vert:M0,distanceRGBA_frag:b0,equirect_vert:S0,equirect_frag:w0,linedashed_vert:A0,linedashed_frag:T0,meshbasic_vert:E0,meshbasic_frag:C0,meshlambert_vert:R0,meshlambert_frag:P0,meshmatcap_vert:I0,meshmatcap_frag:L0,meshnormal_vert:D0,meshnormal_frag:U0,meshphong_vert:N0,meshphong_frag:F0,meshphysical_vert:O0,meshphysical_frag:k0,meshtoon_vert:z0,meshtoon_frag:B0,points_vert:V0,points_frag:H0,shadow_vert:G0,shadow_frag:W0,sprite_vert:X0,sprite_frag:q0},at={common:{diffuse:{value:new At(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Bt},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Bt}},envmap:{envMap:{value:null},envMapRotation:{value:new Bt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Bt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Bt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Bt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Bt},normalScale:{value:new Nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Bt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Bt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Bt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Bt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new At(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new At(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0},uvTransform:{value:new Bt}},sprite:{diffuse:{value:new At(16777215)},opacity:{value:1},center:{value:new Nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Bt},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0}}},ai={basic:{uniforms:an([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:an([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new At(0)}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:an([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new At(0)},specular:{value:new At(1118481)},shininess:{value:30}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:an([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new At(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:an([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new At(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:an([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:an([at.points,at.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:an([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:an([at.common,at.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:an([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:an([at.sprite,at.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Bt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Bt}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distanceRGBA:{uniforms:an([at.common,at.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distanceRGBA_vert,fragmentShader:Ht.distanceRGBA_frag},shadow:{uniforms:an([at.lights,at.fog,{color:{value:new At(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};ai.physical={uniforms:an([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Bt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Bt},clearcoatNormalScale:{value:new Nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Bt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Bt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Bt},sheen:{value:0},sheenColor:{value:new At(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Bt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Bt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Bt},transmissionSamplerSize:{value:new Nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Bt},attenuationDistance:{value:0},attenuationColor:{value:new At(0)},specularColor:{value:new At(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Bt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Bt},anisotropyVector:{value:new Nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Bt}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};var Mo={r:0,b:0,g:0},as=new Gn,Y0=new ue;function Z0(i,t,e,n,s,r,o){let a=new At(0),c=r===!0?0:1,l,u,h=null,f=0,d=null;function m(v){let y=v.isScene===!0?v.background:null;return y&&y.isTexture&&(y=(v.backgroundBlurriness>0?e:t).get(y)),y}function x(v){let y=!1,_=m(v);_===null?p(a,c):_&&_.isColor&&(p(_,1),y=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(v,y){let _=m(y);_&&(_.isCubeTexture||_.mapping===oa)?(u===void 0&&(u=new ge(new Dr(1,1,1),new Wn({name:"BackgroundCubeMaterial",uniforms:$s(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(R,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),as.copy(y.backgroundRotation),as.x*=-1,as.y*=-1,as.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(as.y*=-1,as.z*=-1),u.material.uniforms.envMap.value=_,u.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Y0.makeRotationFromEuler(as)),u.material.toneMapped=oe.getTransfer(_.colorSpace)!==xe,(h!==_||f!==_.version||d!==i.toneMapping)&&(u.material.needsUpdate=!0,h=_,f=_.version,d=i.toneMapping),u.layers.enableAll(),v.unshift(u,u.geometry,u.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new ge(new Ji(2,2),new Wn({name:"BackgroundMaterial",uniforms:$s(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=oe.getTransfer(_.colorSpace)!==xe,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,d=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,y){v.getRGB(Mo,xf(i)),n.buffers.color.setClear(Mo.r,Mo.g,Mo.b,y,o)}return{getClearColor:function(){return a},setClearColor:function(v,y=1){a.set(v),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,p(a,c)},render:x,addToRenderList:g}}function $0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(M,E,N,U,z){let X=!1,B=h(U,N,E);r!==B&&(r=B,l(r.object)),X=d(M,U,N,z),X&&m(M,U,N,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,_(M,E,N,U),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function u(M){return i.deleteVertexArray(M)}function h(M,E,N){let U=N.wireframe===!0,z=n[M.id];z===void 0&&(z={},n[M.id]=z);let X=z[E.id];X===void 0&&(X={},z[E.id]=X);let B=X[U];return B===void 0&&(B=f(c()),X[U]=B),B}function f(M){let E=[],N=[],U=[];for(let z=0;z<e;z++)E[z]=0,N[z]=0,U[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:E,enabledAttributes:N,attributeDivisors:U,object:M,attributes:{},index:null}}function d(M,E,N,U){let z=r.attributes,X=E.attributes,B=0,Z=N.getAttributes();for(let V in Z)if(Z[V].location>=0){let st=z[V],xt=X[V];if(xt===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(xt=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(xt=M.instanceColor)),st===void 0||st.attribute!==xt||xt&&st.data!==xt.data)return!0;B++}return r.attributesNum!==B||r.index!==U}function m(M,E,N,U){let z={},X=E.attributes,B=0,Z=N.getAttributes();for(let V in Z)if(Z[V].location>=0){let st=X[V];st===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(st=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(st=M.instanceColor));let xt={};xt.attribute=st,st&&st.data&&(xt.data=st.data),z[V]=xt,B++}r.attributes=z,r.attributesNum=B,r.index=U}function x(){let M=r.newAttributes;for(let E=0,N=M.length;E<N;E++)M[E]=0}function g(M){p(M,0)}function p(M,E){let N=r.newAttributes,U=r.enabledAttributes,z=r.attributeDivisors;N[M]=1,U[M]===0&&(i.enableVertexAttribArray(M),U[M]=1),z[M]!==E&&(i.vertexAttribDivisor(M,E),z[M]=E)}function v(){let M=r.newAttributes,E=r.enabledAttributes;for(let N=0,U=E.length;N<U;N++)E[N]!==M[N]&&(i.disableVertexAttribArray(N),E[N]=0)}function y(M,E,N,U,z,X,B){B===!0?i.vertexAttribIPointer(M,E,N,z,X):i.vertexAttribPointer(M,E,N,U,z,X)}function _(M,E,N,U){x();let z=U.attributes,X=N.getAttributes(),B=E.defaultAttributeValues;for(let Z in X){let V=X[Z];if(V.location>=0){let j=z[Z];if(j===void 0&&(Z==="instanceMatrix"&&M.instanceMatrix&&(j=M.instanceMatrix),Z==="instanceColor"&&M.instanceColor&&(j=M.instanceColor)),j!==void 0){let st=j.normalized,xt=j.itemSize,Gt=t.get(j);if(Gt===void 0)continue;let pe=Gt.buffer,Y=Gt.type,nt=Gt.bytesPerElement,_t=Y===i.INT||Y===i.UNSIGNED_INT||j.gpuType===Pl;if(j.isInterleavedBufferAttribute){let rt=j.data,It=rt.stride,Ot=j.offset;if(rt.isInstancedInterleavedBuffer){for(let qt=0;qt<V.locationSize;qt++)p(V.location+qt,rt.meshPerAttribute);M.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let qt=0;qt<V.locationSize;qt++)g(V.location+qt);i.bindBuffer(i.ARRAY_BUFFER,pe);for(let qt=0;qt<V.locationSize;qt++)y(V.location+qt,xt/V.locationSize,Y,st,It*nt,(Ot+xt/V.locationSize*qt)*nt,_t)}else{if(j.isInstancedBufferAttribute){for(let rt=0;rt<V.locationSize;rt++)p(V.location+rt,j.meshPerAttribute);M.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let rt=0;rt<V.locationSize;rt++)g(V.location+rt);i.bindBuffer(i.ARRAY_BUFFER,pe);for(let rt=0;rt<V.locationSize;rt++)y(V.location+rt,xt/V.locationSize,Y,st,xt*nt,xt/V.locationSize*rt*nt,_t)}}else if(B!==void 0){let st=B[Z];if(st!==void 0)switch(st.length){case 2:i.vertexAttrib2fv(V.location,st);break;case 3:i.vertexAttrib3fv(V.location,st);break;case 4:i.vertexAttrib4fv(V.location,st);break;default:i.vertexAttrib1fv(V.location,st)}}}}v()}function R(){I();for(let M in n){let E=n[M];for(let N in E){let U=E[N];for(let z in U)u(U[z].object),delete U[z];delete E[N]}delete n[M]}}function T(M){if(n[M.id]===void 0)return;let E=n[M.id];for(let N in E){let U=E[N];for(let z in U)u(U[z].object),delete U[z];delete E[N]}delete n[M.id]}function C(M){for(let E in n){let N=n[E];if(N[M.id]===void 0)continue;let U=N[M.id];for(let z in U)u(U[z].object),delete U[z];delete N[M.id]}}function I(){b(),o=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:b,dispose:R,releaseStatesOfGeometry:T,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function J0(i,t,e){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function o(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),e.update(u,n,h))}function a(l,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let d=0;for(let m=0;m<h;m++)d+=u[m];e.update(d,n,1)}function c(l,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<l.length;m++)o(l[m],u[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,u,0,f,0,h);let m=0;for(let x=0;x<h;x++)m+=u[x]*f[x];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function K0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(C){return!(C!==hn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){let I=C===Or&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==Ti&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==Hn&&!I)}function c(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=m>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:R,maxSamples:T}}function j0(i){let t=this,e=null,n=0,s=!1,r=!1,o=new bi,a=new Bt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let m=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,p=i.get(h);if(!s||m===null||m.length===0||r&&!g)r?u(null):l();else{let v=r?0:n,y=v*4,_=p.clippingState||null;c.value=_,_=u(m,f,y,d);for(let R=0;R!==y;++R)_[R]=e[R];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,f,d,m){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=c.value,m!==!0||g===null){let p=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(g===null||g.length<p)&&(g=new Float32Array(p));for(let y=0,_=d;y!==x;++y,_+=4)o.copy(h[y]).applyMatrix4(v,a),o.normal.toArray(g,_),g[_+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Q0(i){let t=new WeakMap;function e(o,a){return a===xc?o.mapping=Xs:a===_c&&(o.mapping=qs),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===xc||a===_c)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new jc(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Yo=class extends Xo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Bs=4,bu=[.125,.215,.35,.446,.526,.582],fs=20,ec=new Yo,Su=new At,nc=null,ic=0,sc=0,rc=!1,ls=(1+Math.sqrt(5))/2,ks=1/ls,wu=[new L(-ls,ks,0),new L(ls,ks,0),new L(-ks,0,ls),new L(ks,0,ls),new L(0,ls,-ks),new L(0,ls,ks),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Zo=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){nc=this._renderer.getRenderTarget(),ic=this._renderer.getActiveCubeFace(),sc=this._renderer.getActiveMipmapLevel(),rc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Eu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Tu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(nc,ic,sc),this._renderer.xr.enabled=rc,t.scissorTest=!1,bo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Xs||t.mapping===qs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),nc=this._renderer.getRenderTarget(),ic=this._renderer.getActiveCubeFace(),sc=this._renderer.getActiveMipmapLevel(),rc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Vn,minFilter:Vn,generateMipmaps:!1,type:Or,format:hn,colorSpace:tr,depthBuffer:!1},s=Au(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Au(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tg(r)),this._blurMaterial=eg(r,t,e)}return s}_compileMaterial(t){let e=new ge(this._lodPlanes[0],t);this._renderer.compile(e,ec)}_sceneToCubeUV(t,e,n,s){let a=new ln(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(Su),u.toneMapping=Zi,u.autoClear=!1;let d=new Ho({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1}),m=new ge(new Dr,d),x=!1,g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,x=!0):(d.color.copy(Su),x=!0);for(let p=0;p<6;p++){let v=p%3;v===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):v===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let y=this._cubeSize;bo(s,v*y,p>2?y:0,y,y),u.setRenderTarget(s),x&&u.render(m,a),u.render(t,a)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=f,u.autoClear=h,t.background=g}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Xs||t.mapping===qs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Eu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Tu());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ge(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;bo(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,ec)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=wu[(s-r-1)%wu.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new ge(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*fs-1),x=r/m,g=isFinite(r)?1+Math.floor(u*x):fs;g>fs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${fs}`);let p=[],v=0;for(let C=0;C<fs;++C){let I=C/x,b=Math.exp(-I*I/2);p.push(b),C===0?v+=b:C<g&&(v+=2*b)}for(let C=0;C<p.length;C++)p[C]=p[C]/v;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=m,f.mipInt.value=y-n;let _=this._sizeLods[s],R=3*_*(s>y-Bs?s-y+Bs:0),T=4*(this._cubeSize-_);bo(e,R,T,3*_,2*_),c.setRenderTarget(e),c.render(h,ec)}};function tg(i){let t=[],e=[],n=[],s=i,r=i-Bs+1+bu.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Bs?c=bu[o-i+Bs-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,m=6,x=3,g=2,p=1,v=new Float32Array(x*m*d),y=new Float32Array(g*m*d),_=new Float32Array(p*m*d);for(let T=0;T<d;T++){let C=T%3*2/3-1,I=T>2?0:-1,b=[C,I,0,C+2/3,I,0,C+2/3,I+1,0,C,I,0,C+2/3,I+1,0,C,I+1,0];v.set(b,x*m*T),y.set(f,g*m*T);let M=[T,T,T,T,T,T];_.set(M,p*m*T)}let R=new Yt;R.setAttribute("position",new Kt(v,x)),R.setAttribute("uv",new Kt(y,g)),R.setAttribute("faceIndex",new Kt(_,p)),t.push(R),s>Bs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Au(i,t,e){let n=new Ei(i,t,e);return n.texture.mapping=oa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function bo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function eg(i,t,e){let n=new Float32Array(fs),s=new L(0,1,0);return new Wn({name:"SphericalGaussianBlur",defines:{n:fs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ol(),fragmentShader:`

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
		`,blending:qi,depthTest:!1,depthWrite:!1})}function Tu(){return new Wn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ol(),fragmentShader:`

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
		`,blending:qi,depthTest:!1,depthWrite:!1})}function Eu(){return new Wn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ol(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:qi,depthTest:!1,depthWrite:!1})}function Ol(){return`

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
	`}function ng(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===xc||c===_c,u=c===Xs||c===qs;if(l||u){let h=t.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new Zo(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let d=a.image;return l&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new Zo(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function ig(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Tr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function sg(i,t,e,n){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);for(let m in f.morphAttributes){let x=f.morphAttributes[m];for(let g=0,p=x.length;g<p;g++)t.remove(x[g])}f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(h){let f=h.attributes;for(let m in f)t.update(f[m],i.ARRAY_BUFFER);let d=h.morphAttributes;for(let m in d){let x=d[m];for(let g=0,p=x.length;g<p;g++)t.update(x[g],i.ARRAY_BUFFER)}}function l(h){let f=[],d=h.index,m=h.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let y=0,_=v.length;y<_;y+=3){let R=v[y+0],T=v[y+1],C=v[y+2];f.push(R,T,T,C,C,R)}}else if(m!==void 0){let v=m.array;x=m.version;for(let y=0,_=v.length/3-1;y<_;y+=3){let R=y+0,T=y+1,C=y+2;f.push(R,T,T,C,C,R)}}else return;let g=new(mf(f)?Wo:Go)(f,1);g.version=x;let p=r.get(h);p&&t.remove(p),r.set(h,g)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:u}}function rg(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,m){m!==0&&(i.drawElementsInstanced(n,d,r,f*o,m),e.update(d,n,m))}function u(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,n,1)}function h(f,d,m,x){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)l(f[p]/o,d[p],x[p]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,x,0,m);let p=0;for(let v=0;v<m;v++)p+=d[v]*x[v];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function og(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ag(i,t,e){let n=new WeakMap,s=new be;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(a);if(f===void 0||f.count!==h){let b=function(){C.dispose(),n.delete(a),a.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],y=0;d===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let _=a.attributes.position.count*y,R=1;_>t.maxTextureSize&&(R=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let T=new Float32Array(_*R*4*h),C=new Bo(T,_,R,h);C.type=Hn,C.needsUpdate=!0;let I=y*4;for(let M=0;M<h;M++){let E=g[M],N=p[M],U=v[M],z=_*R*4*M;for(let X=0;X<E.count;X++){let B=X*I;d===!0&&(s.fromBufferAttribute(E,X),T[z+B+0]=s.x,T[z+B+1]=s.y,T[z+B+2]=s.z,T[z+B+3]=0),m===!0&&(s.fromBufferAttribute(N,X),T[z+B+4]=s.x,T[z+B+5]=s.y,T[z+B+6]=s.z,T[z+B+7]=0),x===!0&&(s.fromBufferAttribute(U,X),T[z+B+8]=s.x,T[z+B+9]=s.y,T[z+B+10]=s.z,T[z+B+11]=U.itemSize===4?s.w:1)}}f={count:h,texture:C,size:new Nt(_,R)},n.set(a,f),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let m=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function cg(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=t.get(c,u);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var $o=class extends Ln{constructor(t,e,n,s,r,o,a,c,l,u=Vs){if(u!==Vs&&u!==Zs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Vs&&(n=ps),n===void 0&&u===Zs&&(n=Ys),super(null,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:un,this.minFilter=c!==void 0?c:un,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},vf=new Ln,Cu=new $o(1,1),yf=new Bo,Mf=new Jc,bf=new qo,Ru=[],Pu=[],Iu=new Float32Array(16),Lu=new Float32Array(9),Du=new Float32Array(4);function er(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Ru[s];if(r===void 0&&(r=new Float32Array(s),Ru[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ve(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function He(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ca(i,t){let e=Pu[t];e===void 0&&(e=new Int32Array(t),Pu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function lg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function hg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2fv(this.addr,t),He(e,t)}}function ug(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ve(e,t))return;i.uniform3fv(this.addr,t),He(e,t)}}function fg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4fv(this.addr,t),He(e,t)}}function dg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,n))return;Du.set(n),i.uniformMatrix2fv(this.addr,!1,Du),He(e,n)}}function pg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,n))return;Lu.set(n),i.uniformMatrix3fv(this.addr,!1,Lu),He(e,n)}}function mg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,n))return;Iu.set(n),i.uniformMatrix4fv(this.addr,!1,Iu),He(e,n)}}function gg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function xg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2iv(this.addr,t),He(e,t)}}function _g(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;i.uniform3iv(this.addr,t),He(e,t)}}function vg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4iv(this.addr,t),He(e,t)}}function yg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Mg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2uiv(this.addr,t),He(e,t)}}function bg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;i.uniform3uiv(this.addr,t),He(e,t)}}function Sg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4uiv(this.addr,t),He(e,t)}}function wg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Cu.compareFunction=df,r=Cu):r=vf,e.setTexture2D(t||r,s)}function Ag(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Mf,s)}function Tg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||bf,s)}function Eg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||yf,s)}function Cg(i){switch(i){case 5126:return lg;case 35664:return hg;case 35665:return ug;case 35666:return fg;case 35674:return dg;case 35675:return pg;case 35676:return mg;case 5124:case 35670:return gg;case 35667:case 35671:return xg;case 35668:case 35672:return _g;case 35669:case 35673:return vg;case 5125:return yg;case 36294:return Mg;case 36295:return bg;case 36296:return Sg;case 35678:case 36198:case 36298:case 36306:case 35682:return wg;case 35679:case 36299:case 36307:return Ag;case 35680:case 36300:case 36308:case 36293:return Tg;case 36289:case 36303:case 36311:case 36292:return Eg}}function Rg(i,t){i.uniform1fv(this.addr,t)}function Pg(i,t){let e=er(t,this.size,2);i.uniform2fv(this.addr,e)}function Ig(i,t){let e=er(t,this.size,3);i.uniform3fv(this.addr,e)}function Lg(i,t){let e=er(t,this.size,4);i.uniform4fv(this.addr,e)}function Dg(i,t){let e=er(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Ug(i,t){let e=er(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Ng(i,t){let e=er(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Fg(i,t){i.uniform1iv(this.addr,t)}function Og(i,t){i.uniform2iv(this.addr,t)}function kg(i,t){i.uniform3iv(this.addr,t)}function zg(i,t){i.uniform4iv(this.addr,t)}function Bg(i,t){i.uniform1uiv(this.addr,t)}function Vg(i,t){i.uniform2uiv(this.addr,t)}function Hg(i,t){i.uniform3uiv(this.addr,t)}function Gg(i,t){i.uniform4uiv(this.addr,t)}function Wg(i,t,e){let n=this.cache,s=t.length,r=ca(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||vf,r[o])}function Xg(i,t,e){let n=this.cache,s=t.length,r=ca(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Mf,r[o])}function qg(i,t,e){let n=this.cache,s=t.length,r=ca(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||bf,r[o])}function Yg(i,t,e){let n=this.cache,s=t.length,r=ca(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||yf,r[o])}function Zg(i){switch(i){case 5126:return Rg;case 35664:return Pg;case 35665:return Ig;case 35666:return Lg;case 35674:return Dg;case 35675:return Ug;case 35676:return Ng;case 5124:case 35670:return Fg;case 35667:case 35671:return Og;case 35668:case 35672:return kg;case 35669:case 35673:return zg;case 5125:return Bg;case 36294:return Vg;case 36295:return Hg;case 36296:return Gg;case 35678:case 36198:case 36298:case 36306:case 35682:return Wg;case 35679:case 36299:case 36307:return Xg;case 35680:case 36300:case 36308:case 36293:return qg;case 36289:case 36303:case 36311:case 36292:return Yg}}var Qc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Cg(e.type)}},tl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Zg(e.type)}},el=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},oc=/(\w+)(\])?(\[|\.)?/g;function Uu(i,t){i.seq.push(t),i.map[t.id]=t}function $g(i,t,e){let n=i.name,s=n.length;for(oc.lastIndex=0;;){let r=oc.exec(n),o=oc.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Uu(e,l===void 0?new Qc(a,i,t):new tl(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new el(a),Uu(e,h)),e=h}}}var Gs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);$g(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Nu(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Jg=37297,Kg=0;function jg(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Fu=new Bt;function Qg(i){oe._getMatrix(Fu,oe.workingColorSpace,i);let t=`mat3( ${Fu.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case aa:return[t,"LinearTransferOETF"];case xe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ou(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+jg(i.getShaderSource(t),o)}else return s}function tx(i,t){let e=Qg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ex(i,t){let e;switch(t){case Ed:e="Linear";break;case Cd:e="Reinhard";break;case Rd:e="Cineon";break;case Pd:e="ACESFilmic";break;case Ld:e="AgX";break;case Rl:e="Neutral";break;case Id:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var So=new L;function nx(){oe.getLuminanceCoefficients(So);let i=So.x.toFixed(4),t=So.y.toFixed(4),e=So.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ix(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Er).join(`
`)}function sx(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function rx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Er(i){return i!==""}function ku(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function zu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ox=/^[ \t]*#include +<([\w\d./]+)>/gm;function nl(i){return i.replace(ox,cx)}var ax=new Map;function cx(i,t){let e=Ht[t];if(e===void 0){let n=ax.get(t);if(n!==void 0)e=Ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return nl(e)}var lx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bu(i){return i.replace(lx,hx)}function hx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Vu(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function ux(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===tf?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Al?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Mi&&(t="SHADOWMAP_TYPE_VSM"),t}function fx(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Xs:case qs:t="ENVMAP_TYPE_CUBE";break;case oa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function dx(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===qs&&(t="ENVMAP_MODE_REFRACTION"),t}function px(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Cl:t="ENVMAP_BLENDING_MULTIPLY";break;case Ad:t="ENVMAP_BLENDING_MIX";break;case Td:t="ENVMAP_BLENDING_ADD";break}return t}function mx(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function gx(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=ux(e),l=fx(e),u=dx(e),h=px(e),f=mx(e),d=ix(e),m=sx(r),x=s.createProgram(),g,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Er).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Er).join(`
`),p.length>0&&(p+=`
`)):(g=[Vu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Er).join(`
`),p=[Vu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Zi?"#define TONE_MAPPING":"",e.toneMapping!==Zi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==Zi?ex("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,tx("linearToOutputTexel",e.outputColorSpace),nx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Er).join(`
`)),o=nl(o),o=ku(o,e),o=zu(o,e),a=nl(a),a=ku(a,e),a=zu(a,e),o=Bu(o),a=Bu(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===eu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===eu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=v+g+o,_=v+p+a,R=Nu(s,s.VERTEX_SHADER,y),T=Nu(s,s.FRAGMENT_SHADER,_);s.attachShader(x,R),s.attachShader(x,T),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function C(E){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(x).trim(),U=s.getShaderInfoLog(R).trim(),z=s.getShaderInfoLog(T).trim(),X=!0,B=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,R,T);else{let Z=Ou(s,R,"vertex"),V=Ou(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+N+`
`+Z+`
`+V)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(U===""||z==="")&&(B=!1);B&&(E.diagnostics={runnable:X,programLog:N,vertexShader:{log:U,prefix:g},fragmentShader:{log:z,prefix:p}})}s.deleteShader(R),s.deleteShader(T),I=new Gs(s,x),b=rx(s,x)}let I;this.getUniforms=function(){return I===void 0&&C(this),I};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,Jg)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Kg++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=R,this.fragmentShader=T,this}var xx=0,il=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new sl(t),e.set(t,n)),n}},sl=class{constructor(t){this.id=xx++,this.code=t,this.usedTimes=0}};function _x(i,t,e,n,s,r,o){let a=new Vo,c=new il,l=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(b){return l.add(b),b===0?"uv":`uv${b}`}function g(b,M,E,N,U){let z=N.fog,X=U.geometry,B=b.isMeshStandardMaterial?N.environment:null,Z=(b.isMeshStandardMaterial?e:t).get(b.envMap||B),V=Z&&Z.mapping===oa?Z.image.height:null,j=m[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));let st=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,xt=st!==void 0?st.length:0,Gt=0;X.morphAttributes.position!==void 0&&(Gt=1),X.morphAttributes.normal!==void 0&&(Gt=2),X.morphAttributes.color!==void 0&&(Gt=3);let pe,Y,nt,_t;if(j){let me=ai[j];pe=me.vertexShader,Y=me.fragmentShader}else pe=b.vertexShader,Y=b.fragmentShader,c.update(b),nt=c.getVertexShaderID(b),_t=c.getFragmentShaderID(b);let rt=i.getRenderTarget(),It=i.state.buffers.depth.getReversed(),Ot=U.isInstancedMesh===!0,qt=U.isBatchedMesh===!0,Ie=!!b.map,se=!!b.matcap,Fe=!!Z,k=!!b.aoMap,On=!!b.lightMap,Qt=!!b.bumpMap,te=!!b.normalMap,Ct=!!b.displacementMap,we=!!b.emissiveMap,Et=!!b.metalnessMap,P=!!b.roughnessMap,S=b.anisotropy>0,H=b.clearcoat>0,J=b.dispersion>0,tt=b.iridescence>0,$=b.sheen>0,St=b.transmission>0,lt=S&&!!b.anisotropyMap,dt=H&&!!b.clearcoatMap,re=H&&!!b.clearcoatNormalMap,et=H&&!!b.clearcoatRoughnessMap,pt=tt&&!!b.iridescenceMap,Rt=tt&&!!b.iridescenceThicknessMap,Dt=$&&!!b.sheenColorMap,mt=$&&!!b.sheenRoughnessMap,ee=!!b.specularMap,Vt=!!b.specularColorMap,ye=!!b.specularIntensityMap,D=St&&!!b.transmissionMap,ct=St&&!!b.thicknessMap,q=!!b.gradientMap,K=!!b.alphaMap,ft=b.alphaTest>0,ht=!!b.alphaHash,kt=!!b.extensions,De=Zi;b.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(De=i.toneMapping);let en={shaderID:j,shaderType:b.type,shaderName:b.name,vertexShader:pe,fragmentShader:Y,defines:b.defines,customVertexShaderID:nt,customFragmentShaderID:_t,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:qt,batchingColor:qt&&U._colorsTexture!==null,instancing:Ot,instancingColor:Ot&&U.instanceColor!==null,instancingMorph:Ot&&U.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:rt===null?i.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:tr,alphaToCoverage:!!b.alphaToCoverage,map:Ie,matcap:se,envMap:Fe,envMapMode:Fe&&Z.mapping,envMapCubeUVHeight:V,aoMap:k,lightMap:On,bumpMap:Qt,normalMap:te,displacementMap:f&&Ct,emissiveMap:we,normalMapObjectSpace:te&&b.normalMapType===Fd,normalMapTangentSpace:te&&b.normalMapType===ff,metalnessMap:Et,roughnessMap:P,anisotropy:S,anisotropyMap:lt,clearcoat:H,clearcoatMap:dt,clearcoatNormalMap:re,clearcoatRoughnessMap:et,dispersion:J,iridescence:tt,iridescenceMap:pt,iridescenceThicknessMap:Rt,sheen:$,sheenColorMap:Dt,sheenRoughnessMap:mt,specularMap:ee,specularColorMap:Vt,specularIntensityMap:ye,transmission:St,transmissionMap:D,thicknessMap:ct,gradientMap:q,opaque:b.transparent===!1&&b.blending===Yi&&b.alphaToCoverage===!1,alphaMap:K,alphaTest:ft,alphaHash:ht,combine:b.combine,mapUv:Ie&&x(b.map.channel),aoMapUv:k&&x(b.aoMap.channel),lightMapUv:On&&x(b.lightMap.channel),bumpMapUv:Qt&&x(b.bumpMap.channel),normalMapUv:te&&x(b.normalMap.channel),displacementMapUv:Ct&&x(b.displacementMap.channel),emissiveMapUv:we&&x(b.emissiveMap.channel),metalnessMapUv:Et&&x(b.metalnessMap.channel),roughnessMapUv:P&&x(b.roughnessMap.channel),anisotropyMapUv:lt&&x(b.anisotropyMap.channel),clearcoatMapUv:dt&&x(b.clearcoatMap.channel),clearcoatNormalMapUv:re&&x(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&x(b.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&x(b.iridescenceMap.channel),iridescenceThicknessMapUv:Rt&&x(b.iridescenceThicknessMap.channel),sheenColorMapUv:Dt&&x(b.sheenColorMap.channel),sheenRoughnessMapUv:mt&&x(b.sheenRoughnessMap.channel),specularMapUv:ee&&x(b.specularMap.channel),specularColorMapUv:Vt&&x(b.specularColorMap.channel),specularIntensityMapUv:ye&&x(b.specularIntensityMap.channel),transmissionMapUv:D&&x(b.transmissionMap.channel),thicknessMapUv:ct&&x(b.thicknessMap.channel),alphaMapUv:K&&x(b.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(te||S),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!X.attributes.uv&&(Ie||K),fog:!!z,useFog:b.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:It,skinning:U.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:xt,morphTextureStride:Gt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&E.length>0,shadowMapType:i.shadowMap.type,toneMapping:De,decodeVideoTexture:Ie&&b.map.isVideoTexture===!0&&oe.getTransfer(b.map.colorSpace)===xe,decodeVideoTextureEmissive:we&&b.emissiveMap.isVideoTexture===!0&&oe.getTransfer(b.emissiveMap.colorSpace)===xe,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===In,flipSided:b.side===je,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:kt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(kt&&b.extensions.multiDraw===!0||qt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return en.vertexUv1s=l.has(1),en.vertexUv2s=l.has(2),en.vertexUv3s=l.has(3),l.clear(),en}function p(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let E in b.defines)M.push(E),M.push(b.defines[E]);return b.isRawShaderMaterial===!1&&(v(M,b),y(M,b),M.push(i.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function v(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function y(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function _(b){let M=m[b.type],E;if(M){let N=ai[M];E=cp.clone(N.uniforms)}else E=b.uniforms;return E}function R(b,M){let E;for(let N=0,U=u.length;N<U;N++){let z=u[N];if(z.cacheKey===M){E=z,++E.usedTimes;break}}return E===void 0&&(E=new gx(i,M,b,r),u.push(E)),E}function T(b){if(--b.usedTimes===0){let M=u.indexOf(b);u[M]=u[u.length-1],u.pop(),b.destroy()}}function C(b){c.remove(b)}function I(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:_,acquireProgram:R,releaseProgram:T,releaseShaderCache:C,programs:u,dispose:I}}function vx(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function yx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Hu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Gu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,f,d,m,x,g){let p=i[t];return p===void 0?(p={id:h.id,object:h,geometry:f,material:d,groupOrder:m,renderOrder:h.renderOrder,z:x,group:g},i[t]=p):(p.id=h.id,p.object=h,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=h.renderOrder,p.z=x,p.group=g),t++,p}function a(h,f,d,m,x,g){let p=o(h,f,d,m,x,g);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function c(h,f,d,m,x,g){let p=o(h,f,d,m,x,g);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function l(h,f){e.length>1&&e.sort(h||yx),n.length>1&&n.sort(f||Hu),s.length>1&&s.sort(f||Hu)}function u(){for(let h=t,f=i.length;h<f;h++){let d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function Mx(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Gu,i.set(n,[o])):s>=r.length?(o=new Gu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function bx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new At};break;case"SpotLight":e={position:new L,direction:new L,color:new At,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new At,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new At,groundColor:new At};break;case"RectAreaLight":e={color:new At,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function Sx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var wx=0;function Ax(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Tx(i){let t=new bx,e=Sx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let s=new L,r=new ue,o=new ue;function a(l){let u=0,h=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,m=0,x=0,g=0,p=0,v=0,y=0,_=0,R=0,T=0,C=0;l.sort(Ax);for(let b=0,M=l.length;b<M;b++){let E=l[b],N=E.color,U=E.intensity,z=E.distance,X=E.shadow&&E.shadow.map?E.shadow.map.texture:null;if(E.isAmbientLight)u+=N.r*U,h+=N.g*U,f+=N.b*U;else if(E.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(E.sh.coefficients[B],U);C++}else if(E.isDirectionalLight){let B=t.get(E);if(B.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){let Z=E.shadow,V=e.get(E);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,n.directionalShadow[d]=V,n.directionalShadowMap[d]=X,n.directionalShadowMatrix[d]=E.shadow.matrix,v++}n.directional[d]=B,d++}else if(E.isSpotLight){let B=t.get(E);B.position.setFromMatrixPosition(E.matrixWorld),B.color.copy(N).multiplyScalar(U),B.distance=z,B.coneCos=Math.cos(E.angle),B.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),B.decay=E.decay,n.spot[x]=B;let Z=E.shadow;if(E.map&&(n.spotLightMap[R]=E.map,R++,Z.updateMatrices(E),E.castShadow&&T++),n.spotLightMatrix[x]=Z.matrix,E.castShadow){let V=e.get(E);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,n.spotShadow[x]=V,n.spotShadowMap[x]=X,_++}x++}else if(E.isRectAreaLight){let B=t.get(E);B.color.copy(N).multiplyScalar(U),B.halfWidth.set(E.width*.5,0,0),B.halfHeight.set(0,E.height*.5,0),n.rectArea[g]=B,g++}else if(E.isPointLight){let B=t.get(E);if(B.color.copy(E.color).multiplyScalar(E.intensity),B.distance=E.distance,B.decay=E.decay,E.castShadow){let Z=E.shadow,V=e.get(E);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,V.shadowCameraNear=Z.camera.near,V.shadowCameraFar=Z.camera.far,n.pointShadow[m]=V,n.pointShadowMap[m]=X,n.pointShadowMatrix[m]=E.shadow.matrix,y++}n.point[m]=B,m++}else if(E.isHemisphereLight){let B=t.get(E);B.skyColor.copy(E.color).multiplyScalar(U),B.groundColor.copy(E.groundColor).multiplyScalar(U),n.hemi[p]=B,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=at.LTC_FLOAT_1,n.rectAreaLTC2=at.LTC_FLOAT_2):(n.rectAreaLTC1=at.LTC_HALF_1,n.rectAreaLTC2=at.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==d||I.pointLength!==m||I.spotLength!==x||I.rectAreaLength!==g||I.hemiLength!==p||I.numDirectionalShadows!==v||I.numPointShadows!==y||I.numSpotShadows!==_||I.numSpotMaps!==R||I.numLightProbes!==C)&&(n.directional.length=d,n.spot.length=x,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+R-T,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=C,I.directionalLength=d,I.pointLength=m,I.spotLength=x,I.rectAreaLength=g,I.hemiLength=p,I.numDirectionalShadows=v,I.numPointShadows=y,I.numSpotShadows=_,I.numSpotMaps=R,I.numLightProbes=C,n.version=wx++)}function c(l,u){let h=0,f=0,d=0,m=0,x=0,g=u.matrixWorldInverse;for(let p=0,v=l.length;p<v;p++){let y=l[p];if(y.isDirectionalLight){let _=n.directional[h];_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),h++}else if(y.isSpotLight){let _=n.spot[d];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),d++}else if(y.isRectAreaLight){let _=n.rectArea[m];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),x++}}}return{setup:a,setupView:c,state:n}}function Wu(i){let t=new Tx(i),e=[],n=[];function s(u){l.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function c(u){t.setupView(e,u)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Ex(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Wu(i),t.set(s,[a])):r>=o.length?(a=new Wu(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var rl=class extends Pi{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ud,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ol=class extends Pi{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Cx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Rx=`uniform sampler2D shadow_pass;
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
}`;function Px(i,t,e){let n=new Ur,s=new Nt,r=new Nt,o=new be,a=new rl({depthPacking:Nd}),c=new ol,l={},u=e.maxTextureSize,h={[ci]:je,[je]:ci,[In]:In},f=new Wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Nt},radius:{value:4}},vertexShader:Cx,fragmentShader:Rx}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new Yt;m.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ge(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=tf;let p=this.type;this.render=function(T,C,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;let b=i.getRenderTarget(),M=i.getActiveCubeFace(),E=i.getActiveMipmapLevel(),N=i.state;N.setBlending(qi),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let U=p!==Mi&&this.type===Mi,z=p===Mi&&this.type!==Mi;for(let X=0,B=T.length;X<B;X++){let Z=T[X],V=Z.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let j=V.getFrameExtents();if(s.multiply(j),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/j.x),s.x=r.x*j.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/j.y),s.y=r.y*j.y,V.mapSize.y=r.y)),V.map===null||U===!0||z===!0){let xt=this.type!==Mi?{minFilter:un,magFilter:un}:{};V.map!==null&&V.map.dispose(),V.map=new Ei(s.x,s.y,xt),V.map.texture.name=Z.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();let st=V.getViewportCount();for(let xt=0;xt<st;xt++){let Gt=V.getViewport(xt);o.set(r.x*Gt.x,r.y*Gt.y,r.x*Gt.z,r.y*Gt.w),N.viewport(o),V.updateMatrices(Z,xt),n=V.getFrustum(),_(C,I,V.camera,Z,this.type)}V.isPointLightShadow!==!0&&this.type===Mi&&v(V,I),V.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(b,M,E)};function v(T,C){let I=t.update(x);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Ei(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(C,null,I,f,x,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(C,null,I,d,x,null)}function y(T,C,I,b){let M=null,E=I.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(E!==void 0)M=E;else if(M=I.isPointLight===!0?c:a,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){let N=M.uuid,U=C.uuid,z=l[N];z===void 0&&(z={},l[N]=z);let X=z[U];X===void 0&&(X=M.clone(),z[U]=X,C.addEventListener("dispose",R)),M=X}if(M.visible=C.visible,M.wireframe=C.wireframe,b===Mi?M.side=C.shadowSide!==null?C.shadowSide:C.side:M.side=C.shadowSide!==null?C.shadowSide:h[C.side],M.alphaMap=C.alphaMap,M.alphaTest=C.alphaTest,M.map=C.map,M.clipShadows=C.clipShadows,M.clippingPlanes=C.clippingPlanes,M.clipIntersection=C.clipIntersection,M.displacementMap=C.displacementMap,M.displacementScale=C.displacementScale,M.displacementBias=C.displacementBias,M.wireframeLinewidth=C.wireframeLinewidth,M.linewidth=C.linewidth,I.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let N=i.properties.get(M);N.light=I}return M}function _(T,C,I,b,M){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&M===Mi)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,T.matrixWorld);let U=t.update(T),z=T.material;if(Array.isArray(z)){let X=U.groups;for(let B=0,Z=X.length;B<Z;B++){let V=X[B],j=z[V.materialIndex];if(j&&j.visible){let st=y(T,j,b,M);T.onBeforeShadow(i,T,C,I,U,st,V),i.renderBufferDirect(I,null,U,st,T,V),T.onAfterShadow(i,T,C,I,U,st,V)}}}else if(z.visible){let X=y(T,z,b,M);T.onBeforeShadow(i,T,C,I,U,X,null),i.renderBufferDirect(I,null,U,X,T,null),T.onAfterShadow(i,T,C,I,U,X,null)}}let N=T.children;for(let U=0,z=N.length;U<z;U++)_(N[U],C,I,b,M)}function R(T){T.target.removeEventListener("dispose",R);for(let I in l){let b=l[I],M=T.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}var Ix={[hc]:uc,[fc]:mc,[dc]:gc,[Ws]:pc,[uc]:hc,[mc]:fc,[gc]:dc,[pc]:Ws};function Lx(i,t){function e(){let D=!1,ct=new be,q=null,K=new be(0,0,0,0);return{setMask:function(ft){q!==ft&&!D&&(i.colorMask(ft,ft,ft,ft),q=ft)},setLocked:function(ft){D=ft},setClear:function(ft,ht,kt,De,en){en===!0&&(ft*=De,ht*=De,kt*=De),ct.set(ft,ht,kt,De),K.equals(ct)===!1&&(i.clearColor(ft,ht,kt,De),K.copy(ct))},reset:function(){D=!1,q=null,K.set(-1,0,0,0)}}}function n(){let D=!1,ct=!1,q=null,K=null,ft=null;return{setReversed:function(ht){if(ct!==ht){let kt=t.get("EXT_clip_control");ct?kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.ZERO_TO_ONE_EXT):kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.NEGATIVE_ONE_TO_ONE_EXT);let De=ft;ft=null,this.setClear(De)}ct=ht},getReversed:function(){return ct},setTest:function(ht){ht?rt(i.DEPTH_TEST):It(i.DEPTH_TEST)},setMask:function(ht){q!==ht&&!D&&(i.depthMask(ht),q=ht)},setFunc:function(ht){if(ct&&(ht=Ix[ht]),K!==ht){switch(ht){case hc:i.depthFunc(i.NEVER);break;case uc:i.depthFunc(i.ALWAYS);break;case fc:i.depthFunc(i.LESS);break;case Ws:i.depthFunc(i.LEQUAL);break;case dc:i.depthFunc(i.EQUAL);break;case pc:i.depthFunc(i.GEQUAL);break;case mc:i.depthFunc(i.GREATER);break;case gc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}K=ht}},setLocked:function(ht){D=ht},setClear:function(ht){ft!==ht&&(ct&&(ht=1-ht),i.clearDepth(ht),ft=ht)},reset:function(){D=!1,q=null,K=null,ft=null,ct=!1}}}function s(){let D=!1,ct=null,q=null,K=null,ft=null,ht=null,kt=null,De=null,en=null;return{setTest:function(me){D||(me?rt(i.STENCIL_TEST):It(i.STENCIL_TEST))},setMask:function(me){ct!==me&&!D&&(i.stencilMask(me),ct=me)},setFunc:function(me,$n,pi){(q!==me||K!==$n||ft!==pi)&&(i.stencilFunc(me,$n,pi),q=me,K=$n,ft=pi)},setOp:function(me,$n,pi){(ht!==me||kt!==$n||De!==pi)&&(i.stencilOp(me,$n,pi),ht=me,kt=$n,De=pi)},setLocked:function(me){D=me},setClear:function(me){en!==me&&(i.clearStencil(me),en=me)},reset:function(){D=!1,ct=null,q=null,K=null,ft=null,ht=null,kt=null,De=null,en=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,u={},h={},f=new WeakMap,d=[],m=null,x=!1,g=null,p=null,v=null,y=null,_=null,R=null,T=null,C=new At(0,0,0),I=0,b=!1,M=null,E=null,N=null,U=null,z=null,X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,Z=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(V)[1]),B=Z>=1):V.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),B=Z>=2);let j=null,st={},xt=i.getParameter(i.SCISSOR_BOX),Gt=i.getParameter(i.VIEWPORT),pe=new be().fromArray(xt),Y=new be().fromArray(Gt);function nt(D,ct,q,K){let ft=new Uint8Array(4),ht=i.createTexture();i.bindTexture(D,ht),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let kt=0;kt<q;kt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ct,0,i.RGBA,1,1,K,0,i.RGBA,i.UNSIGNED_BYTE,ft):i.texImage2D(ct+kt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ft);return ht}let _t={};_t[i.TEXTURE_2D]=nt(i.TEXTURE_2D,i.TEXTURE_2D,1),_t[i.TEXTURE_CUBE_MAP]=nt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[i.TEXTURE_2D_ARRAY]=nt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_t[i.TEXTURE_3D]=nt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),rt(i.DEPTH_TEST),o.setFunc(Ws),Qt(!1),te(Yh),rt(i.CULL_FACE),k(qi);function rt(D){u[D]!==!0&&(i.enable(D),u[D]=!0)}function It(D){u[D]!==!1&&(i.disable(D),u[D]=!1)}function Ot(D,ct){return h[D]!==ct?(i.bindFramebuffer(D,ct),h[D]=ct,D===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ct),D===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ct),!0):!1}function qt(D,ct){let q=d,K=!1;if(D){q=f.get(ct),q===void 0&&(q=[],f.set(ct,q));let ft=D.textures;if(q.length!==ft.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ht=0,kt=ft.length;ht<kt;ht++)q[ht]=i.COLOR_ATTACHMENT0+ht;q.length=ft.length,K=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,K=!0);K&&i.drawBuffers(q)}function Ie(D){return m!==D?(i.useProgram(D),m=D,!0):!1}let se={[hs]:i.FUNC_ADD,[ld]:i.FUNC_SUBTRACT,[hd]:i.FUNC_REVERSE_SUBTRACT};se[ud]=i.MIN,se[fd]=i.MAX;let Fe={[dd]:i.ZERO,[El]:i.ONE,[pd]:i.SRC_COLOR,[lc]:i.SRC_ALPHA,[yd]:i.SRC_ALPHA_SATURATE,[_d]:i.DST_COLOR,[gd]:i.DST_ALPHA,[md]:i.ONE_MINUS_SRC_COLOR,[Rr]:i.ONE_MINUS_SRC_ALPHA,[vd]:i.ONE_MINUS_DST_COLOR,[xd]:i.ONE_MINUS_DST_ALPHA,[Md]:i.CONSTANT_COLOR,[bd]:i.ONE_MINUS_CONSTANT_COLOR,[Sd]:i.CONSTANT_ALPHA,[wd]:i.ONE_MINUS_CONSTANT_ALPHA};function k(D,ct,q,K,ft,ht,kt,De,en,me){if(D===qi){x===!0&&(It(i.BLEND),x=!1);return}if(x===!1&&(rt(i.BLEND),x=!0),D!==Tl){if(D!==g||me!==b){if((p!==hs||_!==hs)&&(i.blendEquation(i.FUNC_ADD),p=hs,_=hs),me)switch(D){case Yi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case No:i.blendFunc(i.ONE,i.ONE);break;case Zh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case $h:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Yi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case No:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Zh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case $h:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}v=null,y=null,R=null,T=null,C.set(0,0,0),I=0,g=D,b=me}return}ft=ft||ct,ht=ht||q,kt=kt||K,(ct!==p||ft!==_)&&(i.blendEquationSeparate(se[ct],se[ft]),p=ct,_=ft),(q!==v||K!==y||ht!==R||kt!==T)&&(i.blendFuncSeparate(Fe[q],Fe[K],Fe[ht],Fe[kt]),v=q,y=K,R=ht,T=kt),(De.equals(C)===!1||en!==I)&&(i.blendColor(De.r,De.g,De.b,en),C.copy(De),I=en),g=D,b=!1}function On(D,ct){D.side===In?It(i.CULL_FACE):rt(i.CULL_FACE);let q=D.side===je;ct&&(q=!q),Qt(q),D.blending===Yi&&D.transparent===!1?k(qi):k(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let K=D.stencilWrite;a.setTest(K),K&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),we(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?rt(i.SAMPLE_ALPHA_TO_COVERAGE):It(i.SAMPLE_ALPHA_TO_COVERAGE)}function Qt(D){M!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),M=D)}function te(D){D!==ad?(rt(i.CULL_FACE),D!==E&&(D===Yh?i.cullFace(i.BACK):D===cd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):It(i.CULL_FACE),E=D}function Ct(D){D!==N&&(B&&i.lineWidth(D),N=D)}function we(D,ct,q){D?(rt(i.POLYGON_OFFSET_FILL),(U!==ct||z!==q)&&(i.polygonOffset(ct,q),U=ct,z=q)):It(i.POLYGON_OFFSET_FILL)}function Et(D){D?rt(i.SCISSOR_TEST):It(i.SCISSOR_TEST)}function P(D){D===void 0&&(D=i.TEXTURE0+X-1),j!==D&&(i.activeTexture(D),j=D)}function S(D,ct,q){q===void 0&&(j===null?q=i.TEXTURE0+X-1:q=j);let K=st[q];K===void 0&&(K={type:void 0,texture:void 0},st[q]=K),(K.type!==D||K.texture!==ct)&&(j!==q&&(i.activeTexture(q),j=q),i.bindTexture(D,ct||_t[D]),K.type=D,K.texture=ct)}function H(){let D=st[j];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function J(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function tt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function St(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function lt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function dt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function re(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function et(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function pt(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Rt(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Dt(D){pe.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),pe.copy(D))}function mt(D){Y.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Y.copy(D))}function ee(D,ct){let q=l.get(ct);q===void 0&&(q=new WeakMap,l.set(ct,q));let K=q.get(D);K===void 0&&(K=i.getUniformBlockIndex(ct,D.name),q.set(D,K))}function Vt(D,ct){let K=l.get(ct).get(D);c.get(ct)!==K&&(i.uniformBlockBinding(ct,K,D.__bindingPointIndex),c.set(ct,K))}function ye(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},j=null,st={},h={},f=new WeakMap,d=[],m=null,x=!1,g=null,p=null,v=null,y=null,_=null,R=null,T=null,C=new At(0,0,0),I=0,b=!1,M=null,E=null,N=null,U=null,z=null,pe.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:rt,disable:It,bindFramebuffer:Ot,drawBuffers:qt,useProgram:Ie,setBlending:k,setMaterial:On,setFlipSided:Qt,setCullFace:te,setLineWidth:Ct,setPolygonOffset:we,setScissorTest:Et,activeTexture:P,bindTexture:S,unbindTexture:H,compressedTexImage2D:J,compressedTexImage3D:tt,texImage2D:pt,texImage3D:Rt,updateUBOMapping:ee,uniformBlockBinding:Vt,texStorage2D:re,texStorage3D:et,texSubImage2D:$,texSubImage3D:St,compressedTexSubImage2D:lt,compressedTexSubImage3D:dt,scissor:Dt,viewport:mt,reset:ye}}function Xu(i,t,e,n){let s=Dx(n);switch(e){case of:return i*t;case cf:return i*t;case lf:return i*t*2;case Dl:return i*t/s.components*s.byteLength;case Ul:return i*t/s.components*s.byteLength;case hf:return i*t*2/s.components*s.byteLength;case Nl:return i*t*2/s.components*s.byteLength;case af:return i*t*3/s.components*s.byteLength;case hn:return i*t*4/s.components*s.byteLength;case Fl:return i*t*4/s.components*s.byteLength;case Po:case Io:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Lo:case Do:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Mc:case Sc:return Math.max(i,16)*Math.max(t,8)/4;case yc:case bc:return Math.max(i,8)*Math.max(t,8)/2;case wc:case Ac:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Tc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ec:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Cc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Rc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Pc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ic:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Lc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Dc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Uc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Nc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Fc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Oc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case kc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case zc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Bc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Uo:case Vc:case Hc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case uf:case Gc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Wc:case Xc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Dx(i){switch(i){case Ti:case nf:return{byteLength:1,components:1};case Ir:case sf:case Or:return{byteLength:2,components:1};case Il:case Ll:return{byteLength:2,components:4};case ps:case Pl:case Hn:return{byteLength:4,components:1};case rf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Ux(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Nt,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,S){return d?new OffscreenCanvas(P,S):ko("canvas")}function x(P,S,H){let J=1,tt=Et(P);if((tt.width>H||tt.height>H)&&(J=H/Math.max(tt.width,tt.height)),J<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let $=Math.floor(J*tt.width),St=Math.floor(J*tt.height);h===void 0&&(h=m($,St));let lt=S?m($,St):h;return lt.width=$,lt.height=St,lt.getContext("2d").drawImage(P,0,0,$,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+$+"x"+St+")."),lt}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),P;return P}function g(P){return P.generateMipmaps}function p(P){i.generateMipmap(P)}function v(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(P,S,H,J,tt=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let $=S;if(S===i.RED&&(H===i.FLOAT&&($=i.R32F),H===i.HALF_FLOAT&&($=i.R16F),H===i.UNSIGNED_BYTE&&($=i.R8)),S===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&($=i.R8UI),H===i.UNSIGNED_SHORT&&($=i.R16UI),H===i.UNSIGNED_INT&&($=i.R32UI),H===i.BYTE&&($=i.R8I),H===i.SHORT&&($=i.R16I),H===i.INT&&($=i.R32I)),S===i.RG&&(H===i.FLOAT&&($=i.RG32F),H===i.HALF_FLOAT&&($=i.RG16F),H===i.UNSIGNED_BYTE&&($=i.RG8)),S===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&($=i.RG8UI),H===i.UNSIGNED_SHORT&&($=i.RG16UI),H===i.UNSIGNED_INT&&($=i.RG32UI),H===i.BYTE&&($=i.RG8I),H===i.SHORT&&($=i.RG16I),H===i.INT&&($=i.RG32I)),S===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&($=i.RGB8UI),H===i.UNSIGNED_SHORT&&($=i.RGB16UI),H===i.UNSIGNED_INT&&($=i.RGB32UI),H===i.BYTE&&($=i.RGB8I),H===i.SHORT&&($=i.RGB16I),H===i.INT&&($=i.RGB32I)),S===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&($=i.RGBA8UI),H===i.UNSIGNED_SHORT&&($=i.RGBA16UI),H===i.UNSIGNED_INT&&($=i.RGBA32UI),H===i.BYTE&&($=i.RGBA8I),H===i.SHORT&&($=i.RGBA16I),H===i.INT&&($=i.RGBA32I)),S===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),S===i.RGBA){let St=tt?aa:oe.getTransfer(J);H===i.FLOAT&&($=i.RGBA32F),H===i.HALF_FLOAT&&($=i.RGBA16F),H===i.UNSIGNED_BYTE&&($=St===xe?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(P,S){let H;return P?S===null||S===ps||S===Ys?H=i.DEPTH24_STENCIL8:S===Hn?H=i.DEPTH32F_STENCIL8:S===Ir&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ps||S===Ys?H=i.DEPTH_COMPONENT24:S===Hn?H=i.DEPTH_COMPONENT32F:S===Ir&&(H=i.DEPTH_COMPONENT16),H}function R(P,S){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==un&&P.minFilter!==Vn?Math.log2(Math.max(S.width,S.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?S.mipmaps.length:1}function T(P){let S=P.target;S.removeEventListener("dispose",T),I(S),S.isVideoTexture&&u.delete(S)}function C(P){let S=P.target;S.removeEventListener("dispose",C),M(S)}function I(P){let S=n.get(P);if(S.__webglInit===void 0)return;let H=P.source,J=f.get(H);if(J){let tt=J[S.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&b(P),Object.keys(J).length===0&&f.delete(H)}n.remove(P)}function b(P){let S=n.get(P);i.deleteTexture(S.__webglTexture);let H=P.source,J=f.get(H);delete J[S.__cacheKey],o.memory.textures--}function M(P){let S=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(S.__webglFramebuffer[J]))for(let tt=0;tt<S.__webglFramebuffer[J].length;tt++)i.deleteFramebuffer(S.__webglFramebuffer[J][tt]);else i.deleteFramebuffer(S.__webglFramebuffer[J]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[J])}else{if(Array.isArray(S.__webglFramebuffer))for(let J=0;J<S.__webglFramebuffer.length;J++)i.deleteFramebuffer(S.__webglFramebuffer[J]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let J=0;J<S.__webglColorRenderbuffer.length;J++)S.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[J]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let H=P.textures;for(let J=0,tt=H.length;J<tt;J++){let $=n.get(H[J]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),o.memory.textures--),n.remove(H[J])}n.remove(P)}let E=0;function N(){E=0}function U(){let P=E;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),E+=1,P}function z(P){let S=[];return S.push(P.wrapS),S.push(P.wrapT),S.push(P.wrapR||0),S.push(P.magFilter),S.push(P.minFilter),S.push(P.anisotropy),S.push(P.internalFormat),S.push(P.format),S.push(P.type),S.push(P.generateMipmaps),S.push(P.premultiplyAlpha),S.push(P.flipY),S.push(P.unpackAlignment),S.push(P.colorSpace),S.join()}function X(P,S){let H=n.get(P);if(P.isVideoTexture&&Ct(P),P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){let J=P.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(H,P,S);return}}e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+S)}function B(P,S){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Y(H,P,S);return}e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+S)}function Z(P,S){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Y(H,P,S);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+S)}function V(P,S){let H=n.get(P);if(P.version>0&&H.__version!==P.version){nt(H,P,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+S)}let j={[Pr]:i.REPEAT,[ds]:i.CLAMP_TO_EDGE,[vc]:i.MIRRORED_REPEAT},st={[un]:i.NEAREST,[Dd]:i.NEAREST_MIPMAP_NEAREST,[no]:i.NEAREST_MIPMAP_LINEAR,[Vn]:i.LINEAR,[Ia]:i.LINEAR_MIPMAP_NEAREST,[Si]:i.LINEAR_MIPMAP_LINEAR},xt={[Od]:i.NEVER,[Gd]:i.ALWAYS,[kd]:i.LESS,[df]:i.LEQUAL,[zd]:i.EQUAL,[Hd]:i.GEQUAL,[Bd]:i.GREATER,[Vd]:i.NOTEQUAL};function Gt(P,S){if(S.type===Hn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Vn||S.magFilter===Ia||S.magFilter===no||S.magFilter===Si||S.minFilter===Vn||S.minFilter===Ia||S.minFilter===no||S.minFilter===Si)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,j[S.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,j[S.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,j[S.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,st[S.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,st[S.minFilter]),S.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,xt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===un||S.minFilter!==no&&S.minFilter!==Si||S.type===Hn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function pe(P,S){let H=!1;P.__webglInit===void 0&&(P.__webglInit=!0,S.addEventListener("dispose",T));let J=S.source,tt=f.get(J);tt===void 0&&(tt={},f.set(J,tt));let $=z(S);if($!==P.__cacheKey){tt[$]===void 0&&(tt[$]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,H=!0),tt[$].usedTimes++;let St=tt[P.__cacheKey];St!==void 0&&(tt[P.__cacheKey].usedTimes--,St.usedTimes===0&&b(S)),P.__cacheKey=$,P.__webglTexture=tt[$].texture}return H}function Y(P,S,H){let J=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(J=i.TEXTURE_3D);let tt=pe(P,S),$=S.source;e.bindTexture(J,P.__webglTexture,i.TEXTURE0+H);let St=n.get($);if($.version!==St.__version||tt===!0){e.activeTexture(i.TEXTURE0+H);let lt=oe.getPrimaries(oe.workingColorSpace),dt=S.colorSpace===Xi?null:oe.getPrimaries(S.colorSpace),re=S.colorSpace===Xi||lt===dt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let et=x(S.image,!1,s.maxTextureSize);et=we(S,et);let pt=r.convert(S.format,S.colorSpace),Rt=r.convert(S.type),Dt=y(S.internalFormat,pt,Rt,S.colorSpace,S.isVideoTexture);Gt(J,S);let mt,ee=S.mipmaps,Vt=S.isVideoTexture!==!0,ye=St.__version===void 0||tt===!0,D=$.dataReady,ct=R(S,et);if(S.isDepthTexture)Dt=_(S.format===Zs,S.type),ye&&(Vt?e.texStorage2D(i.TEXTURE_2D,1,Dt,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,Dt,et.width,et.height,0,pt,Rt,null));else if(S.isDataTexture)if(ee.length>0){Vt&&ye&&e.texStorage2D(i.TEXTURE_2D,ct,Dt,ee[0].width,ee[0].height);for(let q=0,K=ee.length;q<K;q++)mt=ee[q],Vt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Rt,mt.data):e.texImage2D(i.TEXTURE_2D,q,Dt,mt.width,mt.height,0,pt,Rt,mt.data);S.generateMipmaps=!1}else Vt?(ye&&e.texStorage2D(i.TEXTURE_2D,ct,Dt,et.width,et.height),D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,et.width,et.height,pt,Rt,et.data)):e.texImage2D(i.TEXTURE_2D,0,Dt,et.width,et.height,0,pt,Rt,et.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Vt&&ye&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ct,Dt,ee[0].width,ee[0].height,et.depth);for(let q=0,K=ee.length;q<K;q++)if(mt=ee[q],S.format!==hn)if(pt!==null)if(Vt){if(D)if(S.layerUpdates.size>0){let ft=Xu(mt.width,mt.height,S.format,S.type);for(let ht of S.layerUpdates){let kt=mt.data.subarray(ht*ft/mt.data.BYTES_PER_ELEMENT,(ht+1)*ft/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ht,mt.width,mt.height,1,pt,kt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,et.depth,pt,mt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Dt,mt.width,mt.height,et.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Vt?D&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,et.depth,pt,Rt,mt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Dt,mt.width,mt.height,et.depth,0,pt,Rt,mt.data)}else{Vt&&ye&&e.texStorage2D(i.TEXTURE_2D,ct,Dt,ee[0].width,ee[0].height);for(let q=0,K=ee.length;q<K;q++)mt=ee[q],S.format!==hn?pt!==null?Vt?D&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Dt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Vt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Rt,mt.data):e.texImage2D(i.TEXTURE_2D,q,Dt,mt.width,mt.height,0,pt,Rt,mt.data)}else if(S.isDataArrayTexture)if(Vt){if(ye&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ct,Dt,et.width,et.height,et.depth),D)if(S.layerUpdates.size>0){let q=Xu(et.width,et.height,S.format,S.type);for(let K of S.layerUpdates){let ft=et.data.subarray(K*q/et.data.BYTES_PER_ELEMENT,(K+1)*q/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,K,et.width,et.height,1,pt,Rt,ft)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,pt,Rt,et.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Dt,et.width,et.height,et.depth,0,pt,Rt,et.data);else if(S.isData3DTexture)Vt?(ye&&e.texStorage3D(i.TEXTURE_3D,ct,Dt,et.width,et.height,et.depth),D&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,pt,Rt,et.data)):e.texImage3D(i.TEXTURE_3D,0,Dt,et.width,et.height,et.depth,0,pt,Rt,et.data);else if(S.isFramebufferTexture){if(ye)if(Vt)e.texStorage2D(i.TEXTURE_2D,ct,Dt,et.width,et.height);else{let q=et.width,K=et.height;for(let ft=0;ft<ct;ft++)e.texImage2D(i.TEXTURE_2D,ft,Dt,q,K,0,pt,Rt,null),q>>=1,K>>=1}}else if(ee.length>0){if(Vt&&ye){let q=Et(ee[0]);e.texStorage2D(i.TEXTURE_2D,ct,Dt,q.width,q.height)}for(let q=0,K=ee.length;q<K;q++)mt=ee[q],Vt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,pt,Rt,mt):e.texImage2D(i.TEXTURE_2D,q,Dt,pt,Rt,mt);S.generateMipmaps=!1}else if(Vt){if(ye){let q=Et(et);e.texStorage2D(i.TEXTURE_2D,ct,Dt,q.width,q.height)}D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Rt,et)}else e.texImage2D(i.TEXTURE_2D,0,Dt,pt,Rt,et);g(S)&&p(J),St.__version=$.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function nt(P,S,H){if(S.image.length!==6)return;let J=pe(P,S),tt=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+H);let $=n.get(tt);if(tt.version!==$.__version||J===!0){e.activeTexture(i.TEXTURE0+H);let St=oe.getPrimaries(oe.workingColorSpace),lt=S.colorSpace===Xi?null:oe.getPrimaries(S.colorSpace),dt=S.colorSpace===Xi||St===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);let re=S.isCompressedTexture||S.image[0].isCompressedTexture,et=S.image[0]&&S.image[0].isDataTexture,pt=[];for(let K=0;K<6;K++)!re&&!et?pt[K]=x(S.image[K],!0,s.maxCubemapSize):pt[K]=et?S.image[K].image:S.image[K],pt[K]=we(S,pt[K]);let Rt=pt[0],Dt=r.convert(S.format,S.colorSpace),mt=r.convert(S.type),ee=y(S.internalFormat,Dt,mt,S.colorSpace),Vt=S.isVideoTexture!==!0,ye=$.__version===void 0||J===!0,D=tt.dataReady,ct=R(S,Rt);Gt(i.TEXTURE_CUBE_MAP,S);let q;if(re){Vt&&ye&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ct,ee,Rt.width,Rt.height);for(let K=0;K<6;K++){q=pt[K].mipmaps;for(let ft=0;ft<q.length;ft++){let ht=q[ft];S.format!==hn?Dt!==null?Vt?D&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft,0,0,ht.width,ht.height,Dt,ht.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft,ee,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Vt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft,0,0,ht.width,ht.height,Dt,mt,ht.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft,ee,ht.width,ht.height,0,Dt,mt,ht.data)}}}else{if(q=S.mipmaps,Vt&&ye){q.length>0&&ct++;let K=Et(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ct,ee,K.width,K.height)}for(let K=0;K<6;K++)if(et){Vt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,pt[K].width,pt[K].height,Dt,mt,pt[K].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,ee,pt[K].width,pt[K].height,0,Dt,mt,pt[K].data);for(let ft=0;ft<q.length;ft++){let kt=q[ft].image[K].image;Vt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft+1,0,0,kt.width,kt.height,Dt,mt,kt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft+1,ee,kt.width,kt.height,0,Dt,mt,kt.data)}}else{Vt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Dt,mt,pt[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,ee,Dt,mt,pt[K]);for(let ft=0;ft<q.length;ft++){let ht=q[ft];Vt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft+1,0,0,Dt,mt,ht.image[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ft+1,ee,Dt,mt,ht.image[K])}}}g(S)&&p(i.TEXTURE_CUBE_MAP),$.__version=tt.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function _t(P,S,H,J,tt,$){let St=r.convert(H.format,H.colorSpace),lt=r.convert(H.type),dt=y(H.internalFormat,St,lt,H.colorSpace),re=n.get(S),et=n.get(H);if(et.__renderTarget=S,!re.__hasExternalTextures){let pt=Math.max(1,S.width>>$),Rt=Math.max(1,S.height>>$);tt===i.TEXTURE_3D||tt===i.TEXTURE_2D_ARRAY?e.texImage3D(tt,$,dt,pt,Rt,S.depth,0,St,lt,null):e.texImage2D(tt,$,dt,pt,Rt,0,St,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),te(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,tt,et.__webglTexture,0,Qt(S)):(tt===i.TEXTURE_2D||tt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,tt,et.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function rt(P,S,H){if(i.bindRenderbuffer(i.RENDERBUFFER,P),S.depthBuffer){let J=S.depthTexture,tt=J&&J.isDepthTexture?J.type:null,$=_(S.stencilBuffer,tt),St=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,lt=Qt(S);te(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,lt,$,S.width,S.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,lt,$,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,$,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,St,i.RENDERBUFFER,P)}else{let J=S.textures;for(let tt=0;tt<J.length;tt++){let $=J[tt],St=r.convert($.format,$.colorSpace),lt=r.convert($.type),dt=y($.internalFormat,St,lt,$.colorSpace),re=Qt(S);H&&te(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,dt,S.width,S.height):te(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,dt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,dt,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function It(P,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=n.get(S.depthTexture);J.__renderTarget=S,(!J.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),X(S.depthTexture,0);let tt=J.__webglTexture,$=Qt(S);if(S.depthTexture.format===Vs)te(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0);else if(S.depthTexture.format===Zs)te(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function Ot(P){let S=n.get(P),H=P.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==P.depthTexture){let J=P.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),J){let tt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,J.removeEventListener("dispose",tt)};J.addEventListener("dispose",tt),S.__depthDisposeCallback=tt}S.__boundDepthTexture=J}if(P.depthTexture&&!S.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");It(S.__webglFramebuffer,P)}else if(H){S.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[J]),S.__webglDepthbuffer[J]===void 0)S.__webglDepthbuffer[J]=i.createRenderbuffer(),rt(S.__webglDepthbuffer[J],P,!1);else{let tt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,$)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),rt(S.__webglDepthbuffer,P,!1);else{let J=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,tt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function qt(P,S,H){let J=n.get(P);S!==void 0&&_t(J.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Ot(P)}function Ie(P){let S=P.texture,H=n.get(P),J=n.get(S);P.addEventListener("dispose",C);let tt=P.textures,$=P.isWebGLCubeRenderTarget===!0,St=tt.length>1;if(St||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=S.version,o.memory.textures++),$){H.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(S.mipmaps&&S.mipmaps.length>0){H.__webglFramebuffer[lt]=[];for(let dt=0;dt<S.mipmaps.length;dt++)H.__webglFramebuffer[lt][dt]=i.createFramebuffer()}else H.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){H.__webglFramebuffer=[];for(let lt=0;lt<S.mipmaps.length;lt++)H.__webglFramebuffer[lt]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(St)for(let lt=0,dt=tt.length;lt<dt;lt++){let re=n.get(tt[lt]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&te(P)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let lt=0;lt<tt.length;lt++){let dt=tt[lt];H.__webglColorRenderbuffer[lt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[lt]);let re=r.convert(dt.format,dt.colorSpace),et=r.convert(dt.type),pt=y(dt.internalFormat,re,et,dt.colorSpace,P.isXRRenderTarget===!0),Rt=Qt(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,pt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,H.__webglColorRenderbuffer[lt])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),rt(H.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),Gt(i.TEXTURE_CUBE_MAP,S);for(let lt=0;lt<6;lt++)if(S.mipmaps&&S.mipmaps.length>0)for(let dt=0;dt<S.mipmaps.length;dt++)_t(H.__webglFramebuffer[lt][dt],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,dt);else _t(H.__webglFramebuffer[lt],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);g(S)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let lt=0,dt=tt.length;lt<dt;lt++){let re=tt[lt],et=n.get(re);e.bindTexture(i.TEXTURE_2D,et.__webglTexture),Gt(i.TEXTURE_2D,re),_t(H.__webglFramebuffer,P,re,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,0),g(re)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(lt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(lt,J.__webglTexture),Gt(lt,S),S.mipmaps&&S.mipmaps.length>0)for(let dt=0;dt<S.mipmaps.length;dt++)_t(H.__webglFramebuffer[dt],P,S,i.COLOR_ATTACHMENT0,lt,dt);else _t(H.__webglFramebuffer,P,S,i.COLOR_ATTACHMENT0,lt,0);g(S)&&p(lt),e.unbindTexture()}P.depthBuffer&&Ot(P)}function se(P){let S=P.textures;for(let H=0,J=S.length;H<J;H++){let tt=S[H];if(g(tt)){let $=v(P),St=n.get(tt).__webglTexture;e.bindTexture($,St),p($),e.unbindTexture()}}}let Fe=[],k=[];function On(P){if(P.samples>0){if(te(P)===!1){let S=P.textures,H=P.width,J=P.height,tt=i.COLOR_BUFFER_BIT,$=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,St=n.get(P),lt=S.length>1;if(lt)for(let dt=0;dt<S.length;dt++)e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let dt=0;dt<S.length;dt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(tt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(tt|=i.STENCIL_BUFFER_BIT)),lt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,St.__webglColorRenderbuffer[dt]);let re=n.get(S[dt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0)}i.blitFramebuffer(0,0,H,J,0,0,H,J,tt,i.NEAREST),c===!0&&(Fe.length=0,k.length=0,Fe.push(i.COLOR_ATTACHMENT0+dt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Fe.push($),k.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,k)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Fe))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),lt)for(let dt=0;dt<S.length;dt++){e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.RENDERBUFFER,St.__webglColorRenderbuffer[dt]);let re=n.get(S[dt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.TEXTURE_2D,re,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){let S=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Qt(P){return Math.min(s.maxSamples,P.samples)}function te(P){let S=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Ct(P){let S=o.render.frame;u.get(P)!==S&&(u.set(P,S),P.update())}function we(P,S){let H=P.colorSpace,J=P.format,tt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||H!==tr&&H!==Xi&&(oe.getTransfer(H)===xe?(J!==hn||tt!==Ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),S}function Et(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=N,this.setTexture2D=X,this.setTexture2DArray=B,this.setTexture3D=Z,this.setTextureCube=V,this.rebindTextures=qt,this.setupRenderTarget=Ie,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=On,this.setupDepthRenderbuffer=Ot,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=te}function Nx(i,t){function e(n,s=Xi){let r,o=oe.getTransfer(s);if(n===Ti)return i.UNSIGNED_BYTE;if(n===Il)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ll)return i.UNSIGNED_SHORT_5_5_5_1;if(n===rf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===nf)return i.BYTE;if(n===sf)return i.SHORT;if(n===Ir)return i.UNSIGNED_SHORT;if(n===Pl)return i.INT;if(n===ps)return i.UNSIGNED_INT;if(n===Hn)return i.FLOAT;if(n===Or)return i.HALF_FLOAT;if(n===of)return i.ALPHA;if(n===af)return i.RGB;if(n===hn)return i.RGBA;if(n===cf)return i.LUMINANCE;if(n===lf)return i.LUMINANCE_ALPHA;if(n===Vs)return i.DEPTH_COMPONENT;if(n===Zs)return i.DEPTH_STENCIL;if(n===Dl)return i.RED;if(n===Ul)return i.RED_INTEGER;if(n===hf)return i.RG;if(n===Nl)return i.RG_INTEGER;if(n===Fl)return i.RGBA_INTEGER;if(n===Po||n===Io||n===Lo||n===Do)if(o===xe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Po)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Do)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Po)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Lo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Do)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===yc||n===Mc||n===bc||n===Sc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===yc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Mc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===bc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Sc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===wc||n===Ac||n===Tc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===wc||n===Ac)return o===xe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Tc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ec||n===Cc||n===Rc||n===Pc||n===Ic||n===Lc||n===Dc||n===Uc||n===Nc||n===Fc||n===Oc||n===kc||n===zc||n===Bc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ec)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Cc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Rc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Pc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ic)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Lc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Dc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Uc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Nc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Fc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Oc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===kc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===zc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Bc)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Uo||n===Vc||n===Hc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Uo)return o===xe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Vc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Hc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===uf||n===Gc||n===Wc||n===Xc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Uo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Gc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Wc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Xc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ys?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var al=class extends ln{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},_e=class extends Qe{constructor(){super(),this.isGroup=!0,this.type="Group"}},Fx={type:"move"},Cr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),p=this._getHandJoint(l,x);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,m=.005;l.inputState.pinching&&f>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Fx)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new _e;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ox=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,kx=`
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

}`,cl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ln,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Wn({vertexShader:Ox,fragmentShader:kx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ge(new Ji(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ll=class extends $i{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,m=null,x=new cl,g=e.getContextAttributes(),p=null,v=null,y=[],_=[],R=new Nt,T=null,C=new ln;C.viewport=new be;let I=new ln;I.viewport=new be;let b=[C,I],M=new al,E=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let nt=y[Y];return nt===void 0&&(nt=new Cr,y[Y]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(Y){let nt=y[Y];return nt===void 0&&(nt=new Cr,y[Y]=nt),nt.getGripSpace()},this.getHand=function(Y){let nt=y[Y];return nt===void 0&&(nt=new Cr,y[Y]=nt),nt.getHandSpace()};function U(Y){let nt=_.indexOf(Y.inputSource);if(nt===-1)return;let _t=y[nt];_t!==void 0&&(_t.update(Y.inputSource,Y.frame,l||o),_t.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",X);for(let Y=0;Y<y.length;Y++){let nt=_[Y];nt!==null&&(_[Y]=null,y[Y].disconnect(nt))}E=null,N=null,x.reset(),t.setRenderTarget(p),d=null,f=null,h=null,s=null,v=null,pe.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",z),s.addEventListener("inputsourceschange",X),g.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(R),s.renderState.layers===void 0){let nt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,nt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Ei(d.framebufferWidth,d.framebufferHeight,{format:hn,type:Ti,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let nt=null,_t=null,rt=null;g.depth&&(rt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=g.stencil?Zs:Vs,_t=g.stencil?Ys:ps);let It={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};h=new XRWebGLBinding(s,e),f=h.createProjectionLayer(It),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new Ei(f.textureWidth,f.textureHeight,{format:hn,type:Ti,depthTexture:new $o(f.textureWidth,f.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),pe.setContext(s),pe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function X(Y){for(let nt=0;nt<Y.removed.length;nt++){let _t=Y.removed[nt],rt=_.indexOf(_t);rt>=0&&(_[rt]=null,y[rt].disconnect(_t))}for(let nt=0;nt<Y.added.length;nt++){let _t=Y.added[nt],rt=_.indexOf(_t);if(rt===-1){for(let Ot=0;Ot<y.length;Ot++)if(Ot>=_.length){_.push(_t),rt=Ot;break}else if(_[Ot]===null){_[Ot]=_t,rt=Ot;break}if(rt===-1)break}let It=y[rt];It&&It.connect(_t)}}let B=new L,Z=new L;function V(Y,nt,_t){B.setFromMatrixPosition(nt.matrixWorld),Z.setFromMatrixPosition(_t.matrixWorld);let rt=B.distanceTo(Z),It=nt.projectionMatrix.elements,Ot=_t.projectionMatrix.elements,qt=It[14]/(It[10]-1),Ie=It[14]/(It[10]+1),se=(It[9]+1)/It[5],Fe=(It[9]-1)/It[5],k=(It[8]-1)/It[0],On=(Ot[8]+1)/Ot[0],Qt=qt*k,te=qt*On,Ct=rt/(-k+On),we=Ct*-k;if(nt.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(we),Y.translateZ(Ct),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),It[10]===-1)Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{let Et=qt+Ct,P=Ie+Ct,S=Qt-we,H=te+(rt-we),J=se*Ie/P*Et,tt=Fe*Ie/P*Et;Y.projectionMatrix.makePerspective(S,H,J,tt,Et,P),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function j(Y,nt){nt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(nt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let nt=Y.near,_t=Y.far;x.texture!==null&&(x.depthNear>0&&(nt=x.depthNear),x.depthFar>0&&(_t=x.depthFar)),M.near=I.near=C.near=nt,M.far=I.far=C.far=_t,(E!==M.near||N!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),E=M.near,N=M.far),C.layers.mask=Y.layers.mask|2,I.layers.mask=Y.layers.mask|4,M.layers.mask=C.layers.mask|I.layers.mask;let rt=Y.parent,It=M.cameras;j(M,rt);for(let Ot=0;Ot<It.length;Ot++)j(It[Ot],rt);It.length===2?V(M,C,I):M.projectionMatrix.copy(C.projectionMatrix),st(Y,M,rt)};function st(Y,nt,_t){_t===null?Y.matrix.copy(nt.matrixWorld):(Y.matrix.copy(_t.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(nt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Yc*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(M)};let xt=null;function Gt(Y,nt){if(u=nt.getViewerPose(l||o),m=nt,u!==null){let _t=u.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let rt=!1;_t.length!==M.cameras.length&&(M.cameras.length=0,rt=!0);for(let Ot=0;Ot<_t.length;Ot++){let qt=_t[Ot],Ie=null;if(d!==null)Ie=d.getViewport(qt);else{let Fe=h.getViewSubImage(f,qt);Ie=Fe.viewport,Ot===0&&(t.setRenderTargetTextures(v,Fe.colorTexture,f.ignoreDepthValues?void 0:Fe.depthStencilTexture),t.setRenderTarget(v))}let se=b[Ot];se===void 0&&(se=new ln,se.layers.enable(Ot),se.viewport=new be,b[Ot]=se),se.matrix.fromArray(qt.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(qt.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(Ie.x,Ie.y,Ie.width,Ie.height),Ot===0&&(M.matrix.copy(se.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),rt===!0&&M.cameras.push(se)}let It=s.enabledFeatures;if(It&&It.includes("depth-sensing")){let Ot=h.getDepthInformation(_t[0]);Ot&&Ot.isValid&&Ot.texture&&x.init(t,Ot,s.renderState)}}for(let _t=0;_t<y.length;_t++){let rt=_[_t],It=y[_t];rt!==null&&It!==void 0&&It.update(rt,nt,l||o)}xt&&xt(Y,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),m=null}let pe=new _f;pe.setAnimationLoop(Gt),this.setAnimationLoop=function(Y){xt=Y},this.dispose=function(){}}},cs=new Gn,zx=new ue;function Bx(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,xf(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,v,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),h(g,p)):p.isMeshPhongMaterial?(r(g,p),u(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,_)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),x(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,v,y):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===je&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===je&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let v=t.get(p),y=v.envMap,_=v.envMapRotation;y&&(g.envMap.value=y,cs.copy(_),cs.x*=-1,cs.y*=-1,cs.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(cs.y*=-1,cs.z*=-1),g.envMapRotation.value.setFromMatrix4(zx.makeRotationFromEuler(cs)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,v,y){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*v,g.scale.value=y*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function h(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,v){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===je&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function x(g,p){let v=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Vx(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(v,y){let _=y.program;n.uniformBlockBinding(v,_)}function l(v,y){let _=s[v.id];_===void 0&&(m(v),_=u(v),s[v.id]=_,v.addEventListener("dispose",g));let R=y.program;n.updateUBOMapping(v,R);let T=t.render.frame;r[v.id]!==T&&(f(v),r[v.id]=T)}function u(v){let y=h();v.__bindingPointIndex=y;let _=i.createBuffer(),R=v.__size,T=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,R,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,_),_}function h(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let y=s[v.id],_=v.uniforms,R=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let T=0,C=_.length;T<C;T++){let I=Array.isArray(_[T])?_[T]:[_[T]];for(let b=0,M=I.length;b<M;b++){let E=I[b];if(d(E,T,b,R)===!0){let N=E.__offset,U=Array.isArray(E.value)?E.value:[E.value],z=0;for(let X=0;X<U.length;X++){let B=U[X],Z=x(B);typeof B=="number"||typeof B=="boolean"?(E.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,N+z,E.__data)):B.isMatrix3?(E.__data[0]=B.elements[0],E.__data[1]=B.elements[1],E.__data[2]=B.elements[2],E.__data[3]=0,E.__data[4]=B.elements[3],E.__data[5]=B.elements[4],E.__data[6]=B.elements[5],E.__data[7]=0,E.__data[8]=B.elements[6],E.__data[9]=B.elements[7],E.__data[10]=B.elements[8],E.__data[11]=0):(B.toArray(E.__data,z),z+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,E.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(v,y,_,R){let T=v.value,C=y+"_"+_;if(R[C]===void 0)return typeof T=="number"||typeof T=="boolean"?R[C]=T:R[C]=T.clone(),!0;{let I=R[C];if(typeof T=="number"||typeof T=="boolean"){if(I!==T)return R[C]=T,!0}else if(I.equals(T)===!1)return I.copy(T),!0}return!1}function m(v){let y=v.uniforms,_=0,R=16;for(let C=0,I=y.length;C<I;C++){let b=Array.isArray(y[C])?y[C]:[y[C]];for(let M=0,E=b.length;M<E;M++){let N=b[M],U=Array.isArray(N.value)?N.value:[N.value];for(let z=0,X=U.length;z<X;z++){let B=U[z],Z=x(B),V=_%R,j=V%Z.boundary,st=V+j;_+=j,st!==0&&R-st<Z.storage&&(_+=R-st),N.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=_,_+=Z.storage}}}let T=_%R;return T>0&&(_+=R-T),v.__size=_,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function g(v){let y=v.target;y.removeEventListener("dispose",g);let _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function p(){for(let v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Jo=class{constructor(t={}){let{canvas:e=Xd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,p=null,v=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Bn,this.toneMapping=Zi,this.toneMappingExposure=1;let _=this,R=!1,T=0,C=0,I=null,b=-1,M=null,E=new be,N=new be,U=null,z=new At(0),X=0,B=e.width,Z=e.height,V=1,j=null,st=null,xt=new be(0,0,B,Z),Gt=new be(0,0,B,Z),pe=!1,Y=new Ur,nt=!1,_t=!1,rt=new ue,It=new ue,Ot=new L,qt=new be,Ie={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},se=!1;function Fe(){return I===null?V:1}let k=n;function On(A,F){return e.getContext(A,F)}try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",ht,!1),k===null){let F="webgl2";if(k=On(F,A),k===null)throw On(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Qt,te,Ct,we,Et,P,S,H,J,tt,$,St,lt,dt,re,et,pt,Rt,Dt,mt,ee,Vt,ye,D;function ct(){Qt=new ig(k),Qt.init(),Vt=new Nx(k,Qt),te=new K0(k,Qt,t,Vt),Ct=new Lx(k,Qt),te.reverseDepthBuffer&&f&&Ct.buffers.depth.setReversed(!0),we=new og(k),Et=new vx,P=new Ux(k,Qt,Ct,Et,te,Vt,we),S=new Q0(_),H=new ng(_),J=new dp(k),ye=new $0(k,J),tt=new sg(k,J,we,ye),$=new cg(k,tt,J,we),Dt=new ag(k,te,P),et=new j0(Et),St=new _x(_,S,H,Qt,te,ye,et),lt=new Bx(_,Et),dt=new Mx,re=new Ex(Qt),Rt=new Z0(_,S,H,Ct,$,d,c),pt=new Px(_,$,te),D=new Vx(k,we,te,Ct),mt=new J0(k,Qt,we),ee=new rg(k,Qt,we),we.programs=St.programs,_.capabilities=te,_.extensions=Qt,_.properties=Et,_.renderLists=dt,_.shadowMap=pt,_.state=Ct,_.info=we}ct();let q=new ll(_,k);this.xr=q,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let A=Qt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Qt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(A){A!==void 0&&(V=A,this.setSize(B,Z,!1))},this.getSize=function(A){return A.set(B,Z)},this.setSize=function(A,F,G=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=A,Z=F,e.width=Math.floor(A*V),e.height=Math.floor(F*V),G===!0&&(e.style.width=A+"px",e.style.height=F+"px"),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(B*V,Z*V).floor()},this.setDrawingBufferSize=function(A,F,G){B=A,Z=F,V=G,e.width=Math.floor(A*G),e.height=Math.floor(F*G),this.setViewport(0,0,A,F)},this.getCurrentViewport=function(A){return A.copy(E)},this.getViewport=function(A){return A.copy(xt)},this.setViewport=function(A,F,G,W){A.isVector4?xt.set(A.x,A.y,A.z,A.w):xt.set(A,F,G,W),Ct.viewport(E.copy(xt).multiplyScalar(V).round())},this.getScissor=function(A){return A.copy(Gt)},this.setScissor=function(A,F,G,W){A.isVector4?Gt.set(A.x,A.y,A.z,A.w):Gt.set(A,F,G,W),Ct.scissor(N.copy(Gt).multiplyScalar(V).round())},this.getScissorTest=function(){return pe},this.setScissorTest=function(A){Ct.setScissorTest(pe=A)},this.setOpaqueSort=function(A){j=A},this.setTransparentSort=function(A){st=A},this.getClearColor=function(A){return A.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor.apply(Rt,arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha.apply(Rt,arguments)},this.clear=function(A=!0,F=!0,G=!0){let W=0;if(A){let O=!1;if(I!==null){let it=I.texture.format;O=it===Fl||it===Nl||it===Ul}if(O){let it=I.texture.type,ut=it===Ti||it===ps||it===Ir||it===Ys||it===Il||it===Ll,yt=Rt.getClearColor(),Mt=Rt.getClearAlpha(),Ut=yt.r,zt=yt.g,bt=yt.b;ut?(m[0]=Ut,m[1]=zt,m[2]=bt,m[3]=Mt,k.clearBufferuiv(k.COLOR,0,m)):(x[0]=Ut,x[1]=zt,x[2]=bt,x[3]=Mt,k.clearBufferiv(k.COLOR,0,x))}else W|=k.COLOR_BUFFER_BIT}F&&(W|=k.DEPTH_BUFFER_BIT),G&&(W|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),dt.dispose(),re.dispose(),Et.dispose(),S.dispose(),H.dispose(),$.dispose(),ye.dispose(),D.dispose(),St.dispose(),q.dispose(),q.removeEventListener("sessionstart",zh),q.removeEventListener("sessionend",Bh),ns.stop()};function K(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;let A=we.autoReset,F=pt.enabled,G=pt.autoUpdate,W=pt.needsUpdate,O=pt.type;ct(),we.autoReset=A,pt.enabled=F,pt.autoUpdate=G,pt.needsUpdate=W,pt.type=O}function ht(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function kt(A){let F=A.target;F.removeEventListener("dispose",kt),De(F)}function De(A){en(A),Et.remove(A)}function en(A){let F=Et.get(A).programs;F!==void 0&&(F.forEach(function(G){St.releaseProgram(G)}),A.isShaderMaterial&&St.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,G,W,O,it){F===null&&(F=Ie);let ut=O.isMesh&&O.matrixWorld.determinant()<0,yt=nd(A,F,G,W,O);Ct.setMaterial(W,ut);let Mt=G.index,Ut=1;if(W.wireframe===!0){if(Mt=tt.getWireframeAttribute(G),Mt===void 0)return;Ut=2}let zt=G.drawRange,bt=G.attributes.position,ce=zt.start*Ut,Me=(zt.start+zt.count)*Ut;it!==null&&(ce=Math.max(ce,it.start*Ut),Me=Math.min(Me,(it.start+it.count)*Ut)),Mt!==null?(ce=Math.max(ce,0),Me=Math.min(Me,Mt.count)):bt!=null&&(ce=Math.max(ce,0),Me=Math.min(Me,bt.count));let Ae=Me-ce;if(Ae<0||Ae===1/0)return;ye.setup(O,W,yt,G,Mt);let Mn,le=mt;if(Mt!==null&&(Mn=J.get(Mt),le=ee,le.setIndex(Mn)),O.isMesh)W.wireframe===!0?(Ct.setLineWidth(W.wireframeLinewidth*Fe()),le.setMode(k.LINES)):le.setMode(k.TRIANGLES);else if(O.isLine){let wt=W.linewidth;wt===void 0&&(wt=1),Ct.setLineWidth(wt*Fe()),O.isLineSegments?le.setMode(k.LINES):O.isLineLoop?le.setMode(k.LINE_LOOP):le.setMode(k.LINE_STRIP)}else O.isPoints?le.setMode(k.POINTS):O.isSprite&&le.setMode(k.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)le.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Qt.get("WEBGL_multi_draw"))le.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let wt=O._multiDrawStarts,mi=O._multiDrawCounts,he=O._multiDrawCount,Jn=Mt?J.get(Mt).bytesPerElement:1,ws=Et.get(W).currentProgram.getUniforms();for(let Cn=0;Cn<he;Cn++)ws.setValue(k,"_gl_DrawID",Cn),le.render(wt[Cn]/Jn,mi[Cn])}else if(O.isInstancedMesh)le.renderInstances(ce,Ae,O.count);else if(G.isInstancedBufferGeometry){let wt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,mi=Math.min(G.instanceCount,wt);le.renderInstances(ce,Ae,mi)}else le.render(ce,Ae)};function me(A,F,G){A.transparent===!0&&A.side===In&&A.forceSinglePass===!1?(A.side=je,A.needsUpdate=!0,eo(A,F,G),A.side=ci,A.needsUpdate=!0,eo(A,F,G),A.side=In):eo(A,F,G)}this.compile=function(A,F,G=null){G===null&&(G=A),p=re.get(G),p.init(F),y.push(p),G.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),A!==G&&A.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();let W=new Set;return A.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let it=O.material;if(it)if(Array.isArray(it))for(let ut=0;ut<it.length;ut++){let yt=it[ut];me(yt,G,O),W.add(yt)}else me(it,G,O),W.add(it)}),y.pop(),p=null,W},this.compileAsync=function(A,F,G=null){let W=this.compile(A,F,G);return new Promise(O=>{function it(){if(W.forEach(function(ut){Et.get(ut).currentProgram.isReady()&&W.delete(ut)}),W.size===0){O(A);return}setTimeout(it,10)}Qt.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let $n=null;function pi(A){$n&&$n(A)}function zh(){ns.stop()}function Bh(){ns.start()}let ns=new _f;ns.setAnimationLoop(pi),typeof self<"u"&&ns.setContext(self),this.setAnimationLoop=function(A){$n=A,q.setAnimationLoop(A),A===null?ns.stop():ns.start()},q.addEventListener("sessionstart",zh),q.addEventListener("sessionend",Bh),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(F),F=q.getCamera()),A.isScene===!0&&A.onBeforeRender(_,A,F,I),p=re.get(A,y.length),p.init(F),y.push(p),It.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(It),_t=this.localClippingEnabled,nt=et.init(this.clippingPlanes,_t),g=dt.get(A,v.length),g.init(),v.push(g),q.enabled===!0&&q.isPresenting===!0){let it=_.xr.getDepthSensingMesh();it!==null&&Pa(it,F,-1/0,_.sortObjects)}Pa(A,F,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(j,st),se=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,se&&Rt.addToRenderList(g,A),this.info.render.frame++,nt===!0&&et.beginShadows();let G=p.state.shadowsArray;pt.render(G,A,F),nt===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=g.opaque,O=g.transmissive;if(p.setupLights(),F.isArrayCamera){let it=F.cameras;if(O.length>0)for(let ut=0,yt=it.length;ut<yt;ut++){let Mt=it[ut];Hh(W,O,A,Mt)}se&&Rt.render(A);for(let ut=0,yt=it.length;ut<yt;ut++){let Mt=it[ut];Vh(g,A,Mt,Mt.viewport)}}else O.length>0&&Hh(W,O,A,F),se&&Rt.render(A),Vh(g,A,F);I!==null&&(P.updateMultisampleRenderTarget(I),P.updateRenderTargetMipmap(I)),A.isScene===!0&&A.onAfterRender(_,A,F),ye.resetDefaultState(),b=-1,M=null,y.pop(),y.length>0?(p=y[y.length-1],nt===!0&&et.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?g=v[v.length-1]:g=null};function Pa(A,F,G,W){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)G=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||Y.intersectsSprite(A)){W&&qt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(It);let ut=$.update(A),yt=A.material;yt.visible&&g.push(A,ut,yt,G,qt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||Y.intersectsObject(A))){let ut=$.update(A),yt=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),qt.copy(A.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),qt.copy(ut.boundingSphere.center)),qt.applyMatrix4(A.matrixWorld).applyMatrix4(It)),Array.isArray(yt)){let Mt=ut.groups;for(let Ut=0,zt=Mt.length;Ut<zt;Ut++){let bt=Mt[Ut],ce=yt[bt.materialIndex];ce&&ce.visible&&g.push(A,ut,ce,G,qt.z,bt)}}else yt.visible&&g.push(A,ut,yt,G,qt.z,null)}}let it=A.children;for(let ut=0,yt=it.length;ut<yt;ut++)Pa(it[ut],F,G,W)}function Vh(A,F,G,W){let O=A.opaque,it=A.transmissive,ut=A.transparent;p.setupLightsView(G),nt===!0&&et.setGlobalState(_.clippingPlanes,G),W&&Ct.viewport(E.copy(W)),O.length>0&&to(O,F,G),it.length>0&&to(it,F,G),ut.length>0&&to(ut,F,G),Ct.buffers.depth.setTest(!0),Ct.buffers.depth.setMask(!0),Ct.buffers.color.setMask(!0),Ct.setPolygonOffset(!1)}function Hh(A,F,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new Ei(1,1,{generateMipmaps:!0,type:Qt.has("EXT_color_buffer_half_float")||Qt.has("EXT_color_buffer_float")?Or:Ti,minFilter:Si,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));let it=p.state.transmissionRenderTarget[W.id],ut=W.viewport||E;it.setSize(ut.z,ut.w);let yt=_.getRenderTarget();_.setRenderTarget(it),_.getClearColor(z),X=_.getClearAlpha(),X<1&&_.setClearColor(16777215,.5),_.clear(),se&&Rt.render(G);let Mt=_.toneMapping;_.toneMapping=Zi;let Ut=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),nt===!0&&et.setGlobalState(_.clippingPlanes,W),to(A,G,W),P.updateMultisampleRenderTarget(it),P.updateRenderTargetMipmap(it),Qt.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let bt=0,ce=F.length;bt<ce;bt++){let Me=F[bt],Ae=Me.object,Mn=Me.geometry,le=Me.material,wt=Me.group;if(le.side===In&&Ae.layers.test(W.layers)){let mi=le.side;le.side=je,le.needsUpdate=!0,Gh(Ae,G,W,Mn,le,wt),le.side=mi,le.needsUpdate=!0,zt=!0}}zt===!0&&(P.updateMultisampleRenderTarget(it),P.updateRenderTargetMipmap(it))}_.setRenderTarget(yt),_.setClearColor(z,X),Ut!==void 0&&(W.viewport=Ut),_.toneMapping=Mt}function to(A,F,G){let W=F.isScene===!0?F.overrideMaterial:null;for(let O=0,it=A.length;O<it;O++){let ut=A[O],yt=ut.object,Mt=ut.geometry,Ut=W===null?ut.material:W,zt=ut.group;yt.layers.test(G.layers)&&Gh(yt,F,G,Mt,Ut,zt)}}function Gh(A,F,G,W,O,it){A.onBeforeRender(_,F,G,W,O,it),A.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),O.onBeforeRender(_,F,G,W,A,it),O.transparent===!0&&O.side===In&&O.forceSinglePass===!1?(O.side=je,O.needsUpdate=!0,_.renderBufferDirect(G,F,W,O,A,it),O.side=ci,O.needsUpdate=!0,_.renderBufferDirect(G,F,W,O,A,it),O.side=In):_.renderBufferDirect(G,F,W,O,A,it),A.onAfterRender(_,F,G,W,O,it)}function eo(A,F,G){F.isScene!==!0&&(F=Ie);let W=Et.get(A),O=p.state.lights,it=p.state.shadowsArray,ut=O.state.version,yt=St.getParameters(A,O.state,it,F,G),Mt=St.getProgramCacheKey(yt),Ut=W.programs;W.environment=A.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(A.isMeshStandardMaterial?H:S).get(A.envMap||W.environment),W.envMapRotation=W.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Ut===void 0&&(A.addEventListener("dispose",kt),Ut=new Map,W.programs=Ut);let zt=Ut.get(Mt);if(zt!==void 0){if(W.currentProgram===zt&&W.lightsStateVersion===ut)return Xh(A,yt),zt}else yt.uniforms=St.getUniforms(A),A.onBeforeCompile(yt,_),zt=St.acquireProgram(yt,Mt),Ut.set(Mt,zt),W.uniforms=yt.uniforms;let bt=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(bt.clippingPlanes=et.uniform),Xh(A,yt),W.needsLights=sd(A),W.lightsStateVersion=ut,W.needsLights&&(bt.ambientLightColor.value=O.state.ambient,bt.lightProbe.value=O.state.probe,bt.directionalLights.value=O.state.directional,bt.directionalLightShadows.value=O.state.directionalShadow,bt.spotLights.value=O.state.spot,bt.spotLightShadows.value=O.state.spotShadow,bt.rectAreaLights.value=O.state.rectArea,bt.ltc_1.value=O.state.rectAreaLTC1,bt.ltc_2.value=O.state.rectAreaLTC2,bt.pointLights.value=O.state.point,bt.pointLightShadows.value=O.state.pointShadow,bt.hemisphereLights.value=O.state.hemi,bt.directionalShadowMap.value=O.state.directionalShadowMap,bt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,bt.spotShadowMap.value=O.state.spotShadowMap,bt.spotLightMatrix.value=O.state.spotLightMatrix,bt.spotLightMap.value=O.state.spotLightMap,bt.pointShadowMap.value=O.state.pointShadowMap,bt.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=zt,W.uniformsList=null,zt}function Wh(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Gs.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function Xh(A,F){let G=Et.get(A);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function nd(A,F,G,W,O){F.isScene!==!0&&(F=Ie),P.resetTextureUnits();let it=F.fog,ut=W.isMeshStandardMaterial?F.environment:null,yt=I===null?_.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:tr,Mt=(W.isMeshStandardMaterial?H:S).get(W.envMap||ut),Ut=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,zt=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),bt=!!G.morphAttributes.position,ce=!!G.morphAttributes.normal,Me=!!G.morphAttributes.color,Ae=Zi;W.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Ae=_.toneMapping);let Mn=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,le=Mn!==void 0?Mn.length:0,wt=Et.get(W),mi=p.state.lights;if(nt===!0&&(_t===!0||A!==M)){let kn=A===M&&W.id===b;et.setState(W,A,kn)}let he=!1;W.version===wt.__version?(wt.needsLights&&wt.lightsStateVersion!==mi.state.version||wt.outputColorSpace!==yt||O.isBatchedMesh&&wt.batching===!1||!O.isBatchedMesh&&wt.batching===!0||O.isBatchedMesh&&wt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&wt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&wt.instancing===!1||!O.isInstancedMesh&&wt.instancing===!0||O.isSkinnedMesh&&wt.skinning===!1||!O.isSkinnedMesh&&wt.skinning===!0||O.isInstancedMesh&&wt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&wt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&wt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&wt.instancingMorph===!1&&O.morphTexture!==null||wt.envMap!==Mt||W.fog===!0&&wt.fog!==it||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==et.numPlanes||wt.numIntersection!==et.numIntersection)||wt.vertexAlphas!==Ut||wt.vertexTangents!==zt||wt.morphTargets!==bt||wt.morphNormals!==ce||wt.morphColors!==Me||wt.toneMapping!==Ae||wt.morphTargetsCount!==le)&&(he=!0):(he=!0,wt.__version=W.version);let Jn=wt.currentProgram;he===!0&&(Jn=eo(W,F,O));let ws=!1,Cn=!1,gr=!1,Te=Jn.getUniforms(),oi=wt.uniforms;if(Ct.useProgram(Jn.program)&&(ws=!0,Cn=!0,gr=!0),W.id!==b&&(b=W.id,Cn=!0),ws||M!==A){Ct.buffers.depth.getReversed()?(rt.copy(A.projectionMatrix),Yd(rt),Zd(rt),Te.setValue(k,"projectionMatrix",rt)):Te.setValue(k,"projectionMatrix",A.projectionMatrix),Te.setValue(k,"viewMatrix",A.matrixWorldInverse);let Oi=Te.map.cameraPosition;Oi!==void 0&&Oi.setValue(k,Ot.setFromMatrixPosition(A.matrixWorld)),te.logarithmicDepthBuffer&&Te.setValue(k,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Te.setValue(k,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,Cn=!0,gr=!0)}if(O.isSkinnedMesh){Te.setOptional(k,O,"bindMatrix"),Te.setOptional(k,O,"bindMatrixInverse");let kn=O.skeleton;kn&&(kn.boneTexture===null&&kn.computeBoneTexture(),Te.setValue(k,"boneTexture",kn.boneTexture,P))}O.isBatchedMesh&&(Te.setOptional(k,O,"batchingTexture"),Te.setValue(k,"batchingTexture",O._matricesTexture,P),Te.setOptional(k,O,"batchingIdTexture"),Te.setValue(k,"batchingIdTexture",O._indirectTexture,P),Te.setOptional(k,O,"batchingColorTexture"),O._colorsTexture!==null&&Te.setValue(k,"batchingColorTexture",O._colorsTexture,P));let xr=G.morphAttributes;if((xr.position!==void 0||xr.normal!==void 0||xr.color!==void 0)&&Dt.update(O,G,Jn),(Cn||wt.receiveShadow!==O.receiveShadow)&&(wt.receiveShadow=O.receiveShadow,Te.setValue(k,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(oi.envMap.value=Mt,oi.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&F.environment!==null&&(oi.envMapIntensity.value=F.environmentIntensity),Cn&&(Te.setValue(k,"toneMappingExposure",_.toneMappingExposure),wt.needsLights&&id(oi,gr),it&&W.fog===!0&&lt.refreshFogUniforms(oi,it),lt.refreshMaterialUniforms(oi,W,V,Z,p.state.transmissionRenderTarget[A.id]),Gs.upload(k,Wh(wt),oi,P)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Gs.upload(k,Wh(wt),oi,P),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Te.setValue(k,"center",O.center),Te.setValue(k,"modelViewMatrix",O.modelViewMatrix),Te.setValue(k,"normalMatrix",O.normalMatrix),Te.setValue(k,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let kn=W.uniformsGroups;for(let Oi=0,ki=kn.length;Oi<ki;Oi++){let qh=kn[Oi];D.update(qh,Jn),D.bind(qh,Jn)}}return Jn}function id(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function sd(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(A,F,G){Et.get(A.texture).__webglTexture=F,Et.get(A.depthTexture).__webglTexture=G;let W=Et.get(A);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||Qt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(A,F){let G=Et.get(A);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,G=0){I=A,T=F,C=G;let W=!0,O=null,it=!1,ut=!1;if(A){let Mt=Et.get(A);if(Mt.__useDefaultFramebuffer!==void 0)Ct.bindFramebuffer(k.FRAMEBUFFER,null),W=!1;else if(Mt.__webglFramebuffer===void 0)P.setupRenderTarget(A);else if(Mt.__hasExternalTextures)P.rebindTextures(A,Et.get(A.texture).__webglTexture,Et.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let bt=A.depthTexture;if(Mt.__boundDepthTexture!==bt){if(bt!==null&&Et.has(bt)&&(A.width!==bt.image.width||A.height!==bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(A)}}let Ut=A.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(ut=!0);let zt=Et.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(zt[F])?O=zt[F][G]:O=zt[F],it=!0):A.samples>0&&P.useMultisampledRTT(A)===!1?O=Et.get(A).__webglMultisampledFramebuffer:Array.isArray(zt)?O=zt[G]:O=zt,E.copy(A.viewport),N.copy(A.scissor),U=A.scissorTest}else E.copy(xt).multiplyScalar(V).floor(),N.copy(Gt).multiplyScalar(V).floor(),U=pe;if(Ct.bindFramebuffer(k.FRAMEBUFFER,O)&&W&&Ct.drawBuffers(A,O),Ct.viewport(E),Ct.scissor(N),Ct.setScissorTest(U),it){let Mt=Et.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+F,Mt.__webglTexture,G)}else if(ut){let Mt=Et.get(A.texture),Ut=F||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,Mt.__webglTexture,G||0,Ut)}b=-1},this.readRenderTargetPixels=function(A,F,G,W,O,it,ut){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Et.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ut!==void 0&&(yt=yt[ut]),yt){Ct.bindFramebuffer(k.FRAMEBUFFER,yt);try{let Mt=A.texture,Ut=Mt.format,zt=Mt.type;if(!te.textureFormatReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!te.textureTypeReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-W&&G>=0&&G<=A.height-O&&k.readPixels(F,G,W,O,Vt.convert(Ut),Vt.convert(zt),it)}finally{let Mt=I!==null?Et.get(I).__webglFramebuffer:null;Ct.bindFramebuffer(k.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(A,F,G,W,O,it,ut){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Et.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ut!==void 0&&(yt=yt[ut]),yt){let Mt=A.texture,Ut=Mt.format,zt=Mt.type;if(!te.textureFormatReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!te.textureTypeReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=A.width-W&&G>=0&&G<=A.height-O){Ct.bindFramebuffer(k.FRAMEBUFFER,yt);let bt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,bt),k.bufferData(k.PIXEL_PACK_BUFFER,it.byteLength,k.STREAM_READ),k.readPixels(F,G,W,O,Vt.convert(Ut),Vt.convert(zt),0);let ce=I!==null?Et.get(I).__webglFramebuffer:null;Ct.bindFramebuffer(k.FRAMEBUFFER,ce);let Me=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await qd(k,Me,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,bt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,it),k.deleteBuffer(bt),k.deleteSync(Me),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(A,F=null,G=0){A.isTexture!==!0&&(Tr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,A=arguments[1]);let W=Math.pow(2,-G),O=Math.floor(A.image.width*W),it=Math.floor(A.image.height*W),ut=F!==null?F.x:0,yt=F!==null?F.y:0;P.setTexture2D(A,0),k.copyTexSubImage2D(k.TEXTURE_2D,G,0,0,ut,yt,O,it),Ct.unbindTexture()},this.copyTextureToTexture=function(A,F,G=null,W=null,O=0){A.isTexture!==!0&&(Tr("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,A=arguments[1],F=arguments[2],O=arguments[3]||0,G=null);let it,ut,yt,Mt,Ut,zt,bt,ce,Me,Ae=A.isCompressedTexture?A.mipmaps[O]:A.image;G!==null?(it=G.max.x-G.min.x,ut=G.max.y-G.min.y,yt=G.isBox3?G.max.z-G.min.z:1,Mt=G.min.x,Ut=G.min.y,zt=G.isBox3?G.min.z:0):(it=Ae.width,ut=Ae.height,yt=Ae.depth||1,Mt=0,Ut=0,zt=0),W!==null?(bt=W.x,ce=W.y,Me=W.z):(bt=0,ce=0,Me=0);let Mn=Vt.convert(F.format),le=Vt.convert(F.type),wt;F.isData3DTexture?(P.setTexture3D(F,0),wt=k.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(P.setTexture2DArray(F,0),wt=k.TEXTURE_2D_ARRAY):(P.setTexture2D(F,0),wt=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let mi=k.getParameter(k.UNPACK_ROW_LENGTH),he=k.getParameter(k.UNPACK_IMAGE_HEIGHT),Jn=k.getParameter(k.UNPACK_SKIP_PIXELS),ws=k.getParameter(k.UNPACK_SKIP_ROWS),Cn=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,Ae.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ae.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Mt),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ut),k.pixelStorei(k.UNPACK_SKIP_IMAGES,zt);let gr=A.isDataArrayTexture||A.isData3DTexture,Te=F.isDataArrayTexture||F.isData3DTexture;if(A.isRenderTargetTexture||A.isDepthTexture){let oi=Et.get(A),xr=Et.get(F),kn=Et.get(oi.__renderTarget),Oi=Et.get(xr.__renderTarget);Ct.bindFramebuffer(k.READ_FRAMEBUFFER,kn.__webglFramebuffer),Ct.bindFramebuffer(k.DRAW_FRAMEBUFFER,Oi.__webglFramebuffer);for(let ki=0;ki<yt;ki++)gr&&k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Et.get(A).__webglTexture,O,zt+ki),A.isDepthTexture?(Te&&k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Et.get(F).__webglTexture,O,Me+ki),k.blitFramebuffer(Mt,Ut,it,ut,bt,ce,it,ut,k.DEPTH_BUFFER_BIT,k.NEAREST)):Te?k.copyTexSubImage3D(wt,O,bt,ce,Me+ki,Mt,Ut,it,ut):k.copyTexSubImage2D(wt,O,bt,ce,Me+ki,Mt,Ut,it,ut);Ct.bindFramebuffer(k.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Te?A.isDataTexture||A.isData3DTexture?k.texSubImage3D(wt,O,bt,ce,Me,it,ut,yt,Mn,le,Ae.data):F.isCompressedArrayTexture?k.compressedTexSubImage3D(wt,O,bt,ce,Me,it,ut,yt,Mn,Ae.data):k.texSubImage3D(wt,O,bt,ce,Me,it,ut,yt,Mn,le,Ae):A.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,O,bt,ce,it,ut,Mn,le,Ae.data):A.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,O,bt,ce,Ae.width,Ae.height,Mn,Ae.data):k.texSubImage2D(k.TEXTURE_2D,O,bt,ce,it,ut,Mn,le,Ae);k.pixelStorei(k.UNPACK_ROW_LENGTH,mi),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,he),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Jn),k.pixelStorei(k.UNPACK_SKIP_ROWS,ws),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Cn),O===0&&F.generateMipmaps&&k.generateMipmap(wt),Ct.unbindTexture()},this.copyTextureToTexture3D=function(A,F,G=null,W=null,O=0){return A.isTexture!==!0&&(Tr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,A=arguments[2],F=arguments[3],O=arguments[4]||0),Tr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,F,G,W,O)},this.initRenderTarget=function(A){Et.get(A).__webglFramebuffer===void 0&&P.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?P.setTextureCube(A,0):A.isData3DTexture?P.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?P.setTexture2DArray(A,0):P.setTexture2D(A,0),Ct.unbindTexture()},this.resetState=function(){T=0,C=0,I=null,Ct.reset(),ye.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var Ko=class extends Qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gn,this.environmentIntensity=1,this.environmentRotation=new Gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var ms=class extends Ln{constructor(t=null,e=1,n=1,s,r,o,a,c,l=un,u=un,h,f){super(null,o,a,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Js=class extends Kt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},zs=new ue,qu=new ue,wo=[],Yu=new Ci,Hx=new ue,Sr=new ge,wr=new Ri,Ks=class extends ge{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Js(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Hx)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ci),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,zs),Yu.copy(t.boundingBox).applyMatrix4(zs),this.boundingBox.union(Yu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ri),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,zs),wr.copy(t.boundingSphere).applyMatrix4(zs),this.boundingSphere.union(wr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Sr.geometry=this.geometry,Sr.material=this.material,Sr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),wr.copy(this.boundingSphere),wr.applyMatrix4(n),t.ray.intersectsSphere(wr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,zs),qu.multiplyMatrices(n,zs),Sr.matrixWorld=qu,Sr.raycast(t,wo);for(let o=0,a=wo.length;o<a;o++){let c=wo[o];c.instanceId=r,c.object=this,e.push(c)}wo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Js(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ms(new Float32Array(s*this.count),s,this.count,Dl,Hn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var hl=class extends Pi{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new At(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},jo=new L,Qo=new L,Zu=new ue,Ar=new Lr,Ao=new Ri,ac=new L,$u=new L,ta=class extends Qe{constructor(t=new Yt,e=new hl){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)jo.fromBufferAttribute(e,s-1),Qo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=jo.distanceTo(Qo);t.setAttribute("lineDistance",new Ee(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(s),Ao.radius+=r,t.ray.intersectsSphere(Ao)===!1)return;Zu.copy(s).invert(),Ar.copy(t.ray).applyMatrix4(Zu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){let d=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let x=d,g=m-1;x<g;x+=l){let p=u.getX(x),v=u.getX(x+1),y=To(this,t,Ar,c,p,v);y&&e.push(y)}if(this.isLineLoop){let x=u.getX(m-1),g=u.getX(d),p=To(this,t,Ar,c,x,g);p&&e.push(p)}}else{let d=Math.max(0,o.start),m=Math.min(f.count,o.start+o.count);for(let x=d,g=m-1;x<g;x+=l){let p=To(this,t,Ar,c,x,x+1);p&&e.push(p)}if(this.isLineLoop){let x=To(this,t,Ar,c,m-1,d);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function To(i,t,e,n,s,r){let o=i.geometry.attributes.position;if(jo.fromBufferAttribute(o,s),Qo.fromBufferAttribute(o,r),e.distanceSqToSegment(jo,Qo,ac,$u)>n)return;ac.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ac);if(!(c<t.near||c>t.far))return{distance:c,point:$u.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var ul=class extends Pi{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new At(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ju=new ue,fl=new Lr,Eo=new Ri,Co=new L,gs=class extends Qe{constructor(t=new Yt,e=new ul){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Eo.copy(n.boundingSphere),Eo.applyMatrix4(s),Eo.radius+=r,t.ray.intersectsSphere(Eo)===!1)return;Ju.copy(s).invert(),fl.copy(t.ray).applyMatrix4(Ju);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,h=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let m=f,x=d;m<x;m++){let g=l.getX(m);Co.fromBufferAttribute(h,g),Ku(Co,g,c,s,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(h.count,o.start+o.count);for(let m=f,x=d;m<x;m++)Co.fromBufferAttribute(h,m),Ku(Co,m,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Ku(i,t,e,n,s,r,o){let a=fl.distanceSqToPoint(i);if(a<e){let c=new L;fl.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ki=class i extends Yt{constructor(t=[new Nt(0,-.5),new Nt(.5,0),new Nt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=cn(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],u=1/e,h=new L,f=new Nt,d=new L,m=new L,x=new L,g=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:g=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-g,d.z=p*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(x.x,x.y,x.z);break;default:g=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-g,d.z=p*0,m.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(m)}for(let v=0;v<=e;v++){let y=n+v*u*s,_=Math.sin(y),R=Math.cos(y);for(let T=0;T<=t.length-1;T++){h.x=t[T].x*_,h.y=t[T].y,h.z=t[T].x*R,o.push(h.x,h.y,h.z),f.x=v/e,f.y=T/(t.length-1),a.push(f.x,f.y);let C=c[3*T+0]*_,I=c[3*T+1],b=c[3*T+0]*R;l.push(C,I,b)}}for(let v=0;v<e;v++)for(let y=0;y<t.length-1;y++){let _=y+v*t.length,R=_,T=_+t.length,C=_+t.length+1,I=_+1;r.push(R,T,I),r.push(C,I,T)}this.setIndex(r),this.setAttribute("position",new Ee(o,3)),this.setAttribute("uv",new Ee(a,2)),this.setAttribute("normal",new Ee(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var js=class i extends Yt{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new L,u=new Nt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,f=3;h<=e;h++,f+=3){let d=n+h/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[f]/t+1)/2,u.y=(o[f+1]/t+1)/2,c.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Ee(o,3)),this.setAttribute("normal",new Ee(a,3)),this.setAttribute("uv",new Ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ti=class i extends Yt{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],f=[],d=[],m=0,x=[],g=n/2,p=0;v(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new Ee(h,3)),this.setAttribute("normal",new Ee(f,3)),this.setAttribute("uv",new Ee(d,2));function v(){let _=new L,R=new L,T=0,C=(e-t)/n;for(let I=0;I<=r;I++){let b=[],M=I/r,E=M*(e-t)+t;for(let N=0;N<=s;N++){let U=N/s,z=U*c+a,X=Math.sin(z),B=Math.cos(z);R.x=E*X,R.y=-M*n+g,R.z=E*B,h.push(R.x,R.y,R.z),_.set(X,C,B).normalize(),f.push(_.x,_.y,_.z),d.push(U,1-M),b.push(m++)}x.push(b)}for(let I=0;I<s;I++)for(let b=0;b<r;b++){let M=x[b][I],E=x[b+1][I],N=x[b+1][I+1],U=x[b][I+1];(t>0||b!==0)&&(u.push(M,E,U),T+=3),(e>0||b!==r-1)&&(u.push(E,N,U),T+=3)}l.addGroup(p,T,0),p+=T}function y(_){let R=m,T=new Nt,C=new L,I=0,b=_===!0?t:e,M=_===!0?1:-1;for(let N=1;N<=s;N++)h.push(0,g*M,0),f.push(0,M,0),d.push(.5,.5),m++;let E=m;for(let N=0;N<=s;N++){let z=N/s*c+a,X=Math.cos(z),B=Math.sin(z);C.x=b*B,C.y=g*M,C.z=b*X,h.push(C.x,C.y,C.z),f.push(0,M,0),T.x=X*.5+.5,T.y=B*.5*M+.5,d.push(T.x,T.y),m++}for(let N=0;N<s;N++){let U=R+N,z=E+N;_===!0?u.push(z,z+1,U):u.push(z+1,z,U),I+=3}l.addGroup(p,I,_===!0?1:2),p+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Nr=class i extends ti{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Dn=class i extends Yt{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new L,f=new L,d=[],m=[],x=[],g=[];for(let p=0;p<=n;p++){let v=[],y=p/n,_=0;p===0&&o===0?_=.5/e:p===n&&c===Math.PI&&(_=-.5/e);for(let R=0;R<=e;R++){let T=R/e;h.x=-t*Math.cos(s+T*r)*Math.sin(o+y*a),h.y=t*Math.cos(o+y*a),h.z=t*Math.sin(s+T*r)*Math.sin(o+y*a),m.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),g.push(T+_,1-y),v.push(l++)}u.push(v)}for(let p=0;p<n;p++)for(let v=0;v<e;v++){let y=u[p][v+1],_=u[p][v],R=u[p+1][v],T=u[p+1][v+1];(p!==0||o>0)&&d.push(y,_,T),(p!==n-1||c<Math.PI)&&d.push(_,R,T)}this.setIndex(d),this.setAttribute("position",new Ee(m,3)),this.setAttribute("normal",new Ee(x,3)),this.setAttribute("uv",new Ee(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var xs=class i extends Yt{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],u=new L,h=new L,f=new L;for(let d=0;d<=n;d++)for(let m=0;m<=s;m++){let x=m/s*r,g=d/n*Math.PI*2;h.x=(t+e*Math.cos(g))*Math.cos(x),h.y=(t+e*Math.cos(g))*Math.sin(x),h.z=e*Math.sin(g),a.push(h.x,h.y,h.z),u.x=t*Math.cos(x),u.y=t*Math.sin(x),f.subVectors(h,u).normalize(),c.push(f.x,f.y,f.z),l.push(m/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=s;m++){let x=(s+1)*d+m-1,g=(s+1)*(d-1)+m-1,p=(s+1)*(d-1)+m,v=(s+1)*d+m;o.push(x,g,v),o.push(g,p,v)}this.setIndex(o),this.setAttribute("position",new Ee(a,3)),this.setAttribute("normal",new Ee(c,3)),this.setAttribute("uv",new Ee(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var ea=class extends Pi{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new At(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new At(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ff,this.normalScale=new Nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.combine=Cl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Ro(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Gx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Qs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},dl=class extends Qs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Jh,endingEnd:Jh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Kh:r=t,a=2*e-n;break;case jh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Kh:o=t,c=2*n-e;break;case jh:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-e)/(s-e),x=m*m,g=x*m,p=-f*g+2*f*x-f*m,v=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*m+1,y=(-1-d)*g+(1.5+d)*x+.5*m,_=d*g-d*x;for(let R=0;R!==a;++R)r[R]=p*o[u+R]+v*o[l+R]+y*o[c+R]+_*o[h+R];return r}},pl=class extends Qs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(s-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[l+f]*h+o[c+f]*u;return r}},ml=class extends Qs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ei=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ro(e,this.TimeBufferType),this.values=Ro(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ro(t.times,Array),values:Ro(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ml(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new pl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new dl(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Fo:e=this.InterpolantFactoryMethodDiscrete;break;case qc:e=this.InterpolantFactoryMethodLinear;break;case La:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fo;case this.InterpolantFactoryMethodLinear:return qc;case this.InterpolantFactoryMethodSmooth:return La}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Gx(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===La,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(s)c=!0;else{let h=a*n,f=h-n,d=h+n;for(let m=0;m!==n;++m){let x=e[h+m];if(x!==e[f+m]||x!==e[d+m]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ei.prototype.TimeBufferType=Float32Array;ei.prototype.ValueBufferType=Float32Array;ei.prototype.DefaultInterpolation=qc;var _s=class extends ei{constructor(t,e,n){super(t,e,n)}};_s.prototype.ValueTypeName="bool";_s.prototype.ValueBufferType=Array;_s.prototype.DefaultInterpolation=Fo;_s.prototype.InterpolantFactoryMethodLinear=void 0;_s.prototype.InterpolantFactoryMethodSmooth=void 0;var gl=class extends ei{};gl.prototype.ValueTypeName="color";var xl=class extends ei{};xl.prototype.ValueTypeName="number";var _l=class extends Qs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let u=l+a;l!==u;l+=4)fn.slerpFlat(r,0,o,l-a,o,l,c);return r}},na=class extends ei{InterpolantFactoryMethodLinear(t){return new _l(this.times,this.values,this.getValueSize(),t)}};na.prototype.ValueTypeName="quaternion";na.prototype.InterpolantFactoryMethodSmooth=void 0;var vs=class extends ei{constructor(t,e,n){super(t,e,n)}};vs.prototype.ValueTypeName="string";vs.prototype.ValueBufferType=Array;vs.prototype.DefaultInterpolation=Fo;vs.prototype.InterpolantFactoryMethodLinear=void 0;vs.prototype.InterpolantFactoryMethodSmooth=void 0;var vl=class extends ei{};vl.prototype.ValueTypeName="vector";var yl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],m=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return m}return null}}},Wx=new yl,Ml=class{constructor(t){this.manager=t!==void 0?t:Wx,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Ml.DEFAULT_MATERIAL_NAME="__DEFAULT";var ia=class extends Qe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new At(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},sa=class extends ia{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new At(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},cc=new ue,ju=new L,Qu=new L,bl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Nt(512,512),this.map=null,this.mapPass=null,this.matrix=new ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ur,this._frameExtents=new Nt(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;ju.setFromMatrixPosition(t.matrixWorld),e.position.copy(ju),Qu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Qu),e.updateMatrixWorld(),cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(cc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Sl=class extends bl{constructor(){super(new Yo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ra=class extends ia{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Qe.DEFAULT_UP),this.updateMatrix(),this.target=new Qe,this.shadow=new Sl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Fr=class extends Yt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var kl="\\[\\]\\.:\\/",Xx=new RegExp("["+kl+"]","g"),zl="[^"+kl+"]",qx="[^"+kl.replace("\\.","")+"]",Yx=/((?:WC+[\/:])*)/.source.replace("WC",zl),Zx=/(WCOD+)?/.source.replace("WCOD",qx),$x=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",zl),Jx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",zl),Kx=new RegExp("^"+Yx+Zx+$x+Jx+"$"),jx=["material","materials","bones","map"],wl=class{constructor(t,e,n){let s=n||Pe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Pe=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Xx,"")}static parseTrackName(t){let e=Kx.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);jx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pe.Composite=wl;Pe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pe.prototype.GetterByBindingType=[Pe.prototype._getValue_direct,Pe.prototype._getValue_array,Pe.prototype._getValue_arrayElement,Pe.prototype._getValue_toArray];Pe.prototype.SetterByBindingTypeAndVersioning=[[Pe.prototype._setValue_direct,Pe.prototype._setValue_direct_setNeedsUpdate,Pe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_array,Pe.prototype._setValue_array_setNeedsUpdate,Pe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_arrayElement,Pe.prototype._setValue_arrayElement_setNeedsUpdate,Pe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_fromArray,Pe.prototype._setValue_fromArray_setNeedsUpdate,Pe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var k_=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");function Qx(){let t=new Uint8Array(65536),e=[],n=7,s=()=>(n=n*16807%2147483647)/2147483647;for(let o=0;o<4;o++){let a=[];for(let c=0;c<4;c++){let l=4<<c,u=new Float32Array(l*l);for(let h=0;h<u.length;h++)u[h]=s();a.push([l,u])}e.push(a)}for(let o=0;o<128;o++)for(let a=0;a<128;a++)for(let c=0;c<4;c++){let l=0,u=0,h=1;for(let[f,d]of e[c]){let m=a/128*f,x=o/128*f,g=m|0,p=x|0,v=m-g,y=x-p;v=v*v*(3-2*v),y=y*y*(3-2*y);let _=(R,T)=>d[R%f+T%f*f];l+=h*((_(g,p)*(1-v)+_(g+1,p)*v)*(1-y)+(_(g,p+1)*(1-v)+_(g+1,p+1)*v)*y),u+=h,h*=.55}t[(o*128+a)*4+c]=l/u*255}let r=new ms(t,128,128,hn);return r.wrapS=r.wrapT=Pr,r.magFilter=Vn,r.minFilter=Si,r.generateMipmaps=!0,r.needsUpdate=!0,r}var Le=i=>({value:i}),Wt={uT:Le(0),uBeat:Le(0),uPulse:Le(0),uSway:Le(1),uNoise:Le(null),uFog:Le(new At),uFogSun:Le(new At),uFogD:Le(.02),uMist:Le(0),uMistC:Le(new At),uSun:Le(new L(0,1,0)),uSunC:Le(new At),uRimC:Le(new At),uDap:Le(.5),uStage:Le(new be(0,3,0,0)),uStageC:Le(new At(1,.62,.3)),uBloom:Le(0),uDay:Le(0),uSkyT:Le(new At),uSkyH:Le(new At),uSkyS:Le(new At),uStar:Le(0),uMoon:Le(0)};function Sf(){Wt.uNoise.value=Qx()}var la=`
uniform float uT,uBeat,uPulse,uSway,uFogD,uMist,uDap,uBloom,uDay,uStar,uMoon; uniform sampler2D uNoise; uniform vec3 uFog,uFogSun,uMistC,uSun,uSunC,uRimC,uStageC,uSkyT,uSkyH,uSkyS; uniform vec4 uStage;
vec3 air(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float e=max(d-9.,0.); float f=1.-exp(-pow(e*uFogD,1.25)); vec3 dir=v/d; float s=pow(max(dot(dir,uSun),0.),5.); 
 float m=uMist*exp(-max(wp.y,0.)*.55)*(1.-exp(-max(d-7.,0.)*.06))*(.55+.9*texture2D(uNoise,wp.xz*.018+vec2(uT*.006,uT*.004)).r); vec3 fc=mix(uFog,uFogSun,s); c=mix(c,fc,f); return mix(c,uMistC,clamp(m,0.,.92)); }
float dapple(vec3 wp){ vec2 p=wp.xz-uSun.xz/max(uSun.y,.25)*wp.y; float n=texture2D(uNoise,p*.034+vec2(uT*.004,0.)).r*.6+texture2D(uNoise,p*.09-vec2(uT*.007,uT*.005)).g*.4; return mix(1.,smoothstep(.40,.58,n),uDap); }
`,t_=`
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
#ifdef SWAY
{ float hh=SWAYH; float ph=wp.x*.35+wp.z*.27; float g=texture2D(uNoise,wp.xz*.02+vec2(uT*.03,uT*.017)).b-.5; float b=sin(uBeat*3.14159+ph*.2); wp.xz+=(vec2(b,.35*b)*.055*uPulse+vec2(g,g*.7)*.5*uSway+vec2(sin(uT*2.1+ph*3.),cos(uT*1.7+ph*2.))*.02*uSway)*hh; }
#endif
vWP=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`,e_=0;function fe(i={}){let t=new ea({vertexColors:i.vc!==!1,side:i.double?In:ci,transparent:!!i.transparent});i.color&&t.color.set(i.color),t.fog=!1,t.onBeforeCompile=n=>{Object.assign(n.uniforms,Wt,i.uniforms||{}),n.vertexShader=(i.sway?`#define SWAY
#define SWAYH ${i.sway}
`:"")+la.replace(/vec3 air[\s\S]*/,"")+"varying vec3 vWP; varying vec3 vWN;"+(i.vpars||"")+`
`+n.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
`+(i.vnorm||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
`+(i.vert||"")).replace("#include <project_vertex>",t_+(i.vend||"")+`
vec3 wn_=objectNormal;
#ifdef USE_INSTANCING
wn_=mat3(instanceMatrix)*wn_;
#endif
vWN=normalize(mat3(modelMatrix)*wn_);`).replace("#include <worldpos_vertex>",`#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)
vec4 worldPosition=wp;
#endif`),n.fragmentShader=(i.leaf?`#undef DOUBLE_SIDED
`:"")+la+"varying vec3 vWP; varying vec3 vWN;"+(i.fpars||"")+`
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+(i.frag||"")).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 float dp=dapple(vWP); reflectedLight.directDiffuse*=dp; vec3 V_=normalize(cameraPosition-vWP), N_=normalize(vWN)${i.double&&!i.leaf?"*(gl_FrontFacing?1.:-1.)":""}; float ndl=dot(N_,uSun);
 ${i.leaf?"reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*(pow(max(dot(-V_,uSun),0.),3.)*.9+max(-ndl,0.)*.28)*vec3(1.05,1.1,.45);":"reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*smoothstep(-.55,.25,ndl)*(1.-max(ndl,0.))*.12;"}
 { vec3 sl=uStage.xyz-vWP; float sd=length(sl); reflectedLight.directDiffuse+=diffuseColor.rgb*uStageC*uStage.w*(max(dot(N_,sl/sd)*.7+.3,0.))/(1.+sd*sd*.026); }`).replace("#include <opaque_fragment>",`${i.fuzz?`{ float fr=pow(1.-max(dot(N_,V_),0.),2.6); float fz=texture2D(uNoise,vWP.xy*1.9+vWP.zx*1.3).r; outgoingLight+=(uRimC*(.35+.65*smoothstep(-.3,.6,ndl))+diffuseColor.rgb*.35)*fr*${(+i.fuzz).toFixed(2)}*(.7+.6*fz); }`:""}${i.post||""}
 outgoingLight=air(outgoingLight,vWP);
#include <opaque_fragment>`)};let e="k"+(i.key||e_++);return t.customProgramCacheKey=()=>e,t}function dn(i){return new Wn({uniforms:{...Wt,...i.uniforms||{}},vertexShader:la.replace(/vec3 air[\s\S]*/,"")+i.v,fragmentShader:la+i.f,transparent:!!i.transparent,depthWrite:i.depthWrite??!i.transparent,depthTest:i.depthTest??!0,side:i.side??0,...i.pre?{blending:Tl,blendSrc:El,blendDst:Rr}:{blending:i.add?No:Yi}})}var Ft=i=>{let t=new At(i);return[t.r,t.g,t.b]},n_=(i,t,e)=>[i,t,e],Q=(i,t,e,n=.08,s={})=>({t:0,c:i,r:t,col:Ft(e),k:n,...s}),ae=(i,t,e,n,s,r=.08,o={})=>({t:1,a:i,b:t,r1:e,r2:n,col:Ft(s),k:r,...o});function i_(i,t,e,n){if(i.t===0){let p=t-i.c[0],v=e-i.c[1],y=n-i.c[2];if(i.rx){let X=Math.cos(i.rx),B=Math.sin(i.rx),Z=v*X+y*B;y=y*X-v*B,v=Z}if(i.rz){let X=Math.cos(i.rz),B=Math.sin(i.rz),Z=p*X+v*B;v=v*X-p*B,p=Z}if(i.ry){let X=Math.cos(i.ry),B=Math.sin(i.ry),Z=p*X-y*B;y=y*X+p*B,p=Z}let[_,R,T]=i.r,C=p/_,I=v/R,b=y/T,M=Math.sqrt(C*C+I*I+b*b),E=C/_,N=I/R,U=b/T,z=Math.sqrt(E*E+N*N+U*U);return z<1e-9?-Math.min(_,R,T):M*(M-1)/z}let[s,r,o]=i.a,a=i.b[0]-s,c=i.b[1]-r,l=i.b[2]-o,u=t-s,h=e-r,f=n-o,d=(u*a+h*c+f*l)/(a*a+c*c+l*l);d=d<0?0:d>1?1:d;let m=u-a*d,x=h-c*d,g=f-l*d;return Math.sqrt(m*m+x*x+g*g)-(i.r1+(i.r2-i.r1)*d)}function Ii(i,t,e,n,s){let r=1e9,o=0,a=0,c=0;for(let l=0;l<i.length;l++){let u=i[l],h=i_(u,t,e,n);if(u.cut){let d=Math.max(0,Math.min(1,.5-.5*(r+h)/u.k));r=r+(-h-r)*d+u.k*d*(1-d),s&&d>.5&&(o=u.col[0],a=u.col[1],c=u.col[2]);continue}if(l===0){r=h,s&&(o=u.col[0],a=u.col[1],c=u.col[2]);continue}let f=Math.max(0,Math.min(1,.5+.5*(r-h)/u.k));if(r=r+(h-r)*f-u.k*f*(1-f),s){let d=u.ck?Math.max(0,Math.min(1,.5+(f-.5)*u.ck)):f;o+=(u.col[0]-o)*d,a+=(u.col[1]-a)*d,c+=(u.col[2]-c)*d}}return s&&(s[0]=o,s[1]=a,s[2]=c),r}function nr(i,t,e){let n=Math.hypot(...e),s=e.map(o=>o/n),r=0;for(let o=0;o<60;o++){let a=-Ii(i,t[0]+s[0]*r,t[1]+s[1]*r,t[2]+s[2]*r);if(a<5e-4&&o>2)break;r+=Math.max(a*.8,.001)}return n_(t[0]+s[0]*r,t[1]+s[1]*r,t[2]+s[2]*r)}function Sn(i,t=.06,e=null){let n=[1e9,1e9,1e9],s=[-1e9,-1e9,-1e9];for(let b of i){if(b.cut)continue;let M=b.t===0?Math.max(...b.r):0;for(let E=0;E<3;E++)if(b.t===0){let N=b.rx||b.rz||b.ry?M:b.r[E];n[E]=Math.min(n[E],b.c[E]-N),s[E]=Math.max(s[E],b.c[E]+N)}else n[E]=Math.min(n[E],b.a[E]-b.r1,b.b[E]-b.r2),s[E]=Math.max(s[E],b.a[E]+b.r1,b.b[E]+b.r2)}let r=t*1.6+.02,o=[0,1,2].map(b=>Math.ceil((s[b]-n[b]+r*2)/t)+1),[a,c,l]=o,u=n.map(b=>b-r),h=new Float32Array(a*c*l),f=0;for(let b=0;b<l;b++)for(let M=0;M<c;M++)for(let E=0;E<a;E++)h[f++]=Ii(i,u[0]+E*t,u[1]+M*t,u[2]+b*t);let d=new Int32Array(a*c*l).fill(-1),m=[],x=[],g=[1,a,a*c],p=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];for(let b=0;b<l-1;b++)for(let M=0;M<c-1;M++)for(let E=0;E<a-1;E++){let N=E+M*a+b*g[2],U=0,z=[];for(let j=0;j<8;j++){let st=h[N+(j&1)+(j>>1&1)*a+(j>>2)*g[2]];z.push(st),st<0&&(U|=1<<j)}if(U===0||U===255)continue;let X=0,B=0,Z=0,V=0;for(let[j,st]of p){if((U>>j&1)===(U>>st&1))continue;let xt=z[j]/(z[j]-z[st]);X+=(j&1)+((st&1)-(j&1))*xt,B+=(j>>1&1)+((st>>1&1)-(j>>1&1))*xt,Z+=(j>>2)+((st>>2)-(j>>2))*xt,V++}d[N]=m.length/3,m.push(u[0]+(E+X/V)*t,u[1]+(M+B/V)*t,u[2]+(b+Z/V)*t)}for(let b=1;b<l-1;b++)for(let M=1;M<c-1;M++)for(let E=1;E<a-1;E++){let N=E+M*a+b*g[2],U=h[N]<0;for(let z=0;z<3;z++){if(U===h[N+g[z]]<0)continue;let X=g[(z+1)%3],B=g[(z+2)%3],Z=d[N],V=d[N-X],j=d[N-X-B],st=d[N-B];Z<0||V<0||j<0||st<0||(U?x.push(Z,V,j,Z,j,st):x.push(Z,j,V,Z,st,j))}}let v=m.length/3,y=new Float32Array(v*3),_=new Float32Array(v*3),R=t*.3,T=[0,0,0],C=(b,M,E)=>{let N=Ii(i,b+R,M-R,E-R),U=Ii(i,b-R,M-R,E+R),z=Ii(i,b-R,M+R,E-R),X=Ii(i,b+R,M+R,E+R),B=N-U-z+X,Z=-N-U+z+X,V=-N+U-z+X,j=Math.hypot(B,Z,V)||1;return[B/j,Z/j,V/j]};for(let b=0;b<v;b++){let M=m[b*3],E=m[b*3+1],N=m[b*3+2],U=C(M,E,N),z=Ii(i,M,E,N);M-=U[0]*z,E-=U[1]*z,N-=U[2]*z,z=Ii(i,M,E,N,T),U=C(M,E,N),M-=U[0]*z,E-=U[1]*z,N-=U[2]*z,m[b*3]=M,m[b*3+1]=E,m[b*3+2]=N,y.set(U,b*3),e&&e(M,E,N,T,U);let X=t*2.4,B=Math.max(0,Math.min(1,Ii(i,M+U[0]*X,E+U[1]*X,N+U[2]*X)/X))*.55+.45;_[b*3]=T[0]*B,_[b*3+1]=T[1]*B*(.97+.03*B),_[b*3+2]=T[2]*(B*.9+.1)}let I=new Yt;return I.setAttribute("position",new Kt(new Float32Array(m),3)),I.setAttribute("normal",new Kt(y,3)),I.setAttribute("color",new Kt(_,3)),I.setIndex(v<65536?new Kt(new Uint16Array(x),1):new Kt(new Uint32Array(x),1)),I}var Ge=(i,t,e)=>{let n=typeof t=="string"?Ft(t):t;e=e<0?0:e>1?1:e,i[0]+=(n[0]-i[0])*e,i[1]+=(n[1]-i[1])*e,i[2]+=(n[2]-i[2])*e},ne=(i,t,e)=>{let n=Math.max(0,Math.min(1,(e-i)/(t-i)));return n*n*(3-2*n)};var uh={};od(uh,{SR:()=>ua,acorn:()=>Wl,acornCall:()=>Xl,bell:()=>Jl,bellCall:()=>Kl,bird:()=>Zl,birdCall:()=>$l,choir:()=>nh,clap:()=>rh,drop:()=>ql,dropCall:()=>Yl,drum:()=>Ql,forestIR:()=>ch,frog:()=>Hl,frogCall:()=>Gl,hum:()=>ih,leaf:()=>fa,mtof:()=>s_,normalize:()=>Se,owl:()=>Br,owlCall:()=>jl,rng:()=>jt,shimmer:()=>oh,snore:()=>th,step:()=>sh,stream:()=>hh,swell:()=>ah,wind:()=>lh,wood:()=>Bl,woodRoll:()=>Vl,yawn:()=>eh});var ua=44100,ze=Math.PI*2,s_=i=>440*Math.pow(2,(i-69)/12);function jt(i){let t=i>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Re=i=>new Float32Array(Math.ceil(i*44100));function ni(i,t,e,n=1){let s=t*44100|0;for(let[r,o,a,c=0]of e){if(r>44100*.45)continue;let l=Math.pow(.001,1/(a*44100)),u=ze*r/44100,h=2*l*Math.cos(u),f=l*l,d=o*n*Math.sin(c-u)/l,m=o*n*Math.sin(c-2*u)/f,x=Math.min(i.length,s+(a*1.15*44100|0));for(let g=s;g<x;g++){let p=h*d-f*m;i[g]+=p,m=d,d=p}}return i}function Ce(i,t,e,n,s,r,o,a=1,c=1){let l=t*44100|0,u=Math.min(i.length-l,e*44100|0),h=0,f=0,d=0,m=1/r,x=0,g=0,p=0;for(let v=0;v<u;v++){let y=v/44100;(v&31)===0&&(d=Math.tan(Math.PI*Math.min(.45,s(y)/44100)),x=1/(1+d*(d+m)),g=d*x,p=d*g);let _=o()*2-1,R=_-h,T=x*f+g*R,C=h+g*f+p*R;f=2*T-f,h=2*C-h,i[l+v]+=(a===1?T*m:a===0?C:_-m*T-C)*n(y)*c}return i}function Xn(i,t,e,n,s,r,o=1){let a=t*44100|0,c=Math.min(i.length-a,e*44100|0),l=0;for(let u=0;u<c;u++){let h=u/44100;l+=n(h)/44100,l-=l|0;let f=0,d=l*ze;for(let m=0;m<r.length;m++)f+=r[m]*Math.sin(d*(m+1));i[a+u]+=f*s(h)*o}return i}var Li=(i,t,e,n,s)=>r=>(r<i?.5-.5*Math.cos(Math.PI*r/i):r<i+t?1-(1-e)*(r-i)/t:e)*(r>s-n?Math.max(0,.5+.5*Math.cos(Math.PI*(r-s+n)/n)):1),ha=(i,t,e)=>i+(t-i)*e,li=i=>i<=0?0:i>=1?1:i*i*(3-2*i),zr=i=>t=>{let e=1;for(;e<i.length-1&&t>i[e][0];)e++;let[n,s]=i[e-1],[r,o]=i[e];return s*Math.pow(o/s,li((t-n)/(r-n)))};function Se(i,t=.9){let e=0;for(let s=0;s<i.length;s++){let r=Math.abs(i[s]);r>e&&(e=r)}if(e>0){let s=t/e;for(let r=0;r<i.length;r++)i[r]*=s}let n=Math.min(i.length,220);for(let s=0;s<n;s++)i[i.length-1-s]*=s/n;return i}function Bl(i,t=1){let e=jt(t),n=Re(.34);return ni(n,0,[[i,1,.16],[i*1.52,.55,.085],[i*2.71,.4,.05],[i*3.97,.22,.03],[i*.5,.3,.11]]),Ce(n,0,.012,s=>Math.exp(-s*420),()=>3200,.8,e,1,1.6),Se(n)}function Vl(i){let t=jt(5),e=Re(1.05),n=0;for(let s=0;s<17;s++){let r=Math.min(1,.45+s*.12)*Math.pow(.9,Math.max(0,s-6));ni(e,n,[[i*(1+t()*.012),1,.13],[i*1.52,.5,.07],[i*2.71,.35,.04]],r),Ce(e,n,.008,o=>Math.exp(-o*500),()=>3e3,.8,t,1,r*1.4),n+=.053-s*9e-4}return Se(e)}function fa(i,t=2){let e=jt(t*77+i),n=[.13,.24,.9][i],s=Re(n+.03),r=[26,70,230][i],o=[7600,5600,5200][i];Ce(s,0,n,i===2?a=>.35*Math.sin(Math.PI*a/n)**2*(1+.6*Math.sin(a*38)):a=>Math.min(1,a/.006)*Math.exp(-a*(i?17:42))*.55,a=>o*(1-.25*a/n),.9,e,1,1);for(let a=0;a<r;a++){let c=i===2?e()*n*.95:Math.pow(e(),1.8)*n*.8,l=(i===2?Math.sin(Math.PI*c/n):Math.exp(-c*11))*(.25+e()*.75);Ce(s,c,.004+e()*.006,u=>Math.exp(-u*700),()=>2800+e()*8e3,1.6,e,1,l*1.5)}return Se(s)}function wf(i,t,e,n,s,r,o){let a=t*44100|0,c=Math.min(i.length-a,e*44100|0),l=Math.min(28,5200/n|0),u=0,h=Li(.012,.05,.72,.09,e),f=[];for(let d=0;d<c;d++){let m=d/44100,x=m/e;if((d&63)===0){let T=Math.sin(Math.PI*Math.min(1,x*1.25+.08)),C=ha(330,820,T),I=ha(850,1750,T);f=[];for(let b=1;b<=l;b++){let M=b*n;f.push((1/(1+((M-C)/170)**2)+.5/(1+((M-I)/240)**2)+(b===1?.85:b===2?.3:.03))/Math.pow(b,.25))}}u+=n*(1+.13*Math.exp(-m*30)*-1+.02*Math.sin(ze*5*m))/44100,u-=u|0;let g=u*ze,p=2*Math.cos(g),v=0,y=Math.sin(g),_=0;for(let T=0;T<l;T++){_+=f[T]*y;let C=p*y-v;v=y,y=C}let R=1-o*(.5+.5*Math.sin(ze*31*m));i[a+d]+=_*h(m)*R*s}}function Hl(i,t=0){let e=Re(t?.62:.3);return wf(e,0,t?.58:.27,i,1,jt(3),t?.12:.16),Se(e)}function Gl(i){let t=Re(1.15),e=jt(4);return[0,.15,.5,.65].forEach((n,s)=>wf(t,n,s&1?.26:.12,i*(s&1?1:1.19),s&1?1:.8,e,.45)),Se(t)}function Wl(i,t=6){let e=jt(t),n=Re(Math.min(1,.34+190/i)),s=Math.min(.95,.3+150/i);return ni(n,0,[[i,1,s],[i*3.98,.34,s*.3],[i*9.6,.16,.06],[i*1.005,.25,s*.8]]),Ce(n,0,.02,r=>Math.exp(-r*260),()=>1500,.9,e,1,.5),ni(n,0,[[240,.16,.05]]),Se(n)}function Xl(i){let t=Re(1.5),e=0,n=1,s=.27;for(let r=0;r<9;r++){let o=i[r%i.length];ni(t,e,[[o,n,.3],[o*3.98,.22*n,.08],[o*9.6,.1*n,.03]]),e+=s,s*=.74,n*=.84}return Se(t)}function ql(i,t=7){let e=jt(t),n=Re(.95);return Xn(n,0,.3,s=>i*(.985+.34*Math.pow(s/.3,2.6)),s=>Math.min(1,s/.002)*Math.exp(-s*19),[1,.06],1),ni(n,.003,[[i,.34,.85],[i*2,.12,.5],[i*3.01,.05,.3]]),Ce(n,0,.05,s=>Math.exp(-s*90),()=>5200,.7,e,1,.22),Xn(n,.11,.1,s=>i*2*(.98+1.6*s),s=>Math.min(1,s/.002)*Math.exp(-s*46),[1],.16),Se(n)}function Yl(i){let t=Re(1.5),e=jt(8);return[0,.17,.3,.62,.74].forEach((n,s)=>{let r=i[s%i.length];Xn(t,n,.22,o=>r*(.98+5*o*o),o=>Math.min(1,o/.002)*Math.exp(-o*24),[1,.05],1-s*.12),Ce(t,n,.05,o=>Math.exp(-o*80),()=>4800,.7,e,1,.2)}),Se(t)}function Zl(i,t=0){let e=jt(9+t),n=[1,.09,.03];if(!t){let a=Re(.24),c=Li(.012,.05,.75,.07,.2);return Xn(a,0,.2,zr([[0,i*.82],[.035,i*1.03],[.06,i],[.14,i],[.2,i*.93]]),c,n),Ce(a,0,.2,l=>c(l)*.1,()=>i*1.02,6,e),Se(a)}let s=.78,r=Re(s+.04),o=Li(.05,.1,.86,.16,s);return Xn(r,0,s,a=>i*(1-.1*Math.exp(-a*45))*(1+.009*li((a-.2)/.25)*Math.sin(ze*6.4*a)),o,n),Ce(r,0,s,a=>o(a)*.09,()=>i,7,e),Se(r)}function $l(i){let t=Re(2),e=[1,.07,.03],n=jt(10);return Xn(t,0,.95,s=>i*(.985+.015*li(s/.3)),s=>Math.pow(li(s/.7),1.5)*(s>.88?Math.max(0,1-(s-.88)/.07):1)*.8,e),Ce(t,0,.95,s=>li(s/.7)*.05,()=>i,6,n),Xn(t,1,.11,zr([[0,i*1.9],[.05,i*1.5],[.11,i*1.26]]),Li(.008,.02,.8,.03,.11),e),Xn(t,1.14,.12,zr([[0,i*1.68],[.06,i*2.52],[.12,i*2.25]]),Li(.008,.02,.9,.03,.12),e),Xn(t,1.28,.3,zr([[0,i*2.6],[.07,i*1.62],[.17,i*1.5],[.3,i*1.33]]),Li(.008,.06,.8,.14,.3),e),Se(t)}function Jl(i,t=11){let e=jt(t),n=Math.min(1.3,Math.sqrt(1400/i)),s=Re(1.7*n);ni(s,0,[[i,1,1.45*n],[i*1.0018,.45,1.6*n],[i*2.003,.34,.8*n],[i*3.01,.28,.5*n],[i*4.17,.22,.34*n],[i*5.43,.17,.24*n],[i*8.2,.08,.12*n],[i*.5,.1,.9*n]]),Ce(s,0,.006,r=>Math.exp(-r*700),()=>7e3,.8,e,1,.35);for(let r=0;r<60;r++)s[r]*=r/60;return Se(s)}function Kl(i){let t=Re(1.9);return i.forEach((e,n)=>ni(t,n*.075,[[e,.8,.9],[e*2.003,.24,.5],[e*3.01,.16,.3],[e*4.17,.1,.2]])),Se(t)}function Br(i,t=.5){let e=Re(t+.05),n=jt(12),s=Li(.055,.12,.84,Math.min(.26,t*.45),t);return Xn(e,0,t,r=>i*(1-.055*Math.exp(-r*26))*(1+.006*li((r-.25)/.3)*Math.sin(ze*5*r)),s,[1,.2,.1,.035,.015]),Ce(e,0,t,r=>s(r)*.3,()=>i*1.01,5,n),Ce(e,0,.09,r=>Math.exp(-r*40)*.16,()=>900,1,n),Se(e)}function jl(i){let t=Re(2.1),e=Br(i,.26),n=Br(i,.85),s=(r,o,a)=>{let c=o*44100|0;for(let l=0;l<r.length&&c+l<t.length;l++)t[c+l]+=r[l]*a};return s(e,0,.8),s(e,.42,.7),s(n,.95,1),Se(t)}function Ql(i=0){let t=jt(13+i),e=Re([.75,.4,.34][i]),[n,s,r,o]=[[168,58,6.2,172],[250,118,11,262],[330,196,17,420]][i],a=0;for(let c=0;c<e.length;c++){let l=c/44100;a+=(s+(n-s)*Math.exp(-l*34))/44100,e[c]=Math.tanh(2.1*Math.sin(ze*a)*Math.exp(-l*r))*.8}return ni(e,0,[[o,.34,.16],[o*1.6,.16,.1],[o*2.3,.08,.06]]),Ce(e,0,.05,c=>Math.exp(-c*90),()=>1100,.7,t,1,.5),Se(e)}function th(i){let t=jt(20+i),e=i?1.5:1.35,n=Re(e+.05);return i?(Ce(n,0,e,s=>Math.sin(Math.PI*Math.pow(s/e,.7))**2*.5,s=>1500-700*s/e,1.1,t,1,1),Xn(n,.05,e*.8,s=>784*(1-.06*li(s/1.1)+.008*Math.sin(ze*7*s)),s=>Math.sin(Math.PI*s/(e*.8))**1.5*.16,[1,.1])):(Ce(n,0,e,s=>{let r=s/e,o=.5+.5*Math.sin(ze*(21+5*r)*s);return Math.sin(Math.PI*Math.pow(r,.8))**1.4*o*o},s=>260+170*s/e,2.2,t,1,1),Ce(n,0,e,s=>{let r=s/e,o=.5+.5*Math.sin(ze*(21+5*r)*s);return Math.sin(Math.PI*r)**2*o*o*.3},()=>850,2.5,t,1,1)),Se(n)}function eh(){let i=Re(1.9),t=1.8,e=jt(22),n=zr([[0,125],[.5,205],[.95,190],[1.8,98]]),s=0;for(let r=0;r<t*44100;r++){let o=r/44100,a=Math.sin(Math.PI*Math.pow(o/t,.75)),c=ha(300,720,a),l=ha(700,1120,a),u=n(o);s+=u/44100,s-=s|0;let h=s*ze,f=2*Math.cos(h),d=0,m=Math.sin(h),x=0;for(let g=1;g<=16;g++){let p=g*u;x+=m*(1/(1+((p-c)/130)**2)+.5/(1+((p-l)/160)**2)+(g<3?.25:0))/Math.sqrt(g);let v=f*m-d;d=m,m=v}i[r]=x*Math.sin(Math.PI*Math.pow(o/t,.6))**1.2}return Ce(i,.1,1.6,r=>Math.sin(Math.PI*r/1.6)**2*.22,()=>900,.8,e),Se(i)}function r_(i,t,e){let n=new Float32Array(1025),s=Math.min(40,7e3/i|0);for(let o=1;o<=s;o++){let a=0,c=o*i;for(let[u,h,f]of t)a+=f/(1+((c-u)/h)**2);a=(a+.02)/Math.pow(o,e);let l=o*o*.7;for(let u=0;u<=1024;u++)n[u]+=a*Math.sin(ze*o*u/1024+l)}let r=1e-6;for(let o of n)r=Math.max(r,Math.abs(o));return n.map(o=>o/r)}var o_={u:[[330,90,1],[800,140,.22],[2400,300,.02]],a:[[760,150,1],[1220,180,.5],[2700,320,.1]]};function nh(i,t="u",e=2.6,n=30){let s=jt(n+(i|0)),r=Re(e+.05),o=r_(i,o_[t],.55),a=Li(t==="a"?.11:.32,.2,.9,.5,e);for(let c=0;c<4;c++){let l=1+(c-1.5)*.0033+(s()-.5)*.001,u=4.6+s()*1.1,h=s()*ze,f=s();for(let d=0;d<e*44100;d++){let m=d/44100;f+=i*l*(1+.0035*li(m/.7)*Math.sin(ze*u*m+h))/44100,f-=f|0;let x=f*1024,g=x|0;r[d]+=(o[g]+(o[g+1]-o[g])*(x-g))*.25}}for(let c=0;c<r.length;c++)r[c]*=a(c/44100);return Se(r)}function ih(i,t=.5){let e=Re(t+.04),n=jt(31),s=Li(.035,.08,.85,.12,t);return Xn(e,0,t,r=>i*(1-.03*Math.exp(-r*30))*(1+.008*li((r-.14)/.2)*Math.sin(ze*5.6*r)),s,[1,.32,.16,.05,.03]),Ce(e,0,t,r=>s(r)*.1,()=>i*2,3,n),Se(e)}function sh(i){let t=jt(40+i),e=Re(.16);return ni(e,0,[[118+i*9,.9,.07]]),Ce(e,0,.09,n=>Math.exp(-n*60),()=>1500,.7,t,1,.7),Ce(e,.012,.1,n=>Math.exp(-n*45),()=>5200,1,t,1,.45),Se(e)}function rh(i){let t=jt(50+i),e=Re(.16);return Ce(e,0,.14,n=>Math.exp(-n*48),()=>1150+i*130,1.4,t,1,1),Ce(e,0,.02,n=>Math.exp(-n*300),()=>2600,.8,t,1,.5),Se(e)}function oh(){let i=jt(60),t=Re(2.6);Ce(t,0,2.5,e=>Math.min(1,e/.004)*Math.exp(-e*2.3),e=>9e3-1200*e,.6,i,1,.8);for(let e=0;e<26;e++){let n=3e3+i()*7e3;ni(t,0,[[n,.05,.5+i()]])}return Se(t)}function ah(){let i=jt(61),t=2.2,e=Re(t+.05);return Ce(e,0,t,n=>Math.pow(n/t,2.4),n=>2500+5500*n/t,.7,i,1,1),Se(e)}function ch(i=1.7){let t=i*44100|0,e=[new Float32Array(t),new Float32Array(t)];for(let n=0;n<2;n++){let s=jt(70+n),r=e[n],o=0,a=0;for(let c=0;c<t;c++){let l=c/44100,u=.5*Math.exp(-l*2.4)+.05;o+=(s()*2-1-o)*u,a+=(o-a)*.92,r[c]=a*Math.exp(-l*3.9)*li(l/.03)*.5}for(let c=0;c<16;c++){let l=.011+Math.pow(s(),1.4)*.11,u=l*44100|0,h=(s()<.5?-1:1)*.5*Math.exp(-l*17);r[u]+=h,r[u+1]+=h*.5}}return e}var Af=i=>{let t=0;for(let e of i)t=Math.max(t,Math.abs(e));for(let e=0;e<i.length;e++)i[e]*=.9/t;return i};function lh(i=8){let t=i*44100|0,e=.5*44100|0,n=jt(80),s=new Float32Array(t+e),r=0,o=0,a=0;for(let c=0;c<t+e;c++){let l=n()*2-1,u=c/t;r+=(l-r)*(.045+.025*Math.sin(ze*u)+.015*Math.sin(ze*3*u)),o+=(r-o)*.06,a=r-o,s[c]=a*(.7+.3*Math.sin(ze*2*u+1))}for(let c=0;c<e;c++){let l=c/e;s[c]=s[c]*Math.sqrt(l)+s[t+c]*Math.sqrt(1-l)}return Af(s.slice(0,t))}function hh(i=6){let t=i*44100|0,e=jt(81),n=new Float32Array(t),s=(r,o)=>{n[r%t]+=o};for(let r=0;r<340;r++){let o=e()*t|0,a=420*Math.pow(2,e()*2.6),c=.02+e()*.05,l=Math.pow(e(),2)*.8,u=c*5*44100|0,h=0;for(let f=0;f<u;f++){let d=f/44100;h+=a*(1+d*3)/44100,s(o+f,Math.sin(ze*h)*Math.exp(-d/c)*Math.min(1,d/.001)*l)}}return Af(n)}var qn=17,fh=1.4,ts=fh+.55,mn=[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4),We=(i,t,e=0)=>new L(Math.sin(i)*t,e,Math.cos(i)*t),ji=We(mn[2],13.4),ii=mn[4],Jt=i=>{for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i};var sr=i=>.35*Math.sin(i*.55)*(1-Math.exp(-(((i-13.8)/2.2)**2))),da=i=>.95+1.05*Math.exp(-(((i-13.8)/1.35)**2));function Ye(i,t){let e=Math.hypot(i,t),n=Math.atan2(i,t),s=fh*ne(9.6,4.9,e),r=Math.sin(i*.41+1.3)*Math.cos(t*.37)*.5+Math.sin(i*.9-t*.7)*.22,o=ne(1.5,4,Math.abs(e-qn));s+=r*.32*o*ne(5,9,e)+ne(24,40,e)*4.2+ne(23,27,e)*.35;let a=Math.hypot(i-ji.x,t-ji.z);s-=.62*ne(2.75,1.5,a),s+=.1*ne(3.4,2.7,a)*ne(2,2.7,a);let c=Jt(n-ii)*e-sr(e);if(e>8.6&&Math.abs(Jt(n-ii))<1){let l=da(e);s-=.6*ne(l+.3,l-.5,Math.abs(c))*ne(8.6,9.8,e)}return s}var dh=(i,t)=>{let e=We(i,t),n=Math.abs(Jt(i-ii)*t-sr(t));return Math.max(Ye(e.x,e.z),n<1.7?.34*Math.sqrt(Math.max(0,1-(n/1.7)**2))+.02:-9)},ve=(i,t)=>new Kt(new Float32Array(i),t);function si(i,t,e,n,s,r){let o=jt(e),a=[],c=[],l=[],u=[],h=Ft(n),f=Ft(s),d=Ft(r),m=new fn,x=new L,g=new L(0,1,0),p=1e9,v=-1e9;for(let[_,R]of i)p=Math.min(p,_[1]-R[1]),v=Math.max(v,_[1]+R[1]);for(let[_,R,T]of i)for(let C=0;C<T;C++){let I=1-2*(C+.5)/T,b=C*2.39996+o(),M=Math.sqrt(1-I*I),E=new L(Math.cos(b)*M,I,Math.sin(b)*M),N=.72+.34*Math.pow(o(),.6),U=new L(_[0]+E.x*R[0]*N,_[1]+E.y*R[1]*N,_[2]+E.z*R[2]*N),z=E.clone().add(new L(0,.25,0)).normalize(),X=E.clone().multiplyScalar(.75).add(new L(o()-.5,o()-.75,o()-.5).multiplyScalar(1.5)).normalize();m.setFromUnitVectors(g,X),m.multiply(new fn().setFromAxisAngle(g,o()*6.28));let B=t*(.7+o()*.6),Z=B*.36,V=a.length/3,j=(N-.72)/.34,st=(U.y-p)/(v-p),xt=.8+o()*.35,Gt=Math.min(1,Math.max(0,st*.75+(o()-.5)*.5));for(let[pe,Y,nt]of[[0,0,0],[Z*.9,B*.32,.06*B],[Z*.62,B*.74,.02*B],[0,B,-.1*B],[-Z*.62,B*.74,.02*B],[-Z*.9,B*.32,.06*B]]){x.set(pe,Y,nt).applyQuaternion(m).add(U),a.push(x.x,x.y,x.z),c.push(z.x,z.y,z.z);let _t=(.42+.58*j)*(.62+.38*st)*xt;for(let rt=0;rt<3;rt++)l.push((h[rt]+(f[rt]-h[rt])*Gt)*_t+d[rt]*(1-j)*.25)}u.push(V,V+1,V+2,V,V+2,V+3,V,V+3,V+4,V,V+4,V+5)}let y=new Yt;return y.setAttribute("position",ve(a,3)),y.setAttribute("normal",ve(c,3)),y.setAttribute("color",ve(l,3)),y.setIndex(u),y}function Qi(i){let t=[],e=[],n=[],s=[];for(let o of i){let a=t.length/3,c=o.attributes.position.array,l=o.attributes.normal.array,u=o.attributes.color.array,h=o.index?o.index.array:[...Array(c.length/3).keys()];for(let f=0;f<c.length;f++)t.push(c[f]),e.push(l[f]),n.push(u[f]);for(let f of h)s.push(f+a)}let r=new Yt;return r.setAttribute("position",ve(t,3)),r.setAttribute("normal",ve(e,3)),r.setAttribute("color",ve(n,3)),r.setIndex(s),r}function pn(i,t){let e=i.attributes.position,n=new Float32Array(e.count*3);for(let s=0;s<e.count;s++)n.set(t(e.getX(s),e.getY(s),e.getZ(s)),s*3);return i.setAttribute("color",new Kt(n,3)),i}function Ze(i,t,e,n,s,r=9,o=1.7){let a=[],c=[],l=[],u=[],h=Ft(n),f=Ft(s),d=i.length;for(let x=0;x<d;x++){let g=x/(d-1),p=(t+(e-t)*g)*(1+(o-1)*Math.exp(-g*9));for(let v=0;v<=r;v++){let y=v/r*6.2832,_=1+.07*Math.sin(y*3+x)+.05*Math.sin(y*5-x*1.7)+(x===0?.18*Math.max(0,Math.sin(y*4)):0);a.push(i[x][0]+Math.cos(y)*p*_,i[x][1],i[x][2]+Math.sin(y)*p*_),c.push(Math.cos(y),.1,Math.sin(y));let R=.5+.5*Math.sin(y*7+x*2.1)*.6,T=.55+.45*Math.min(1,g*6);for(let C=0;C<3;C++)l.push((h[C]+(f[C]-h[C])*R)*T);if(x&&v<r){let C=x*(r+1)+v;u.push(C,C+1,C-r-1,C+1,C-r,C-r-1)}}}let m=new Yt;return m.setAttribute("position",ve(a,3)),m.setAttribute("normal",ve(c,3)),m.setAttribute("color",ve(l,3)),m.setIndex(u),m}function a_(i){let t=jt(i),e=[],n=[],s=[],r=[],o=Ft("#1f7a5a"),a=Ft("#7cc46a");for(let l=0;l<8;l++){let u=l/7,h=1.5+l*.78,f=1.75*(1-u*.84),d=150*(1-u*.72)|0;for(let m=0;m<d;m++){let x=m*2.39996+t()*.3,g=Math.sqrt((m+.5)/d),p=Math.cos(x),v=Math.sin(x),y=p*f*g,_=v*f*g,R=h+.62*(1-g)*(1.1-u*.4)-.3*g*g,T=.4*(1-u*.35),C=.085,I=e.length/3,b=-.42-t()*.25,M=t()*.3-.15;for(let[E,N]of[[0,0],[1,.3],[0,1],[-1,.3]]){e.push(y+p*T*N-v*C*E+M*N*v,R+b*T*N+(E?.03:0),_+v*T*N+p*C*E-M*N*p),n.push(p*.75,.75,v*.75);let U=(.35+.65*g)*(.7+.4*t());for(let z=0;z<3;z++)s.push((o[z]+(a[z]-o[z])*(g*g*.7*N+u*.2))*U)}r.push(I,I+1,I+2,I,I+2,I+3)}}let c=new Yt;return c.setAttribute("position",ve(e,3)),c.setAttribute("normal",ve(n,3)),c.setAttribute("color",ve(s,3)),c.setIndex(r),c}var Tf=(i,t,e,n=0)=>new ue().compose(i,new fn().setFromEuler(new Gn(n,t,n*.6)),typeof e=="number"?new L(e,e,e):e),pa=class{constructor(t,e=1){this.scene=t,this.r=jt(e),this.sectors=[],this.lights(),this.mat()}lights(){this.sun=new ra("#fff",1),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048),Object.assign(this.sun.shadow.camera,{left:-15,right:15,top:15,bottom:-13,near:1,far:70}),this.sun.shadow.bias=-7e-4,this.sun.shadow.normalBias=.045,this.sun.shadow.radius=2.2,this.hemi=new sa("#fff","#888",1),this.scene.add(this.sun,this.sun.target,this.hemi)}mat(){this.M={leaf:fe({leaf:1,double:1,sway:"(position.y*.28+.25)",key:"leaf"}),bark:fe({key:"bark",sway:"(position.y*.05)",frag:"diffuseColor.rgb*=.78+.44*texture2D(uNoise,vec2(vWP.x*.9+vWP.z*.9,vWP.y*.22)).g;"}),grass:fe({leaf:1,double:1,key:"grass",sway:"(position.y*2.2)",vert:""}),flower:fe({leaf:1,double:1,key:"flower",sway:"(position.y*1.6)",vert:"float hs=fract(sin(float(gl_InstanceID)*12.9898+instanceMatrix[3][0])*43758.5453); float gb=smoothstep(hs*.92,hs*.92+.1,uBloom); transformed*=gb*(1.+.16*uPulse*sin(uBeat*3.14159+hs*3.));"}),solid:fe({key:"solid",fuzz:.12})}}scatter(t,e,n,{shadow:s=!0,S:r=16,cast:o=s,w:a=.68}={}){let c=Array.from({length:r},()=>[]);for(let l of n)c[Math.floor((Math.atan2(l.p.x,l.p.z)+Math.PI)/(2*Math.PI)*r)%r].push(l);c.forEach((l,u)=>{if(!l.length)return;let h=new Ks(t,e,l.length);l.forEach((f,d)=>{h.setMatrixAt(d,Tf(f.p,f.ry||0,f.s??1,f.tilt||0)),h.setColorAt(d,f.c||c_)}),h.castShadow=o,h.receiveShadow=!0,h.computeBoundingSphere(),h.boundingSphere.radius+=.6,this.scene.add(h),this.sectors.push({m:h,phi:(u+.5)/r*2*Math.PI-Math.PI,far:l.every(f=>Math.hypot(f.p.x,f.p.z)>18.4),L:l,w:o?a:0})})}first(){this.sky(),this.ground(),this.backdrop(),this.stump(),this.trees()}second(){this.water(),this.grass(),this.flowers(),this.undergrowth()}sky(){let t=new ge(new Dn(120,32,20),dn({side:je,depthWrite:!1,uniforms:this.moonU={uMD:{value:new L(0,.3,-1)}},v:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }",f:`varying vec3 d; uniform vec3 uMD;
    void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(uSkyH,uSkyT,pow(clamp(y*1.9,0.,1.),.62)); float s=max(dot(v,uSun),0.); c+=uSkyS*(pow(s,6.)*.35+pow(s,40.)*.5);
     vec2 q=v.xz/(max(y,.0)+.32); float n=texture2D(uNoise,q*.07+vec2(uT*.0012,0.)).r*.62+texture2D(uNoise,q*.19+vec2(uT*.002,.3)).g*.38; float cl=smoothstep(.5,.68,n)*smoothstep(.0,.22,y); c=mix(c,mix(uSkyH*1.12,uSkyS+uSkyH,.35+.4*s),cl*.72*(1.-uStar*.7));
     if(uStar>.01){ vec2 g=vec2(atan(v.x,v.z)*22.,y*30.); vec2 id=floor(g); vec4 h=texture2D(uNoise,(id+.5)/128.*vec2(1.,7.)); vec2 f=fract(g)-.5-(h.rg-.5)*.9; float r2=fract(h.b*91.7); float st=smoothstep(.11*r2+.03,0.,length(f))*step(.45,r2); c+=st*uStar*(.6+.4*sin(uT*(1.+r2*3.)+r2*50.))*vec3(1.,.95,.82)*smoothstep(.02,.2,y); }
     if(uMoon>.01){ float m=dot(v,uMD); float a=acos(clamp(m,-1.,1.)); float disc=smoothstep(.172,.166,a); vec3 r=normalize(cross(uMD,vec3(0.,1.,0.))); vec2 mp=vec2(dot(v,r),v.y-uMD.y)*4.; float cr=texture2D(uNoise,mp*.16+.2).r*.6+texture2D(uNoise,mp*.4).g*.4; c=mix(c,mix(vec3(1.,.93,.70),vec3(1.,.80,.50),smoothstep(.45,.62,cr)*.55)*(1.05-.4*a/.17),disc*uMoon); c+=vec3(1.,.74,.42)*uMoon*(exp(-max(a-.17,0.)*7.)*.38+exp(-max(a-.17,0.)*22.)*.3)*(1.-disc); }
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}));t.frustumCulled=!1,t.renderOrder=-10,this.scene.add(t)}ground(){let t=[],e=[],n=[],s=[],r=0;for(;r<76;)s.push(r),r+=r<30?r>8&&r<20?.34:.6:4;let o=200;for(let l of s)for(let u=0;u<=o;u++){let h=u/o*2*Math.PI,f=Math.sin(h)*l,d=Math.cos(h)*l,m=.12,x=Ye(f,d);t.push(f,x,d);let g=new L(x-Ye(f+m,d),m,x-Ye(f,d+m)).normalize();e.push(g.x,g.y,g.z)}for(let l=0;l<s.length-1;l++)for(let u=0;u<o;u++){let h=l*(o+1)+u;n.push(h,h+o+1,h+1,h+1,h+o+1,h+o+2)}let a=new Yt;a.setAttribute("position",ve(t,3)),a.setAttribute("normal",ve(e,3)),a.setIndex(n),a.computeBoundingSphere();let c=new ge(a,fe({vc:!1,color:"#ffffff",key:"ground",frag:`
     vec2 q=vWP.xz; float rr=length(q); vec4 n1=texture2D(uNoise,q*.05), n2=texture2D(uNoise,q*.21), n3=texture2D(uNoise,q*.8); float e=(n2.r-.5)*1.5+(n3.g-.5)*.5;
     vec3 g1=vec3(.115,.290,.045), g2=vec3(.270,.455,.060), g3=vec3(.045,.185,.060); vec3 gc=mix(g3,mix(g1,g2,smoothstep(.35,.7,n1.r+(n3.r-.5)*.3)),smoothstep(.28,.55,n1.g+(n2.b-.5)*.4)); gc*=.82+.36*n3.b;
     float path=1.-smoothstep(1.05,1.75,abs(rr-17.)+e); path=max(path,(1.-smoothstep(4.6,5.6,rr+e*.8))*.9); vec3 pc=mix(vec3(.50,.29,.13),vec3(.70,.47,.23),n2.g)*(.84+.32*n3.r); pc=mix(pc,vec3(.72,.62,.46),smoothstep(.66,.72,n3.a+n2.a*.12)*.6);
     float wet=smoothstep(.02,-.22,vWP.y); gc=mix(gc,vec3(.42,.34,.20)*(.7+.5*n3.r),smoothstep(.10,-.04,vWP.y+(n3.g-.5)*.12)); diffuseColor.rgb=mix(gc,pc,path*step(-.2,vWP.y))*(1.-.45*wet);`}));c.receiveShadow=!0,this.scene.add(c),this.groundMesh=c}backdrop(){[[33,9.5,0,.9],[43,13,.37,1.15],[56,17.5,.71,1.35]].forEach(([t,e,n,s],r)=>{let o=new ti(t,t,e,72,1,!0);o.translate(0,e/2+2.2+r*.6,0);let a=new ge(o,dn({side:je,uniforms:{o:{value:n},k:{value:s},hh:{value:e}},v:"varying vec2 u_; varying vec3 w; void main(){ u_=uv; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",f:`varying vec2 u_; varying vec3 w; uniform float o,k,hh;
     float tree(float x,float s){ float i=floor(x), f=fract(x)-.5; vec4 h=texture2D(uNoise,vec2((i+.5)/64.+s,s)); float ht=.42+h.r*.62; float wd=.36+.16*h.g; float round_=ht-pow(abs(f-(h.b-.5)*.25)/wd,2.2)*.42; float con=ht+.1-abs(f)*1.5; return h.a>.52?round_:con; }
     void main(){ float x=u_.x*floor(46.*k); float e=texture2D(uNoise,vec2(u_.x*9.,u_.y*1.5)+o).r-.5, e2=texture2D(uNoise,vec2(u_.x*34.,u_.y*5.)+o).g-.5; float t=max(max(tree(x+o*9.,o),tree(x*.77+3.3,o+.31)),tree(x*1.31+7.7,o+.57)*.88)+e*.14+e2*.12; if(u_.y>t) discard; float lit=smoothstep(-.28,.0,u_.y-t)*(.6+.8*(e2+.5)); vec3 c=mix(vec3(.035,.10,.055),vec3(.13,.26,.085),lit*.8+.2*u_.y)*(uSunC*.55+uSkyH*.55); c+=uStageC*uStage.w*.012; gl_FragColor=vec4(air(c,w),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`}));a.renderOrder=-5+r*-1,this.scene.add(a)})}stump(){let t=[[3.7,-.5],[3.25,-.15],[3.02,.1],[3,.38],[2.92,.5],[2.75,.55],[0,.55]].map(r=>new Nt(...r)),e=new Ki(t,72),n=e.attributes.position;for(let r=0;r<n.count;r++){let o=n.getX(r),a=n.getY(r),c=n.getZ(r),l=Math.atan2(o,c);if(Math.hypot(o,c)>2.7){let h=1+.035*Math.sin(l*9)+.025*Math.sin(l*17+1)+(a<.2?.12*Math.max(0,Math.sin(l*5+.6)):0);n.setX(r,o*h),n.setZ(r,c*h)}}e.computeVertexNormals();let s=new ge(e,fe({vc:!1,color:"#fff",key:"stump",uniforms:this.stumpU={uHit:{value:0}},fpars:"uniform float uHit;",frag:"float r_=length(vWP.xz); float an=texture2D(uNoise,normalize(vWP.xz+.0001)*.35+.5).r; float rg=.5+.5*sin((r_+an*.5)*17.); float top=smoothstep(.80,.95,normalize(vWN).y)*step(r_,2.86); vec3 wd=mix(vec3(.70,.47,.25),vec3(.88,.68,.42),rg)*(.86+.25*texture2D(uNoise,vWP.xz*.5).g); wd+=vec3(1.,.55,.2)*uHit*.5*exp(-pow((r_-(1.-uHit)*4.)*1.6,2.)); vec3 bk=mix(vec3(.17,.095,.05),vec3(.36,.22,.12),texture2D(uNoise,vec2(atan(vWP.x,vWP.z)*2.6,vWP.y*.3)).g); diffuseColor.rgb=mix(bk,wd,top);"}));s.position.y=fh,s.castShadow=s.receiveShadow=!0,this.scene.add(s)}trees(){let t=this.r,e=[],n=[],s=[],r=(m,x)=>{for(let g of mn)if(Math.abs(Jt(m-g))*x<3.3&&x>9&&x<20)return!1;return!(Math.abs(Jt(m-ii))*x<2.4)};for(let m=0;m<8;m++)for(let[x,g,p]of[[.5,13.2,0],[.36,9.9,0],[.66,10.4,1]]){let v=(m+x+(t()-.5)*.12)*Math.PI/4,y=g+(t()-.5)*1.4;if(Math.abs(Jt(v-ii))*y<1.9)continue;let _=We(v,y);_.y=Ye(_.x,_.z)-.1,(p===1&&m%3===0?s:e).push({p:_,ry:t()*6.28,s:(p===2?.62:.82)+t()*.3,c:ir(t,.1)})}for(let m=0;m<64;m++){let x=(m+t()*.8)/64*6.283,g=20.8+m%3*3.6+t()*2.4,p=We(x,g);Math.abs(Jt(x-ii))*g<2.2||(p.y=Ye(p.x,p.z)-.15,(t()<.24?s:t()<.3?e:n).push({p,ry:t()*6.28,s:.85+t()*.55,c:ir(t,.16)}))}let o=this.M,a=(m,x,g)=>{for(let p of[v=>Math.hypot(v.p.x,v.p.z)<18.4,v=>Math.hypot(v.p.x,v.p.z)>=18.4]){let v=g.filter(p);this.scatter(m,o.bark,v),this.scatter(x,o.leaf,v)}},c=si([[[0,5.1,0],[1.25,1.3,1.25],520],[[.8,4.15,.35],[.9,.72,.85],270],[[-.75,4.5,-.35],[.92,.78,.9],280],[[.1,6.2,-.1],[.78,.75,.78],210]],.27,5,"#4a9c35","#c6e04a","#1d6a3a"),l=Qi([Ze([[0,0,0],[.03,.9,.02],[-.04,2,.03],[.03,3.2,-.02],[0,4.6,0],[0,5.6,0]],.2,.06,"#e9e2d0","#b9ab95"),Ze([[0,3,0],[.35,3.6,.15],[.75,4.2,.3]],.07,.03,"#d9cfba","#a99c86",5,1),Ze([[0,3.3,0],[-.35,3.9,-.15],[-.7,4.5,-.35]],.07,.03,"#d9cfba","#a99c86",5,1)]);a(l,c,e);let u=si([[[0,4.4,0],[2,1.6,2],520],[[1.55,3.6,.5],[1.25,1,1.2],260],[[-1.5,3.8,-.4],[1.3,1.05,1.25],270],[[.2,5.75,.1],[1.3,1.05,1.3],260],[[-.2,3.45,1.45],[1.15,.85,.95],190]],.4,9,"#2f8a3f","#9ed048","#12503a"),h=Qi([Ze([[0,0,0],[.08,1,0],[0,2.2,.05],[.05,3.6,0],[0,4.6,0]],.42,.14,"#7a5638","#4f3524"),Ze([[0,2,0],[.6,2.8,.2],[1.3,3.4,.5]],.16,.05,"#6f4e33","#4a3222",6,1),Ze([[0,2.2,0],[-.6,3,-.15],[-1.3,3.6,-.4]],.15,.05,"#6f4e33","#4a3222",6,1)]);a(h,u,n);let f=a_(12),d=Ze([[0,0,0],[0,2,0],[0,6,0]],.24,.05,"#6b4630","#46301f");a(d,f,s)}water(){this.waterU={rip:{value:Array.from({length:8},()=>new be(0,0,-9,0))}},this.ripI=0;let t=dn({transparent:!0,uniforms:this.waterU,v:"attribute float ed; varying float e_; varying vec3 w; void main(){ e_=ed; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:`varying vec3 w; varying float e_; uniform vec4 rip[8];
     void main(){ vec2 p=w.xz; float t=uT; vec4 t1=texture2D(uNoise,p*.13+vec2(t*.021,t*.013)), t2=texture2D(uNoise,p*.31-vec2(t*.03,-t*.024)); vec2 n=(t1.rg+t2.ba-1.)*.6; float ring=0.; for(int i=0;i<8;i++){ float a=t-rip[i].z; if(a<0.||a>2.6) continue; vec2 q=p-rip[i].xy; float d=length(q); float f=(d-a*1.5); float s=sin(f*13.)*exp(-f*f*7.)*exp(-a*1.5)*rip[i].w; n+=normalize(q+.0001)*s*.9; ring+=max(s,0.); }
      float e=abs(e_)+(t1.b-.5)*.16; vec3 lt=uSunC*.42+uSkyH*.6; vec3 N=normalize(vec3(-n.x,1.,-n.y)), V=normalize(cameraPosition-w); float fr=pow(1.-max(dot(N,V),0.),3.); vec3 R_=reflect(-V,N);
      vec3 sk=mix(uSkyH,uSkyT,clamp(R_.y*1.2,0.,1.)); sk=mix(vec3(.04,.17,.09)*lt*1.4,sk,smoothstep(.32,.7,R_.y+n.x*.8)); vec3 deep=mix(vec3(.010,.17,.25),vec3(.07,.46,.44),smoothstep(.35,.95,e))*lt;
      float ca=pow(1.-abs(texture2D(uNoise,p*.36+n*.05+vec2(t*.03,0.)).r-texture2D(uNoise,p*.43-vec2(0.,t*.035)).g)*2.2,7.); deep+=vec3(.20,.42,.34)*max(ca,0.)*(uSunC*.3+.06)*(.35+.65*e);
      vec3 c=mix(deep,sk,.14+.6*fr); vec3 hs=normalize(uSun+V); float gl=texture2D(uNoise,p*1.7+vec2(t*.05,-t*.07)).r*texture2D(uNoise,p*2.3-vec2(t*.06,t*.04)).g; c+=uSunC*smoothstep(.40,.52,gl)*pow(max(dot(normalize(N+vec3(n.y*.5,0.,n.x*.5)),hs),0.),9.)*.9; c+=uSkyS*pow(max(dot(R_,uSun),0.),10.)*.3;
      float fo=smoothstep(.80,.90,e+.05*sin(t*1.3+p.x*2.+p.y))*(.35+.65*smoothstep(.42,.60,t2.r+.10*sin(t*.9+e*30.))); c=mix(c,vec3(.80,.95,.92)*lt*1.15,fo*.55); c+=ring*vec3(.5,.62,.6)*(uSunC*.4+.3); c+=uStageC*uStage.w*.05; gl_FragColor=vec4(air(c,w),mix(.93,.55,smoothstep(.84,1.02,abs(e_))));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`}),e=new Yt,n=[],s=[],r=[];for(let x=0;x<=8;x++)for(let g=0;g<=48;g++){let p=g/48*6.2832,v=2.5*x/8;if(n.push(Math.sin(p)*v,0,Math.cos(p)*v),s.push(x/8),x&&g<48){let y=x*49+g;r.push(y,y+1,y-49,y+1,y-48,y-49)}}e.setAttribute("position",ve(n,3)),e.setAttribute("ed",ve(s,1)),e.setIndex(r);let o=new ge(e,t);o.position.set(ji.x,-.13,ji.z),o.renderOrder=1,this.scene.add(o);let a=[],c=[],l=[],u=0;for(let x=9.3;x<34;x+=.4){let g=.12+.88*ne(9.2,11,x);for(let p of[-1,0,1]){let v=ii+(sr(x)+p*(da(x)+.1)*g)/x,y=We(v,x);a.push(y.x,x<10?-.16+(10-x)*.5:-.16,y.z),l.push(p*(g<.95?.97:1))}if(u)for(let p of[0,1]){let v=u*3+p;c.push(v-3,v-2,v,v,v-2,v+1)}u++}let h=new Yt;h.setAttribute("position",ve(a,3)),h.setAttribute("ed",ve(l,1)),h.setIndex(c),t.side=In;let f=new ge(h,t);f.frustumCulled=!1,f.renderOrder=1,this.scene.add(f);let d=[];for(let x=-5;x<=5;x++){let g=new ti(.17,.17,2.9,8);g.rotateX(Math.PI/2);let p=x*.31;g.translate(p,.3*Math.sqrt(Math.max(0,1-(p/1.75)**2))-.12,0),pn(g,(v,y,_)=>Math.abs(_)>1.44?Ft("#d9ad72"):Ft(x%2?"#8f6239":"#a06f42")),d.push(g)}let m=new ge(Qi(d),this.M.solid);m.position.copy(We(ii+sr(qn)/qn,qn)),m.rotation.y=ii,m.castShadow=m.receiveShadow=!0,this.scene.add(m)}ripple(t,e,n=1){this.waterU&&this.waterU.rip.value[this.ripI++%8].set(t,e,Wt.uT.value,n)}open(t,e){let n=Math.atan2(t.x,t.z);return!(Math.abs(e-qn)<1.35||e<5.3||Math.hypot(t.x-ji.x,t.z-ji.z)<2.75||Math.abs(Jt(n-ii)*e-sr(e))<da(e)+.2)}grass(){let t=[],e=[],n=[],s=[],r=jt(4),o=Ft("#2f6b2a"),a=Ft("#a6cf4d");for(let u=0;u<5;u++){let h=r()*6.28,f=Math.cos(h)*.1*r()*2,d=Math.sin(h)*.1*r()*2,m=.2+r()*.24,x=.024,g=(r()-.5)*.3,p=(r()-.5)*.3,v=Math.cos(h+1),y=Math.sin(h+1),_=t.length/3;for(let[R,T]of[[0,1],[0,-1],[.55,.8],[.55,-.8],[1,0]]){t.push(f+v*x*T+g*R*R,m*R,d+y*x*T+p*R*R),e.push(g*.5,1,p*.5);for(let C=0;C<3;C++)n.push(o[C]+(a[C]-o[C])*R)}s.push(_,_+1,_+2,_+1,_+3,_+2,_+2,_+3,_+4)}let c=new Yt;c.setAttribute("position",ve(t,3)),c.setAttribute("normal",ve(e,3)),c.setAttribute("color",ve(n,3)),c.setIndex(s);let l=[];for(let u=0;u<9500;u++){let h=u%5<3?13.2+r()*6.4:5.4+Math.pow(r(),.7)*14,f=r()*6.283,d=We(f,h);if(!this.open(d,h))continue;let m=Math.abs(h-qn);d.y=Ye(d.x,d.z)-.01,l.push({p:d,ry:r()*6.28,s:(.8+r()*.75)*(m<1.9?.7:1),c:ir(r,.16)})}this.scatter(c,this.M.grass,l,{cast:!1,S:20})}flowers(){let t=jt(8),e=(n,s,r,o)=>{let a=[],c=[],l=[],u=[],h=Ft(n),f=Ft(s),d=Ft("#4b8f3a"),m=(y,_,R,T,C=0,I=0)=>(a.push(y,_,R),c.push(C,1,I),l.push(...T),a.length/3-1),x=.34,g=[m(-.008,0,0,d),m(.008,0,0,d),m(-.006,x,0,d),m(.006,x,0,d)];u.push(g[0],g[1],g[2],g[1],g[3],g[2]);for(let y=0;y<r;y++){let _=y/r*6.283,R=Math.cos(_),T=Math.sin(_),C=2.2/r,I=m(R*.01,x,T*.01,h.map(N=>N*.75)),b=m(Math.cos(_-C)*o*.65,x+.035,Math.sin(_-C)*o*.65,h,R*.4,T*.4),M=m(R*o,x+.02,T*o,h.map(N=>Math.min(1,N*1.15)),R*.5,T*.5),E=m(Math.cos(_+C)*o*.65,x+.035,Math.sin(_+C)*o*.65,h,R*.4,T*.4);u.push(I,b,M,I,M,E)}let p=m(0,x+.05,0,f);for(let y=0;y<6;y++){let _=y/6*6.283,R=(y+1)/6*6.283;u.push(p,m(Math.cos(_)*o*.26,x+.02,Math.sin(_)*o*.26,f),m(Math.cos(R)*o*.26,x+.02,Math.sin(R)*o*.26,f))}let v=new Yt;return v.setAttribute("position",ve(a,3)),v.setAttribute("normal",ve(c,3)),v.setAttribute("color",ve(l,3)),v.setIndex(u),v};[["#fff7ee","#ffc531",8,.1,420],["#ff9cc2","#ffe08a",5,.11,380],["#8fb6ff","#fff3b0",5,.09,320],["#ffd34f","#f09a2c",6,.09,340]].forEach(([n,s,r,o,a],c)=>{let l=[],u=Array.from({length:34},()=>[t()*6.283,t()<.75?14.4+t()*1.1:6+t()*7]);for(let h=0;h<a;h++){let[f,d]=u[t()*u.length|0],m=We(f+(t()-.5)*1.7/d*1.4,d+(t()-.5)*1.6),x=Math.hypot(m.x,m.z);this.open(m,x)&&(m.y=Ye(m.x,m.z),l.push({p:m,ry:t()*6.28,s:.85+t()*.8,tilt:(t()-.3)*.35}))}this.scatter(e(n,s,r,o),this.M.flower,l,{cast:!1,S:12})})}undergrowth(){let t=jt(15),e=si([[[0,.42,0],[.62,.5,.6],300],[[.5,.3,.15],[.42,.36,.42],140],[[-.46,.32,-.1],[.45,.38,.44],150]],.19,21,"#2f8a45","#a6d64c","#125038"),n=[];for(let v=0;v<64;v++){let y=t()*6.283,_=v%4?11+t()*1.8:18.6+t()*3,R=We(y,_);mn.some(T=>Math.abs(Jt(y-T))*_<2.6)&&_<18||!this.open(R,_)||(R.y=Ye(R.x,R.z)-.05,n.push({p:R,ry:t()*6.28,s:.7+t()*.7,c:ir(t,.18)}))}this.scatter(e,this.M.leaf,n,{w:.45});let s=new Ki([[.05,.17],[.17,.15],[.215,.17],[.19,.26],[.1,.33],[0,.34]].map(v=>new Nt(...v)),14),r=new Ki([[.075,0],[.055,.08],[.05,.18]].map(v=>new Nt(...v)),9),o=jt(3),a=(v,y)=>Qi([pn(s.clone(),(_,R,T)=>{let C=Math.atan2(T,_),I=Math.sin(C*3+R*30)*Math.sin(R*42+C);return R<.165?Ft("#f3dfc0"):I>.55?Ft("#fff4e0"):Ft(v)}),pn(r.clone(),()=>Ft("#f7ead2"))]);this.mushM=fe({key:"mush",fuzz:.15,vert:"transformed.y*=1.+.18*uPulse*sin(uBeat*3.14159+instanceMatrix[3][0]);",post:"outgoingLight+=diffuseColor.rgb*uStar*.55;"}),["#e4502f","#f0a13a","#c987d8"].forEach((v,y)=>{let _=[];for(let R=0;R<26;R++){let T=t()*6.283,C=t()<.6?14.9+t()*.5:7+t()*6,I=We(T,C);for(let b=0;b<1+t()*3;b++){let M=I.clone().add(new L((t()-.5)*.6,0,(t()-.5)*.6));this.open(M,Math.hypot(M.x,M.z))&&(M.y=Ye(M.x,M.z)-.02,_.push({p:M,ry:t()*6.28,s:.6+t()*.9,tilt:(t()-.5)*.3}))}}this.scatter(a(v),this.mushM,_,{S:8,w:0})});let c=Sn([Q([0,.12,0],[.34,.22,.28],"#a7a79a"),Q([.18,.08,.1],[.2,.15,.18],"#94988f")],.07,(v,y,_,R,T)=>{Ge(R,"#6f9a4a",ne(.55,.95,T[1])*.75)}),l=[];for(let v=0;v<46;v++){let y;if(v<16){let _=v/16*6.283;if(y=new L(ji.x+Math.cos(_)*(2.65+t()*.2),0,ji.z+Math.sin(_)*(2.65+t()*.2)),Math.hypot(y.x,y.z)>15.3)continue}else if(v<34){let _=9.4+(v-16)*.62;if(Math.abs(_-qn)<1.7)continue;y=We(ii+(sr(_)+(v%2?1:-1)*(da(_)+.2))/_,_)}else if(y=We(t()*6.283,7+t()*7),!this.open(y,Math.hypot(y.x,y.z)))continue;y.y=Ye(y.x,y.z)-.05,l.push({p:y,ry:t()*6.28,s:.55+t()*.75,c:ir(t,.1)})}this.scatter(c,this.M.solid,l,{S:8,w:0});let u=[],h=[],f=[],d=[],m=Ft("#2c6b3b"),x=Ft("#8fc655");for(let v=0;v<7;v++){let y=v/7*6.283+t(),_=Math.cos(y),R=Math.sin(y),T=.55+t()*.25;for(let C=1;C<11;C++){let I=C/11,b=T*I,M=.62*I*(1.25-I),E=.15*Math.sin(Math.PI*Math.pow(I,.7))+.01;for(let N of[-1,1]){let U=u.length/3,z=_*b,X=R*b;u.push(z,M,X,z+_*.05,M+.005,X+R*.05,z+_*.06-R*E*N,M-.05,X+R*.06+_*E*N);for(let B=0;B<3;B++){h.push(0,1,0);for(let Z=0;Z<3;Z++)f.push((m[Z]+(x[Z]-m[Z])*I)*(B===2?1.1:.85))}d.push(U,U+1,U+2)}}}let g=new Yt;g.setAttribute("position",ve(u,3)),g.setAttribute("normal",ve(h,3)),g.setAttribute("color",ve(f,3)),g.setIndex(d);let p=[];for(let v=0;v<90;v++){let y=t()*6.283,_=v%3?10+t()*4:18.7+t()*1.5,R=We(y,_);this.open(R,_)&&(R.y=Ye(R.x,R.z)-.02,p.push({p:R,ry:t()*6.28,s:.8+t()*.8,c:ir(t,.15)}))}this.scatter(g,this.M.grass,p,{S:10,w:.3})}time(t){let e=Math.min(rr.length-1.001,Math.max(0,t)),n=e|0,s=e-n,r=rr[n],o=rr[n+1],a=(l,u)=>{u.copy(Cf(r[l])).lerp(Cf(o[l]),s)},c=l=>r[l]+(o[l]-r[l])*s;a("skyT",Wt.uSkyT.value),a("skyH",Wt.uSkyH.value),a("skyS",Wt.uSkyS.value),a("fog",Wt.uFog.value),a("fogS",Wt.uFogSun.value),a("mistC",Wt.uMistC.value),a("rim",Wt.uRimC.value),a("sun",this.sun.color),this.sun.intensity=c("sunI"),a("hs",this.hemi.color),a("hg",this.hemi.groundColor),this.hemi.intensity=c("hI"),Wt.uSunC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity/3.14),Wt.uRimC.value.multiplyScalar(c("rI")),Wt.uFogD.value=c("fogD"),Wt.uMist.value=c("mist"),Wt.uStar.value=c("star"),Wt.uDap.value=c("dap"),this.elev=c("el"),this.azi=c("az"),this.tk=t}part(t,e){for(let n of this.sectors){if(n.far||!n.w||Math.abs(Jt(n.phi-t))>1.2)continue;let s=0;n.L.forEach((r,o)=>{Math.hypot(r.p.x,r.p.z)<6.5||Math.abs(Jt(Math.atan2(r.p.x,r.p.z)-t))>n.w||(s=1,n.m.setMatrixAt(o,Tf(r.p,(r.ry||0)+e*.8,Math.max(1e-4,(r.s??1)*(1-e)),r.tilt||0)))}),s&&(n.m.instanceMatrix.needsUpdate=!0)}}follow(t,e){let n=t+this.azi,s=this.elev,r=Wt.uSun.value.set(Math.sin(n)*Math.cos(s),Math.sin(s),Math.cos(n)*Math.cos(s));this.sun.target.position.copy(e),this.sun.position.copy(e).addScaledVector(r,34),this.sun.target.updateMatrixWorld();for(let o of this.sectors)o.m.visible=!(o.far&&Math.abs(Jt(o.phi-t))<1.15)}},c_=new At(1,1,1),Ef={},Cf=i=>Ef[i]||(Ef[i]=new At(i)),ir=(i,t)=>new At(1+(i()-.5)*t*2,1+(i()-.5)*t,1+(i()-.5)*t*2.4),rr=[{skyT:"#8fa6dc",skyH:"#ffd9c4",skyS:"#ff9f7a",fog:"#c3bfd6",fogS:"#ffd2b4",mistC:"#e6d9e4",rim:"#ffd8c0",sun:"#ffd2a6",sunI:4.3,hs:"#b9c6ee",hg:"#8f8a94",hI:1.6,rI:.6,fogD:.0155,mist:.5,star:0,dap:.45,el:.52,az:-2.15},{skyT:"#5cb0ea",skyH:"#fdf0d2",skyS:"#ffd28a",fog:"#bfe0dc",fogS:"#fff0c8",mistC:"#eef3e6",rim:"#fff0c4",sun:"#ffeabf",sunI:5,hs:"#b4dcff",hg:"#8fa850",hI:1.5,rI:.6,fogD:.0125,mist:.28,star:0,dap:.62,el:.78,az:-1.95},{skyT:"#3f9fe6",skyH:"#d9f0ee",skyS:"#fff0b8",fog:"#a9d8d2",fogS:"#f6f3cf",mistC:"#e6f2e2",rim:"#fff3c8",sun:"#fff0cc",sunI:5.6,hs:"#acd9ff",hg:"#90ad4a",hI:1.45,rI:.6,fogD:.0105,mist:.05,star:0,dap:.7,el:.95,az:-1.8},{skyT:"#7f8fd0",skyH:"#ffc983",skyS:"#ff8a3c",fog:"#e2b795",fogS:"#ffc277",mistC:"#ffdcae",rim:"#ffcf8a",sun:"#ffb766",sunI:5.4,hs:"#c9bfe6",hg:"#a8875a",hI:1.3,rI:.8,fogD:.0115,mist:.08,star:0,dap:.62,el:.42,az:-2.35},{skyT:"#27306e",skyH:"#a06a9c",skyS:"#c85a6a",fog:"#54508e",fogS:"#8a5f94",mistC:"#6f659f",rim:"#b9a0ff",sun:"#8f9cf0",sunI:1.9,hs:"#7683d6",hg:"#4d4a70",hI:1.35,rI:.55,fogD:.0125,mist:.12,star:.45,dap:.3,el:.8,az:2.4},{skyT:"#101a4e",skyH:"#3f4f9a",skyS:"#4a4a9a",fog:"#2a3a78",fogS:"#3c4a90",mistC:"#4d5aa6",rim:"#a9b8ff",sun:"#93a8ff",sunI:1.8,hs:"#6478d6",hg:"#3d4270",hI:1.25,rI:.5,fogD:.0125,mist:.1,star:1,dap:.3,el:.9,az:2.6}];rr.push(rr[0],rr[0]);var ph,Rf={};function ma(){if(ph)return ph;let i=fe({vc:!1,color:"#1c1218",key:"eye",post:"{ vec3 e=normalize(normal); float a=smoothstep(.90,.93,dot(e,normalize(vec3(-.42,.52,.74)))), b=smoothstep(.955,.975,dot(e,normalize(vec3(.42,-.38,.82)))); outgoingLight=mix(outgoingLight+vec3(.05,.03,.035)*max(e.y,0.),vec3(1.,.97,.92),max(a,b*.6)); }"});return ph={fur:fe({fuzz:.55,key:"fur"}),skin:fe({fuzz:.22,key:"skin"}),eye:i,dark:fe({vc:!1,color:"#5a2a2c",key:"plain",fuzz:.1}),mouth:fe({vc:!1,color:"#b8433f",key:"plain",fuzz:.1}),beak:fe({vc:!1,color:"#f3a02c",key:"plain",fuzz:.1}),white:fe({vc:!1,color:"#fff3e2",key:"plain",fuzz:.1}),nose:fe({vc:!1,color:"#3a2024",key:"eye2",post:"{ vec3 e=normalize(normal); outgoingLight+=vec3(.6)*smoothstep(.86,.95,dot(e,normalize(vec3(-.3,.6,.7)))); }"})}}var ys=(i,t)=>Rf[i]||(Rf[i]=t()),gn=(i,t,e)=>{let n=new ge(i,t);return n.castShadow=n.receiveShadow=!0,e&&n.position.set(...e),n},Vr=()=>ys("ball",()=>new Dn(1,18,14)),Pf=()=>ys("arc",()=>new xs(1,.24,7,14,Math.PI)),or=(i,t,e,n)=>{let s=new _e;return s.position.set(...t),e&&s.add(gn(e,n)),i.add(s),s};function l_(i,t,e){let n=ma(),s=e.c||[0,0,0];i.eyes=[],i.joy=[];for(let r of[-1,1]){let o=[e.eye[0]*r,e.eye[1],e.eye[2]],a=nr(t,s,o),c=gn(Vr(),n.eye,a),l=e.er;c.castShadow=!1;let u=new L(a[0]-s[0],a[1]-s[1],a[2]-s[2]).normalize();c.quaternion.setFromUnitVectors(new L(0,0,1),u),c.scale.set(l*.92,l*1.12,l*.55),c.userData.s=l*1.12,i.add(c),i.eyes.push(c);let h=gn(Pf(),n.dark,a);h.castShadow=!1,h.quaternion.copy(c.quaternion),h.position.addScaledVector(u,l*.1),h.scale.setScalar(l*.95),h.visible=!1,i.add(h),i.joy.push(h)}if(e.nose){let r=nr(t,s,e.nose),o=gn(Vr(),n.nose,r);o.scale.set(e.nr*1.25,e.nr*.9,e.nr*.8),i.add(o)}if(e.mouth){let r=nr(t,s,e.mouth),o=gn(Pf(),n.dark,r);o.castShadow=!1,o.scale.set(e.mr,e.mr*.8,e.mr),o.rotation.set(-.25,0,Math.PI),i.add(o),i.smile=o;let a=gn(Vr(),n.mouth,r);a.scale.set(e.mr*.85,e.mr*1.05,e.mr*.4),a.rotation.x=-.15,a.position.y-=e.mr*.35,a.visible=!1,a.castShadow=!1,i.add(a),i.open=a}}var hi=(i,t,e,n="#ff8f86",s=.75,r=[0,0,0])=>{let o=nr(i,r,t);return(a,c,l,u)=>{let h=Math.hypot(Math.abs(a)-o[0],(c-o[1])*1.25,l-o[2]);Ge(u,n,s*(1-ne(e*.45,e,h)))}};function ui(i){let t=ma(),e=new _e,n=new _e;e.add(n);let s={root:e,q:n,name:i.name,parts:{},h:i.h,def:i,sing:0,joyT:0,blink:2+Math.random()*3},r=gn(Sn(i.body,i.cell||.05,i.bodyPaint),i.mat||t.fur);n.add(r),s.body=r;let o=new _e;o.position.set(...i.headAt);let a=Sn(i.head,i.hcell||.045,i.headPaint);o.add(gn(a,i.hmat||i.mat||t.fur)),l_(o,i.head,i.face),n.add(o),s.head=o,s.headY=i.headAt[1],s.headZ=i.headAt[2];let c=(l,u,h,f=1,d)=>{s.parts[l]=[];for(let m of f?[-1,1]:[1]){let x=h.map(p=>{let v={...p};for(let y of["c","a","b"])v[y]&&(v[y]=[v[y][0]*m,v[y][1],v[y][2]]);return v.rz&&(v.rz*=m),v.ry&&(v.ry*=m),v}),g=or(n,[u[0]*m,u[1],u[2]],Sn(x,i.lcell||.04),d||i.mat||t.fur);g.userData.s=m,g.userData.y=u[1],s.parts[l].push(g)}return s.parts[l]};return i.limbs(c,s,t,o),e.traverse(l=>{l.isMesh&&(l.frustumCulled=!0)}),s}var If={bird(){let i="#4f9fe0",t="#fff1da",e=[Q([0,.36,0],[.31,.33,.33],i),Q([0,.3,.1],[.24,.26,.26],t,.06,{ck:3}),Q([0,.42,-.34],[.09,.05,.2],"#2f74bb",.1,{rx:.5})],n=[Q([0,0,0],[.27,.25,.26],i),Q([0,-.07,.1],[.19,.15,.18],t,.05,{ck:3}),ae([0,.22,-.02],[0,.36,-.1],.05,.015,"#2f74bb",.06)];return ui({name:"bird",h:1,body:e,head:n,headAt:[0,.74,.06],headPaint:hi(n,[.62,-.3,.75],.09),face:{eye:[.5,.12,.85],er:.048},limbs(s,r,o,a){s("wing",[.27,.44,0],[Q([.06,-.1,-.03],[.06,.19,.13],"#2f74bb",.05,{rz:.25})]),s("leg",[.1,.08,.04],[ae([0,0,0],[0,-.06,.02],.022,.022,"#f3a02c"),Q([0,-.07,.06],[.055,.02,.08],"#f3a02c")]),mh(r,a,[0,-.02,.25],.075,.13)}})},wood(){let i="#2d3f55",t="#fff3df",e="#e8432f",n=[Q([0,.42,0],[.27,.38,.27],i),Q([0,.36,.1],[.2,.3,.2],t,.05,{ck:3}),ae([0,.2,-.2],[0,-.02,-.34],.08,.03,i,.1)],s=[Q([0,0,0],[.23,.23,.24],i),Q([.13,-.05,.1],[.11,.1,.12],t,.05,{ck:3}),Q([-.13,-.05,.1],[.11,.1,.12],t,.05,{ck:3}),ae([0,.15,.06],[0,.34,-.1],.1,.02,e,.06,{ck:3}),ae([0,.2,-.06],[0,.26,-.26],.08,.02,e,.06,{ck:3})];return ui({name:"wood",h:1.05,body:n,head:s,headAt:[0,.92,.05],headPaint:hi(s,[.8,-.42,.62],.07),face:{eye:[.52,.1,.85],er:.045},bodyPaint:(r,o,a,c)=>{},limbs(r,o,a,c){r("wing",[.23,.56,0],[Q([.05,-.14,-.04],[.05,.23,.13],i,.04,{rz:.18}),Q([.09,-.12,-.02],[.025,.05,.08],t,.02,{ck:4}),Q([.075,-.22,-.03],[.025,.035,.07],t,.02,{ck:4})]),r("leg",[.09,.1,.05],[ae([0,0,0],[0,-.07,.02],.024,.024,"#c98a4a"),Q([0,-.08,.06],[.05,.02,.08],"#c98a4a")]),mh(o,c,[0,-.01,.22],.055,.27,"#e9b64c")}})},owl(){let i="#9a7bb8",t="#fbeede",e="#7a5a9c",n=[Q([0,.42,0],[.36,.42,.33],i),Q([0,.36,.1],[.27,.33,.27],t,.06,{ck:3})],s=[Q([0,0,0],[.35,.29,.29],i),Q([.13,-.01,.13],[.17,.17,.15],t,.05,{ck:4}),Q([-.13,-.01,.13],[.17,.17,.15],t,.05,{ck:4}),ae([.2,.18,.02],[.31,.4,-.02],.09,.015,e,.06,{ck:2}),ae([-.2,.18,.02],[-.31,.4,-.02],.09,.015,e,.06,{ck:2})];return ui({name:"owl",h:1.15,body:n,head:s,headAt:[0,.93,.04],headPaint:hi(s,[.72,-.38,.72],.08),bodyPaint:(r,o,a,c)=>{if(a>.12){let l=Math.sin(o*34)*Math.cos(r*26+Math.floor(o*5.4)%2*1.57);Ge(c,"#d9b9d8",ne(.25,.7,l)*.7*ne(.12,.2,a))}},face:{eye:[.47,.02,.9],er:.075},limbs(r,o,a,c){r("wing",[.33,.58,0],[Q([.04,-.18,-.02],[.06,.28,.16],e,.04,{rz:.14})]),r("leg",[.12,.06,.12],[Q([0,-.03,.05],[.07,.035,.1],"#f3a02c")]),mh(o,c,[0,-.07,.27],.05,.08,"#f3a02c",.5)}})},frog(){let i="#6cc24a",t="#f4f7c9",e=[Q([0,.32,0],[.36,.33,.31],i),Q([0,.27,.1],[.28,.27,.24],t,.05,{ck:3})],n=[Q([0,0,0],[.4,.27,.31],i),Q([0,-.12,.07],[.33,.14,.25],t,.04,{ck:4}),Q([.21,.22,.06],[.125,.13,.12],i,.07),Q([-.21,.22,.06],[.125,.13,.12],i,.07)],s=ui({name:"frog",h:.95,mat:ma().skin,body:e,head:n,headAt:[0,.7,.05],headPaint:hi(n,[.85,-.22,.6],.09,"#ff9d7a",.7),face:{eye:[.21,.235,.19],er:.078,mouth:[0,-.22,1],mr:.11},limbs(r,o,a){r("arm",[.3,.42,.08],[ae([0,0,0],[.1,-.22,.06],.065,.05,i),Q([.11,-.26,.09],[.07,.045,.075],"#8fd66b",.04)]),r("leg",[.24,.14,.04],[Q([.08,.02,-.02],[.16,.15,.2],i),Q([.13,-.1,.16],[.12,.045,.17],"#8fd66b",.05)]);let c=gn(Vr(),fe({vc:!1,color:"#fbf6cf",key:"plain",fuzz:.1}),[0,.5,.22]);c.scale.setScalar(.01),o.q.add(c),o.throat=c}});return s.head.eyes.forEach((r,o)=>{r.position.set(o?.215:-.215,.235,.165),r.quaternion.setFromUnitVectors(new L(0,0,1),new L(o?.22:-.22,.06,1).normalize()),s.head.joy[o].position.copy(r.position).add(new L(0,0,.03)),s.head.joy[o].quaternion.copy(r.quaternion)}),s},acorn(){let i="#d9793a",t="#ffeccf",e="#b85a26",n=[Q([0,.35,0],[.25,.34,.24],i),Q([0,.33,.1],[.18,.27,.18],t,.05,{ck:3})],s=[Q([0,0,0],[.29,.25,.26],i),Q([.12,-.09,.1],[.15,.12,.15],t,.05,{ck:3}),Q([-.12,-.09,.1],[.15,.12,.15],t,.05,{ck:3}),ae([.17,.16,-.02],[.23,.36,-.03],.085,.03,e,.05,{ck:2}),ae([-.17,.16,-.02],[-.23,.36,-.03],.085,.03,e,.05,{ck:2})];return ui({name:"acorn",h:1,body:n,head:s,headAt:[0,.84,.05],headPaint:hi(s,[.8,-.35,.62],.085),face:{eye:[.52,.06,.85],er:.058,nose:[0,-.12,1],nr:.035,mouth:[0,-.36,1],mr:.045},limbs(r,o,a){r("arm",[.2,.52,.08],[ae([0,0,0],[.05,-.17,.1],.06,.05,i)]),r("leg",[.14,.1,.06],[Q([.02,.02,0],[.11,.12,.15],i),Q([.02,-.07,.1],[.075,.035,.12],e,.05)]);let c=["#c4652c","#e58c48"],l=[ae([0,0,0],[0,.1,-.26],.08,.15,e,.1),ae([0,.1,-.26],[0,.52,-.36],.15,.23,i,.12),Q([0,.82,-.27],[.19,.23,.22],i,.16),Q([0,.92,-.08],[.12,.12,.13],"#f0a765",.14)];o.tail=or(o.q,[0,.16,-.14],Sn(l,.05,(u,h,f,d)=>Ge(d,"#f3b67c",ne(.05,.16,Math.abs(u))*0+ne(.7,1,h)*.3)),a.fur)}})},leaf(){let i="#ffe9cc",t="#8a6148",e=[Q([0,.31,0],[.31,.32,.31],i),Q([0,.37,-.1],[.33,.35,.3],t,.04,{ck:5})],n=[Q([0,0,0],[.27,.235,.25],i),ae([0,-.05,.16],[0,-.045,.33],.115,.05,i,.08),Q([0,.07,-.09],[.3,.27,.25],t,.03,{ck:5}),Q([.2,.14,.06],[.07,.075,.045],"#c89878",.03),Q([-.2,.14,.06],[.07,.075,.045],"#c89878",.03)];return ui({name:"leaf",h:.85,body:e,head:n,headAt:[0,.67,.08],headPaint:hi(n,[.68,-.28,.75],.08),face:{eye:[.42,.04,.9],er:.052,nose:[0,-.11,1],nr:.04,mouth:[0,-.5,1],mr:.045},limbs(s,r,o,a){s("arm",[.24,.4,.13],[ae([0,0,0],[.04,-.12,.1],.055,.05,i)]),s("leg",[.14,.07,.1],[Q([0,-.02,.05],[.08,.055,.12],"#e8c39c")]);let c=ys("spine",()=>{let u=new Nr(.045,.24,5,1);return u.translate(0,.1,0),h_(u,(h,f)=>f>.1?"#e9cda4":"#6d4a38")}),l=(u,h,f,d,m)=>{let x=new Ks(c,fe({key:"spine",fuzz:.1}),d),g=new ue,p=new fn,v=0;for(let y=0;y<d*3&&v<d;y++){let _=1-(y+.5)/(d*1.5)*2,R=y*2.39996,T=Math.sqrt(Math.max(0,1-_*_)),C=new L(Math.cos(R)*T,_,Math.sin(R)*T);if(!m(C))continue;p.setFromUnitVectors(new L(0,1,0),C.clone().add(new L(0,.1,-.35)).normalize());let I=.8+y*7%5*.09;g.compose(new L(h[0]+C.x*f[0],h[1]+C.y*f[1],h[2]+C.z*f[2]),p,new L(I,I,I)),x.setMatrixAt(v++,g)}x.count=v,x.castShadow=!0,x.receiveShadow=!0,u.add(x)};l(r.q,[0,.37,-.1],[.3,.32,.27],90,u=>u.z<.25&&u.y>-.6),l(a,[0,.07,-.09],[.27,.24,.22],70,u=>u.z<.42&&u.y>-.3)}})},drop(){let i="#8a6550",t="#f6dfc2",e=[Q([0,.4,0],[.26,.42,.24],i),Q([0,.38,.1],[.18,.35,.17],t,.06,{ck:3})],n=[Q([0,0,0],[.29,.23,.25],i),Q([.08,-.08,.15],[.12,.095,.13],t,.05,{ck:3}),Q([-.08,-.08,.15],[.12,.095,.13],t,.05,{ck:3}),Q([.23,.13,-.02],[.07,.07,.045],"#76523f",.03),Q([-.23,.13,-.02],[.07,.07,.045],"#76523f",.03)];return ui({name:"drop",h:1.1,body:e,head:n,headAt:[0,.97,.05],headPaint:hi(n,[.78,-.25,.66],.08),face:{eye:[.5,.16,.86],er:.05,nose:[0,.02,1],nr:.055,mouth:[0,-.42,1],mr:.05},limbs(s,r,o,a){s("arm",[.2,.62,.07],[ae([0,0,0],[.07,-.24,.08],.065,.055,i)]),s("leg",[.13,.08,.05],[Q([.02,0,.02],[.1,.1,.12],i),Q([.03,-.05,.12],[.085,.03,.12],"#76523f",.05)]),r.tail=or(r.q,[0,.14,-.16],Sn([ae([0,0,0],[0,-.05,-.32],.12,.07,i),ae([0,-.05,-.32],[0,.06,-.56],.07,.03,"#76523f")],.045),o.fur);let c=ys("wk",()=>new ti(.005,.003,.2,4));for(let l of[-1,1])for(let u=0;u<3;u++){let h=gn(c,o.white,[l*.25,-.09+u*.025-.02,.2]);h.rotation.set(0,l*.5,1.57+l*(u-1)*.16),h.castShadow=!1,a.add(h)}}})},bell(){let i="#fff0e6",t="#ffb3b8",e=[Q([0,.36,0],[.27,.35,.26],i),Q([0,.23,-.26],[.12,.12,.12],"#ffffff",.05)],n=[Q([0,0,0],[.3,.265,.27],i),Q([.09,-.09,.15],[.12,.09,.12],"#ffffff",.06),Q([-.09,-.09,.15],[.12,.09,.12],"#ffffff",.06)];return ui({name:"bell",h:1.05,body:e,head:n,headAt:[0,.87,.04],headPaint:hi(n,[.76,-.28,.7],.095,"#ff9aa0",.85),bodyPaint:(s,r,o,a)=>Ge(a,"#ffe0d6",ne(.35,.05,r)*.5),face:{eye:[.52,.06,.86],er:.062,nose:[0,-.1,1],nr:.034,mouth:[0,-.36,1],mr:.045},limbs(s,r,o,a){s("arm",[.21,.54,.09],[ae([0,0,0],[.05,-.18,.1],.065,.058,i)]),s("leg",[.14,.1,.07],[Q([.02,.02,-.02],[.12,.12,.15],i),Q([.02,-.06,.13],[.08,.045,.16],i,.05)]),r.ears=[-1,1].map(c=>{let l=[ae([0,0,0],[.06*c,.5,-.03],.085,.075,i),ae([.005*c,.06,.07],[.06*c,.46,.035],.045,.042,t,.02,{ck:5})],u=or(a,[.12*c,.2,-.02],Sn(l,.038),o.fur);return u.userData.s=c,u})}})},bear(){let i="#a8683c",t="#f7ddb4",e="#8a5230",n=[Q([0,.95,0],[.92,.95,.82],i,.1),Q([0,.86,.3],[.68,.74,.58],t,.1,{ck:4})],s=[Q([0,0,0],[.72,.62,.6],i),Q([.52,.48,-.02],[.23,.23,.14],i,.08),Q([-.52,.48,-.02],[.23,.23,.14],i,.08),Q([.52,.48,.1],[.14,.14,.07],"#e7a877",.02,{ck:5}),Q([-.52,.48,.1],[.14,.14,.07],"#e7a877",.02,{ck:5}),Q([0,-.14,.5],[.32,.24,.24],t,.08,{ck:4})];return ui({name:"bear",h:2.7,cell:.11,hcell:.09,lcell:.085,body:n,head:s,headAt:[0,2.12,.16],headPaint:hi(s,[.78,-.2,.66],.2,"#ff9a72",.6),face:{eye:[.42,.14,.9],er:.075,nose:[0,-.02,1],nr:.1,mouth:[0,-.36,1],mr:.1},limbs(r,o,a,c){r("arm",[.78,1.42,.12],[ae([0,0,0],[.22,-.56,.2],.25,.21,i,.1),Q([.24,-.64,.24],[.23,.2,.22],e,.08)]),r("leg",[.5,.28,.42],[ae([0,0,-.1],[.12,-.04,.42],.27,.25,i,.1),Q([.13,.02,.62],[.24,.27,.13],e,.08),Q([.13,.02,.73],[.13,.14,.05],"#e7a877",.03,{ck:5})]);let l=gn(ys("bub",()=>new Dn(1,24,18)),dn({transparent:!0,v:"varying vec3 n,v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=normalize(mat3(modelMatrix)*normal); v=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }",f:`varying vec3 n,v; void main(){ float f=pow(1.-abs(dot(n,v)),2.); float h=smoothstep(.93,.97,dot(normalize(n),normalize(v+vec3(-.5,.8,0.)))); vec3 c=mix(vec3(.7,.93,1.),vec3(1.,.82,.95),n.y*.5+.5); gl_FragColor=vec4(c+h,clamp(.16+f*.75+h,0.,1.));
#include <colorspace_fragment>
}`}),[.2,-.2,.72]);l.castShadow=l.receiveShadow=!1,l.scale.setScalar(.001),c.add(l),o.bubble=l}})},girl(){let i="#ffd9bd",t="#6b3f2a",e="#fff0d8",n="#e5482f",s=[ae([0,.62,0],[0,.3,0],.13,.27,"#f6b93b",.08),Q([0,.24,0],[.3,.06,.29],"#fff0d8",.05,{ck:5}),ae([0,.66,0],[0,.62,0],.15,.17,"#fff0d8",.05,{ck:5})],r=[Q([0,0,0],[.285,.265,.265],i),Q([0,.06,-.07],[.315,.28,.27],t,.03,{ck:6}),Q([0,.2,.1],[.27,.1,.2],t,.04,{ck:6}),Q([.255,-.05,.06],[.055,.17,.1],t,.04,{ck:6}),Q([-.255,-.05,.06],[.055,.17,.1],t,.04,{ck:6}),Q([0,-.055,.262],[.022,.018,.02],"#ffc7a8",.03)];return ui({name:"girl",h:1.35,mat:ma().skin,body:s,head:r,cell:.032,hcell:.028,lcell:.03,headAt:[0,.94,.02],headPaint:hi(r,[.62,-.3,.75],.085,"#ff8d86",.8),face:{eye:[.4,-.05,.92],er:.047,mouth:[0,-.42,1],mr:.045},limbs(o,a,c,l){o("arm",[.15,.62,.02],[ae([0,0,0],[.13,-.17,.05],.06,.07,"#f6b93b"),Q([.145,-.2,.06],[.05,.05,.05],i,.02,{ck:5})]),o("leg",[.1,.26,0],[ae([0,0,0],[0,-.12,0],.055,.05,i),ae([0,-.13,0],[0,-.19,.005],.075,.075,"#d8432f",.03,{ck:6}),Q([0,-.22,.05],[.08,.05,.12],"#d8432f",.05)]);let u=[Q([0,.1,0],[.44,.27,.43],n,.05),Q([0,-.06,0],[.4,.13,.39],e,.05,{ck:5})],h=[[0,1,.15,.1],[.7,.62,.5,.085],[-.72,.6,.42,.09],[.05,.55,.95,.075],[-.35,.75,-.6,.09],[.55,.7,-.55,.08],[-.95,.32,-.1,.06],[.98,.3,.05,.065]].map(([_,R,T,C])=>[nr(u,[0,.1,0],[_,R,T]),C]),f=(_,R)=>pn(_,(T,C,I)=>{let b=Ft(R).slice(),M=.72+.28*ne(-.12,.16,C);return b.map(E=>E*M)}),d=(_,R,T)=>new Dn(1,R,T).scale(..._),m=new fn,x=new L(0,0,1),g=or(l,[0,.25,-.03],Qi([f(d([.44,.27,.43],40,26).translate(0,.1,0),n),f(d([.405,.125,.395],36,14).translate(0,-.055,0),e),...h.map(([_,R])=>{let T=new L(_[0]/.1936,(_[1]-.1)/.0729,_[2]/.1849).normalize();return f(d([R*1.02,R*.92,R*.26],18,10).applyQuaternion(m.setFromUnitVectors(x,T)).translate(_[0],_[1],_[2]),"#fff6e6")})]),c.skin);g.rotation.x=-.13,a.hat=g;for(let _ of[-1,1]){let R=or(l,[.25*_,-.16,-.02],Sn([Q([.03*_,-.03,0],[.065,.075,.065],t,.02),Q([.045*_,-.13,.005],[.06,.07,.06],t,.02),Q([.055*_,-.21,.01],[.035,.035,.035],"#e5482f",.01,{ck:6}),Q([.06*_,-.27,.01],[.045,.05,.045],t,.02)],.03),c.skin);R.userData.s=_,(a.braids=a.braids||[]).push(R)}let p=new _e;p.position.set(.15,-.2,.08);let v=gn(ys("stick",()=>new ti(.012,.02,.42,6).translate(0,.21,0)),fe({vc:!1,color:"#8a5a34",key:"plain",fuzz:.1}));p.add(v);let y=gn(Vr(),fe({vc:!1,color:"#ffe48a",key:"tip",post:"outgoingLight=mix(outgoingLight,vec3(1.,.86,.42),.65);"}),[0,.45,0]);y.scale.setScalar(.045),p.add(y),p.rotation.set(1.1,0,-.35),a.parts.arm[1].add(p),a.wand=p,a.tip=y}})}};function h_(i,t){let e=i.attributes.position,n=new Float32Array(e.count*3);for(let s=0;s<e.count;s++)n.set(Ft(t(e.getX(s),e.getY(s),e.getZ(s))),s*3);return i.setAttribute("color",new Kt(n,3)),i}function mh(i,t,e,n,s,r="#f3a02c",o=0){let a=ys("bk"+n+s,()=>{let f=new Nr(n,s,10);return f.rotateX(Math.PI/2),f.translate(0,0,s/2),f.scale(1,.62,1),f}),c=fe({vc:!1,color:r,key:"plain",fuzz:.1}),l=new _e;l.position.set(...e),l.rotation.x=o;let u=gn(a,c),h=gn(a,c);h.scale.set(.86,.7,.8),u.position.y=n*.12,h.position.y=-n*.2,l.add(u,h),t.add(l),i.beak=[u,h,l]}var wn=["wood","leaf","frog","acorn","drop","bird","bell","owl"],Di=[0,4,7],ri=[7,11,2],Ui=[9,0,4],gh=[4,7,11],fi=[5,9,0],ar=[2,5,9];var Pt=(i,t)=>({pc:i,bass:t}),u_=[[[0,76,2],[2,76,1],[3,77,1],[4,79,2],[6,72,2]],[[0,74,2],[2,74,1],[3,76,1],[4,74,2],[6,67,2]],[[0,72,2],[2,72,1],[3,74,1],[4,76,2],[6,69,2]],[[0,71,2],[2,72,1],[3,71,1],[4,67,4]],[[0,69,2],[2,72,1],[3,69,1],[4,77,2],[6,76,2]],[[0,76,2],[2,74,1],[3,72,1],[4,79,4]],[[0,81,2],[2,79,1],[3,77,1],[4,76,2],[6,74,2]],[[0,74,2],[2,76,1],[3,74,1],[4,71,4]]],f_=[[[0,72,3],[3,74,1],[4,76,4]],[[0,79,3],[3,76,1],[4,72,4]],[[0,72,3],[3,69,1],[4,69,2],[6,72,2]],[[0,74,6],[6,71,2]],[[0,72,3],[3,74,1],[4,76,2],[6,79,2]],[[0,81,3],[3,79,1],[4,76,4]],[[0,77,2],[2,76,1],[3,74,1],[4,72,2],[6,69,2]],[[0,71,2],[2,74,2],[4,74,4]]],d_=[[[0,76,4],[4,72,2],[6,74,2]],[[0,76,4],[4,81,4]],[[0,79,4],[4,76,2],[6,72,2]],[[0,74,6],[6,72,2]],[[0,69,4],[4,72,2],[6,76,2]],[[0,77,3],[3,76,1],[4,72,4]],[[0,74,2],[2,77,2],[4,81,2],[6,77,2]],[[0,79,4],[4,74,4]]],cr=[{bpm:108,swing:.6,key:0,theme:u_,prog:[Pt(Di,48),Pt(ri,47),Pt(Ui,45),Pt(gh,43),Pt(fi,41),Pt(Di,40),Pt(ar,38),Pt(ri,43)],mid:[Pt(Ui,45),Pt(gh,43),Pt(fi,41),Pt(Di,48),Pt(ar,38),Pt(Ui,45),Pt(fi,41),Pt(ri,43)]},{bpm:100,swing:.62,key:-3,theme:f_,prog:[Pt(Ui,45),Pt(Di,48),Pt(fi,41),Pt(ri,43),Pt(Ui,45),Pt(Di,40),Pt(ar,38),Pt(ri,43)],mid:[Pt(fi,41),Pt(ri,43),Pt(gh,40),Pt(Ui,45),Pt(fi,41),Pt(Di,40),Pt(ar,38),Pt(ri,43)]},{bpm:92,swing:.56,key:2,theme:d_,prog:[Pt(Di,48),Pt(Ui,45),Pt(Di,48),Pt(ri,47),Pt(fi,41),Pt(fi,41),Pt(ar,38),Pt(ri,43)],mid:[Pt(Ui,45),Pt(fi,41),Pt(Di,48),Pt(ri,43),Pt(Ui,45),Pt(fi,41),Pt(ar,38),Pt(ri,43)]}],Lf=[0,2,4,7,9],Hr=[...Array(16).keys()],An={wood:{lanes:[79,84,88],fixed:!0,steps:Hr,min:5,max:9,gain:.72,send:.2,call:.5,tpl:[[0,3,4,6,8,11,12,14],[2,3,6,10,11,14],[0,2,3,6,10,12,13,14]]},leaf:{lanes:[0,1,1],fixed:!0,steps:Hr,min:5,max:9,gain:.6,send:.1,call:.55,tpl:[[2,6,10,14,15],[1,2,6,9,10,14],[2,3,6,10,11,14]]},frog:{bass:!0,lanes:[0,1,2],steps:[0,3,4,6,7,8,11,12,14,15],min:4,max:6,gain:.34,send:.1,call:.55,must:[0,8],tpl:[[0,4,8,12],[0,3,6,8,12],[0,6,8,11,14]]},acorn:{lanes:[64,67,72,76,79],steps:Hr,min:5,max:8,gain:.62,send:.16,call:.5,tpl:[[0,2,3,6,8,10,11,14],[0,3,4,7,8,11,12],[2,4,6,10,12,13]]},drop:{lanes:[76,79,84,88,91],steps:Hr,min:4,max:8,gain:.52,send:.34,call:.5,tpl:[[1,3,5,9,11,13],[3,5,7,11,13],[1,2,7,9,10,15]]},bird:{lanes:[86,88,91,93,98],steps:Hr,min:3,max:7,gain:.2,send:.36,call:.4,sing:3,tpl:[[0,2,3,4],[4,6,7,8],[0,3,6,12,14]]},bell:{lanes:[84,88,91,96,100],steps:[0,2,3,4,6,7,8,10,11,12,14,15],min:3,max:6,gain:.36,send:.42,call:.4,tpl:[[4,7,12,14],[2,6,10,14],[7,8,15]]},owl:{lanes:[57,60,64,67,72],steps:[0,2,4,6,8,10,12,14],min:2,max:4,gain:.2,send:.34,call:.5,sing:6,tpl:[[0,4,8],[4,12],[0,6,8,14]]}};function rn(i,t,e){let n=i,s=99;for(let r=-6;r<=6;r++){let o=((i+r)%12+12)%12;(t.pc.includes(o)||e&&Lf.includes(o))&&Math.abs(r)+(r<0?.1:0)<s&&(s=Math.abs(r)+(r<0?.1:0),n=i+r)}return n}function Df(i,t,e,n,s="mix"){let r=An[i],o=Math.max(0,Math.min(r.lanes.length-1,t));if(r.fixed)return r.lanes[o];if(r.bass){let a=e.bass+12,c=a+(e.pc.includes((a+7)%12)?7:e.pc.includes((a+8)%12)?8:9);return[a,c,a+12][o]-(a>57&&o===2?12:0)}return s==="penta"?rn(r.lanes[o],{pc:Lf},0):s==="chroma"?r.lanes[o]+[0,1,-1,2,-2][(n*7+o)%5]:rn(r.lanes[o],e,s==="mix"&&n%2===1)}function xh(i,t,e){let n=An[i].steps,s=-1,r=99;for(let o of n){if(e&&e.has(o))continue;let a=Math.abs(o-t);a=Math.min(a,16-a),a<r&&(r=a,s=o)}return s}function Uf(i,t,e=0){let n=An[i],s=new Map(t),r=[...s.keys()],o=r.length?r.reduce((f,d)=>f+s.get(d),0)/r.length:1,a=n.tpl[e%n.tpl.length],c=-1;r.length&&n.tpl.forEach((f,d)=>{let m=r.filter(x=>f.includes(x)).length*2+(d+e)%n.tpl.length*.1;m>c&&(c=m,a=f)});let l=n.lanes.length-1,u=[0,1,2,1,0,-1,1,0],h=f=>{if(s.has(f))return;let d=n.steps.indexOf(f);s.set(f,Math.max(0,Math.min(l,Math.round(o+(n.bass?f%8?1:-9:u[(d+e)%8])))))};for(let f of n.must||[])s.has(f)||s.set(f,0);for(let f of a)s.size<n.min&&h(f);for(let f of n.steps)s.size<n.min&&!s.has((f+15)%16)&&h(f);return s}var xa={bird:"#5fc0ff",wood:"#ff6a4d",owl:"#bd93ff",frog:"#86e84f",acorn:"#ffa23a",leaf:"#ffd34a",drop:"#4fe6dc",bell:"#ff98cf",bear:"#ffb066",girl:"#fff0b0"},Nf={},Gr=i=>Nf[i]||(Nf[i]=new At(xa[i]||i)),Wr=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,Xr=class{constructor(t,e,n){this.n=e,this.i=0,this.a={},this.lo=1e9,this.hi=-1;for(let[s,r]of Object.entries(n)){let o=t.isInstancedBufferGeometry?new Js(new Float32Array(e*r),r):new Kt(new Float32Array(e*r),r);o.setUsage(pf),t.setAttribute(s,o),this.a[s]=o}this.a.tm.array.fill(-99)}put(t){let e=this.i;this.i=(e+1)%this.n;for(let n in t){let s=this.a[n];for(let r=0;r<s.itemSize;r++)s.array[e*s.itemSize+r]=t[n][r]}this.lo=Math.min(this.lo,e),this.hi=Math.max(this.hi,e)}flush(){if(!(this.hi<0)){for(let t in this.a){let e=this.a[t];e.clearUpdateRanges(),e.addUpdateRange(this.lo*e.itemSize,(this.hi-this.lo+1)*e.itemSize),e.needsUpdate=!0}this.lo=1e9,this.hi=-1}}},ga=class{constructor(t){let e=new Yt;this.sp=new Xr(e,900,{position:3,vel:3,tm:4,col:3}),this.uS={uS:{value:800}};let n=new gs(e,dn({transparent:!0,add:!0,uniforms:this.uS,v:"attribute vec3 vel,col; attribute vec4 tm; varying vec3 c; varying float k; uniform float uS; void main(){ float a=uT-tm.x, u=a/tm.y; c=col; k=0.; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; } float dr=(1.-exp(-a*2.2))/2.2; vec3 q=position+vel*dr+vec3(sin(a*3.+position.x*9.)*.08*u,-.5*tm.w*a*a,cos(a*2.6+position.z*7.)*.08*u); k=smoothstep(0.,.08,u)*pow(1.-u,1.3); vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(tm.z*(.55+.45*k)*uS/-m.z,220.); }",f:`varying vec3 c; varying float k; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float g=pow(1.-d,2.6)*.55+smoothstep(.34,.1,d); gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.3,.0,d)*.7)*g*k*1.25,1.);${Wr}}`}));n.frustumCulled=!1,n.renderOrder=8,t.add(n);let s=new Fr,r=new Ji(1,1,1,2);s.index=r.index,s.setAttribute("position",r.attributes.position),s.setAttribute("uv",r.attributes.uv),s.instanceCount=420,this.bt=new Xr(s,420,{p0:3,vel:3,tm:4,col:3,ax:4});let o=new ge(s,dn({side:2,transparent:!1,v:"attribute vec3 p0,vel,col; attribute vec4 tm,ax; varying vec3 c; varying vec2 u_; varying vec3 w; varying float li,kd; void main(){ float a=uT-tm.x,u=a/tm.y; u_=uv; c=col; kd=ax.w; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float dr=(1.-exp(-a*1.7))/1.7; vec3 q=p0+vel*dr; float fall=tm.w*(a-dr*.85); q+=vec3(sin(a*2.7+p0.x*8.),0.,cos(a*2.2+p0.z*6.))*.22*min(a,1.)*step(ax.w,1.5); q.y-=fall; vec3 s=position*vec3(.62,1.,1.); s.z+=.18*(.25-position.y*position.y); s*=tm.z*smoothstep(0.,.06,u)*smoothstep(1.,.82,u); float t=a*ax.x*4.+ax.y*6.; float ca=cos(t),sa=sin(t),cb=cos(t*.7+ax.z*6.),sb=sin(t*.7+ax.z*6.); s=vec3(s.x*ca-s.y*sa,s.x*sa+s.y*ca,s.z); s=vec3(s.x,s.y*cb-s.z*sb,s.y*sb+s.z*cb); li=.75+.25*sb; w=q+s; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:`varying vec3 c; varying vec2 u_; varying vec3 w; varying float li,kd; void main(){ vec2 q=u_*2.-1.; float e=kd<.5?abs(q.x)-(1.-q.y*q.y)*(.72-.25*q.y):kd<1.5?length(q*vec2(1.05,1.)+vec2(0.,.15*q.x*q.x))-.95+(.35*smoothstep(.75,1.,q.y)*smoothstep(.25,0.,abs(q.x))):length(q)-.8; if(e>0.) discard; vec3 k=c*(uSunC*.75*li+mix(uSkyH,uSkyT,.4)*.6)*(1.-.25*smoothstep(-.25,0.,e)); k+=c*uStageC*uStage.w*.25+c*uStar*.12; gl_FragColor=vec4(air(k,w),1.);${Wr}}`}));o.frustumCulled=!1,t.add(o);let a=new Fr,c=new Ji(2,2);a.index=c.index,a.setAttribute("position",c.attributes.position),a.instanceCount=56,this.rg=new Xr(a,56,{p0:3,tm:4,col:3});let l=new ge(a,dn({transparent:!0,add:!0,side:2,v:"attribute vec3 p0,col; attribute vec4 tm; varying vec3 c; varying vec2 q; varying float u,th; void main(){ u=(uT-tm.x)/tm.y; q=position.xy; c=col; th=tm.w>1.5?.42:1.; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float s=tm.z*(1.-pow(1.-u,2.2)); vec4 m; if(tm.w>.5&&tm.w<1.5){ m=viewMatrix*vec4(p0+vec3(position.x,0.,-position.y)*s,1.); } else { m=viewMatrix*vec4(p0,1.); m.xy+=position.xy*s; } gl_Position=projectionMatrix*m; }",f:`varying vec3 c; varying vec2 q; varying float u,th; void main(){ float d=length(q); float w=mix(.16,.03,u)*th; float g=smoothstep(w,0.,abs(d-(1.-w)))+.10*th*smoothstep(1.,.2,d)*(1.-u); if(d>1.) discard; gl_FragColor=vec4(c*g*pow(1.-u,1.2)*.95,1.);${Wr}}`}));l.frustumCulled=!1,l.renderOrder=7,t.add(l);let u=new Yt,h=150,f=new Float32Array(h*3);for(let m=0;m<h*3;m++)f[m]=Math.random();u.setAttribute("position",new Kt(f,3)),this.uF={uS:this.uS.uS,uC:{value:new L}};let d=new gs(u,dn({transparent:!0,add:!0,uniforms:this.uF,v:"varying float k; varying float s_; uniform float uS; uniform vec3 uC; void main(){ vec3 s=position; float t=uT*.12; vec3 q=vec3(s.x*26.-13.,s.y*4.5+.25,s.z*22.-11.); q+=vec3(sin(t*(1.+s.y)*5.+s.z*30.),sin(t*(1.+s.x)*4.+s.x*40.)*.6,cos(t*(1.+s.z)*4.+s.y*30.))*1.1; q.xz=mod(q.xz-uC.xz+13.,26.)-13.+uC.xz; q.y+=uC.y; s_=s.x; float bl=.5+.5*sin(uT*(1.2+s.x*2.)+s.y*40.); k=mix(.16*uSunC.g,pow(bl,2.)*1.25,uStar)*mix(step(s.z,.5),1.,uStar); vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(mix(.09,.34,uStar)*uS/-m.z,60.); }",f:`varying float k,s_; void main(){ float d=length(gl_PointCoord*2.-1.); if(d>1.) discard; gl_FragColor=vec4(mix(vec3(1.,.95,.75),mix(vec3(.85,1.,.35),vec3(1.,.8,.35),s_),uStar)*k*(pow(1.-d,2.4)*.6+smoothstep(.25,.05,d)),1.);${Wr}}`}));d.frustumCulled=!1,d.renderOrder=6,t.add(d),this.fly=[]}spark(t,e,n=8,s={}){let r=Wt.uT.value,o=e.isColor?e:Gr(e),a=s.speed??1.6;for(let c=0;c<n;c++){let l=Math.random()*6.283,u=Math.random()*2-1,h=Math.sqrt(1-u*u),f=a*(.35+Math.random()*.8);this.sp.put({position:[t.x,t.y,t.z],vel:[Math.cos(l)*h*f+(s.dx||0),u*f+(s.up||0),Math.sin(l)*h*f],tm:[r+(s.delay||0)*Math.random(),(s.life||.9)*(.6+Math.random()*.7),(s.size||.28)*(.5+Math.random()*.8),s.grav??.6],col:[o.r,o.g,o.b]})}}bits(t,e,n,s={}){let r=Wt.uT.value,o=s.speed??2;for(let a=0;a<n;a++){let c=Gr(e[Math.random()*e.length|0]),l=Math.random()*6.283,u=o*(.4+Math.random()*.8),h=Math.random(),f=s.spread||0;this.bt.put({p0:[t.x+(Math.random()-.5)*f,t.y+(Math.random()-.5)*f*(s.sy??.4),t.z+(Math.random()-.5)*f],vel:[Math.cos(l)*u*(s.side??.7),(s.up??1.6)*(.5+h),Math.sin(l)*u*(s.side??.7)],tm:[r+Math.random()*(s.delay||0),(s.life||1.8)*(.7+Math.random()*.6),(s.size||.17)*(.7+Math.random()*.6),s.grav??1.1],col:[c.r,c.g,c.b],ax:[.5+Math.random(),Math.random(),Math.random(),s.kind??0]})}}ring(t,e,n=1.4,s={}){let r=e.isColor?e:Gr(e),o=s.a??1;this.rg.put({p0:[t.x,t.y,t.z],tm:[Wt.uT.value+(s.delay||0),s.life||.9,n,s.flat?1:s.thin?2:0],col:[r.r*o,r.g*o,r.b*o]})}toss(t,e,n,s,r,o=3){this.fly.push({a:t.clone(),to:e,c:Gr(n),t:0,dur:s,done:r,lift:o,e:0})}update(t){this.fly=this.fly.filter(e=>{e.t+=t;let n=Math.min(1,e.t/e.dur),s=e.to(),r=n*n*(3-2*n);if(es.copy(e.a).lerp(s,r),es.y+=Math.sin(Math.PI*r)*e.lift*(1-r*.5),e.e+=t,e.e>.016){e.e=0;let o=Wt.uT.value;this.sp.put({position:[es.x,es.y,es.z],vel:[0,0,0],tm:[o-.05,.5,.62,.3],col:[e.c.r,e.c.g,e.c.b]}),this.sp.put({position:[es.x,es.y,es.z],vel:[Math.random()-.5,Math.random()-.5,Math.random()-.5],tm:[o,.7,.2,.8],col:[e.c.r,e.c.g,e.c.b]})}return n>=1?(e.done&&e.done(s),!1):!0}),this.sp.flush(),this.bt.flush(),this.rg.flush()}},es=new L,qr=class{constructor(t){this.d=new Float32Array(512),this.tex=new ms(this.d,16,8,hn,Hn),this.tex.magFilter=this.tex.minFilter=un,this.on=new Float32Array(128),this.fl=new Float32Array(128),this.grow=0,this.u={S:{value:this.tex},uP:{value:0},uA:{value:0},uB:{value:.34},uR:{value:new Nt(.44,.075)},uC:{value:wn.map(e=>Gr(e))},uL:{value:new Array(8).fill(0)}},this.m=new ge(new Ji(2.5,2.5),dn({transparent:!0,pre:!0,uniforms:this.u,v:"varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",f:`varying vec2 q; uniform sampler2D S; uniform float uP,uA,uB; uniform vec2 uR; uniform vec3 uC[8]; uniform float uL[8];
     void main(){ float r=length(q); if(r>1.25) discard; float a=atan(q.x,-q.y)/6.2831853; vec3 c=vec3(0.); float al=0.; float w=fwidth(r)*1.2+.0015;
      for(int i=0;i<8;i++){ float R_=uR.x+float(i)*uR.y; float d=abs(r-R_); if(d>uR.y) { c+=uC[i]*.012*smoothstep(.2,0.,d); continue; } float line=smoothstep(w,0.,d)*(.035+.30*uL[i]); float has=0.; float st=a*16.+uP; float s0=floor(st+.5); for(int k=-1;k<=1;k++){ float s=mod(s0+float(k),16.); vec4 v=texture2D(S,vec2((s+.5)/16.,(float(i)+.5)/8.)); has+=v.x*.2; if(v.x<=.001) continue; float da=(st-(s0+float(k)))/16.*6.2831853*r; float dd=length(vec2(da,r-R_)); float sz=.038*pow(uR.y/.075,.75)*v.x*(1.+v.y*.9); al=max(al,smoothstep(sz,sz*.6,dd)*.85); c+=uC[i]*(smoothstep(sz,sz*.6,dd)*(.95+v.y*1.4)+exp(-dd*dd/(sz*sz*4.))*(.12+v.y*1.3))+vec3(1.)*smoothstep(sz*.5,0.,dd)*(.18+v.y); } c+=uC[i]*line; }
      float bm=exp(-pow(a*6.2831853*r/.035,2.))*smoothstep(.34,.5,r)*smoothstep(1.12,.95,r); c+=vec3(1.,.9,.6)*bm*.22; c+=vec3(1.,.85,.5)*(smoothstep(w*1.4,0.,abs(r-1.045))*.20+exp(-pow((r-1.045)/.05,2.))*.05);
      float tk=abs(fract(a*16.+uP+.5)-.5); c+=vec3(1.,.9,.65)*smoothstep(.045,.0,tk)*smoothstep(.022,.0,abs(r-1.045))*.6; float disc=smoothstep(1.06,1.04,r)*smoothstep(uR.x-uR.y*1.6,uR.x-uR.y*.5,r); al=max(al,disc*uB); c+=vec3(.012,.040,.070)*disc*uB; gl_FragColor=vec4(c*uA,al*uA);${Wr}}`})),this.m.renderOrder=5,this.m.frustumCulled=!1,t.add(this.m),this.m.position.set(0,7.2,0),this.m.scale.setScalar(2.5)}slot(t,e){let n=wn.indexOf(t);return()=>{let s=this.u.uR.value.x+n*this.u.uR.value.y,r=(e-this.u.uP.value)/16*6.2831853;return new L(Math.sin(r)*s,-Math.cos(r)*s,0).applyMatrix4(this.m.matrixWorld)}}set(t,e,n){this.on[wn.indexOf(t)*16+e]=n}sync(t,e){for(let n=0;n<16;n++)this.set(t,n,e.has(n)?1:0)}hit(t,e){let n=wn.indexOf(t)*16+e;this.on[n]&&(this.fl[n]=1)}clear(){this.on.fill(0)}update(t,e){this.u.uP.value=e%16;for(let n=0;n<128;n++)this.fl[n]*=Math.exp(-t*5.5),this.d[n*4]+=(this.on[n]-this.d[n*4])*Math.min(1,t*9),this.d[n*4+1]=this.fl[n];for(let n=0;n<8;n++){let s=0;for(let o=0;o<16;o++)s=Math.max(s,this.on[n*16+o]);let r=this.u.uL.value;r[n]+=(s-r[n])*Math.min(1,t*3)}this.tex.needsUpdate=!0}};var Zt=(i,t,e,n)=>{let s=new ge(i,t);return s.castShadow=s.receiveShadow=!0,e&&s.position.set(...e),n&&n.add(s),s},Ff,Ni=()=>Ff||(Ff={solid:fe({key:"solid",fuzz:.12}),leaf:fe({leaf:1,double:1,sway:"(position.y*.1+.1)",key:"pleaf"}),bark:fe({key:"pbark",frag:"diffuseColor.rgb*=.75+.5*texture2D(uNoise,vec2(vWP.x*.9+vWP.z*.9,vWP.y*.22)).g;"}),dark:fe({vc:!1,color:"#2a1712",key:"pplain"}),petal:fe({leaf:1,double:1,key:"petal",fuzz:.3}),glow:fe({key:"pglow",leaf:1,double:1,fuzz:.35,post:"outgoingLight+=diffuseColor.rgb*(.10+uStar*.5);"})});function _h(i,t,e,n,s){let r=[],o=[],a=[],c=[],l=Ft(i[0]),u=Ft(i[1]),h=Math.min(.62,2.35/t);for(let x=0;x<t;x++){let g=x/t*6.283,p=Math.cos(g),v=Math.sin(g);for(let y=0;y<=6;y++)for(let _=-2;_<=2;_++){let R=y/6,T=_/2,C=e*h*Math.pow(Math.sin(Math.PI*Math.min(.93,.1+R*.84)),.62),I=e*(R*(1-.1*T*T*R)-(Math.abs(T)<.1&&y===6?.07:0)),b=n*e*(R*R*.6+T*T*.16*R)+x%2*.02;r.push(p*I-v*C*T,v*I+p*C*T,b),o.push(p*.4-v*T*.4,v*.4+p*T*.4,1);let M=Math.pow(R,.7)*(1-.15*(1-Math.abs(T)));for(let E=0;E<3;E++)a.push(u[E]+(l[E]-u[E])*M);if(y&&_>-2){let E=r.length/3-1;c.push(E,E-1,E-5,E-1,E-6,E-5)}}}let f=new Yt,d=(x,g)=>new Kt(new Float32Array(x),g);f.setAttribute("position",d(r,3)),f.setAttribute("normal",d(o,3)),f.setAttribute("color",d(a,3)),f.setIndex(c);let m=pn(new Dn(e*.2,10,8).scale(1,1,.7),(x,g,p)=>{let v=Ft(s).slice();return Ge(v,"#e8862c",ne(.1,-.1,p/e)),v});return m.translate(0,0,e*.06),Qi([f,m])}function vh(i,t,e,n,s){let r=[],o=[],a=[],c=[],l=Ft(n),u=Ft(s);for(let d=0;d<=9;d++){let m=d/9,x=t*Math.sin(Math.PI*Math.pow(m*.92+.06,.62)),g=i*(m-e*.35*m*m),p=i*e*m*m;for(let v of[-1,0,1]){r.push(x*v,g,p+(v?.22*x:0)),o.push(v*.4,.3,1);for(let y=0;y<3;y++)a.push((l[y]+(u[y]-l[y])*m)*(v?1:.8))}if(d)for(let v of[0,1]){let y=d*3+v;c.push(y,y-3,y+1,y+1,y-3,y-2)}}let h=new Yt,f=(d,m)=>new Kt(new Float32Array(d),m);return h.setAttribute("position",f(r,3)),h.setAttribute("normal",f(o,3)),h.setAttribute("color",f(a,3)),h.setIndex(c),h}var p_={bird(i,t,e){let n=Ni(),s=[[-1.55,1.15,.45],[-.85,1.8,.55],[0,2.3,.6],[.9,2.7,.55],[1.75,3.2,.4]];Zt(Ze([[-2.3,0,-.2],[-2.15,.6,-.15],[-1.6,1.15,0],[-.8,1.75,.1],[.1,2.2,.1],[1,2.6,.1],[1.8,3.05,.1],[2.3,3.5,0]].map(([a,c,l])=>[a,c,l]),.24,.06,"#8a5c43","#5d3c2c",8,1.6),n.bark,null,i),Zt(Ze([[.1,2.2,.1],[.3,2.8,-.3],[.2,3.5,-.6]],.09,.04,"#8a5c43","#5d3c2c",6,1),n.bark,null,i),Zt(si([[[.35,3.35,-.6],[1.25,.62,.7],300],[[-1.2,2.2,-.55],[.8,.5,.5],170],[[1.9,3.75,-.35],[.7,.45,.5],150],[[-2.35,.95,-.45],[.55,.45,.4],90]],.25,31,"#5aa63f","#d6ec68","#2a7040"),n.leaf,null,i);let r=_h(["#ff8fbe","#fff0f4"],6,.44,.75,"#ffcf4a");s.forEach((a,c)=>{let l=new _e;l.position.set(...a);let u=Zt(r,n.petal,null,l);u.scale.setScalar(1.12-c*.09),u.rotation.set(-.1,.1*(2-c),c*.5),i.add(l),t.push({o:l,m:u,kind:"flower"})});let o=_h(["#ffc1da","#fff6f0"],5,.17,.7,"#ffcf4a");return[[-2,1.35,.1],[-1.25,2.3,-.05],[.45,3.75,-.05],[.95,3.45,-.05],[2.1,3.95,.1],[-.3,3.1,-.1]].forEach((a,c)=>{Zt(o,n.petal,a,i).rotation.set(-.3,(c%3-1)*.5,c)}),{hide:[.42,2.28,-.32],up:.55,land:1,bits:["#ff9cc4","#ffd5e4","#fff3f6"],bk:1}},acorn(i,t,e){let n=Ni(),s=new ti(.42,.46,4.4,18,1).rotateZ(Math.PI/2);Zt(pn(s,(o,a,c)=>{let l=Math.hypot(a,c);return Math.abs(o)>2.19?Math.sin(l*46)>.2?Ft("#e3bb82"):Ft("#cf9f63"):Ft(Math.sin(Math.atan2(a,c)*9+o*1.3)>0?"#8c6040":"#7a5236")}),n.bark,[0,.42+e(0,.3),.3],i);for(let o of[-1,1])Zt(Sn([Q([0,.1,0],[.3,.2,.26],"#8f9288")],.07),n.solid,[o*1.75,e(o*1.75,.72),.75],i);Zt(si([[[-.9,.7,-1.1],[1.2,.8,.7],420],[[1.2,.6,-1.15],[1.05,.75,.65],380],[[.1,.5,-1.4],[.9,.7,.5],240]],.24,33,"#3f8f3a","#bcd84c","#1d6138"),n.leaf,null,i);let r=Sn([Q([0,.3,0],[.27,.32,.27],"#d98a34"),ae([0,.02,0],[0,0,0],.05,.05,"#a5601f",.06),Q([0,.5,0],[.32,.15,.32],"#7a4a26",.02,{ck:5}),ae([0,.6,0],[.05,.74,0],.045,.035,"#6a3f20",.04)],.05,(o,a,c,l,u)=>{a<.42?Ge(l,"#f5b95f",ne(.6,.95,u[0]*-.5+u[2]*.75)*.5):Ge(l,"#5d371b",ne(.2,.8,Math.sin(Math.atan2(o,c)*9+a*30)*Math.sin(a*55))*.45)});for(let o=0;o<5;o++){let a=new _e,c=-1.6+o*.8;a.position.set(c,.83+e(0,.3),.36);let l=1.28-o*.13,u=Zt(r,n.solid,null,a);u.scale.setScalar(l),u.rotation.y=o,i.add(a),t.push({o:a,m:u,kind:"hop",cy:.35*l})}return{hide:[.15,e(0,-.7)-.05,-.62],up:.62,bits:["#e8a040","#b87a30","#ffd070"],bk:0}},frog(i,t,e){let n=Ni(),s=(o,a,c)=>{let l=new js(o,30,.25,5.8),u=l.attributes.position;for(let h=0;h<u.count;h++){let f=u.getX(h),d=u.getY(h),m=Math.hypot(f,d)/o;u.setZ(h,.1*m*m*m+.012*Math.sin(Math.atan2(d,f)*9))}return l.rotateX(-Math.PI/2),l.computeVertexNormals(),pn(l,(h,f,d)=>{let m=Math.atan2(d,h),x=Math.hypot(h,d)/o,g=Ft(a).slice();return Ge(g,c,x*.8),Ge(g,"#e4f29a",ne(.86,1,Math.abs(Math.sin(m*5.5)))*.4*x),g})};[[-1.2,1.15,.82],[.22,1.5,.66],[1.42,.8,.52]].forEach(([o,a,c],l)=>{let u=new _e;u.position.set(o,-.1,a);let h=Zt(s(c,"#3fa04c","#8fd455"),Ni().petal,null,u);h.rotation.y=l*2+1;let f=Zt(_h(l===1?["#fff3f8","#ffc4de"]:["#ff9fc9","#fff0f6"],8,.2-l*.03,1.5,"#ffd24a"),n.petal,[c*.35,.1,-c*.3],h);f.rotation.x=-1.2,i.add(u),t.push({o:u,m:h,kind:"bob",cy:.1,flat:1})}),[[-1.9,-.2,.3],[1.9,-.5,.28],[.95,-1.3,.24]].forEach(([o,a,c])=>Zt(s(c,"#3b9448","#7cc650"),n.petal,[o,-.115,a],i));let r=vh(1.5,.045,.25,"#3f8a45","#a8d860");for(let o=0;o<22;o++){let a=Math.PI*(.95+o/22*1.15),c=Zt(r,n.leaf,[Math.cos(a)*2.35,-.2,Math.sin(a)*2-.1],i);c.rotation.y=o*2.4,c.scale.setScalar(.6+o*7%5*.12)}return{hide:[.05,-.66,-.15],up:.42,bits:["#bdf6f2","#e9ffff"],water:1,bk:1}},wood(i,t,e){let n=Ni(),s=e(0,-.4);Zt(Ze([[0,-.2,0],[.05,.8,0],[-.05,1.8,0],[.05,2.9,0],[.02,3.9,0],[.12,4.5,0]],.82,.55,"#a4765a","#76503b",18,1.5),n.bark,[0,s,-.4],i);let r=Zt(Ze([[0,0,0],[.7,.5,.1],[1.35,1.15,.1],[1.7,1.9,0]],.17,.05,"#96694f","#6d4835",7,1),n.bark,[.35,s+2.7,-.35],i),o=Zt(Ze([[0,0,0],[-.6,.4,.1],[-1.1,1.1,0]],.15,.05,"#96694f","#6d4835",7,1),n.bark,[-.4,s+3.2,-.35],i);Zt(si([[[2,5,-.35],[.85,.6,.7],230],[[-1.5,4.7,-.35],[.8,.6,.65],220],[[.2,5.1,-.4],[.95,.6,.75],260],[[.05,4.42,-.25],[.98,.5,.8],260]],.26,35,"#4b9a3c","#c6e154","#1f6a3a"),n.leaf,[0,s,0],i);let a=pn(new xs(.33,.1,9,26),(l,u)=>Ft("#d8a877")),c=new js(.34,26);[[-.22,1],[.24,1.98],[-.1,2.96]].forEach(([l,u],h)=>{let f=new _e;f.position.set(l,s+u,[.47,.385,.325][h]),f.rotation.set([-.2,-.08,-.06][h],l*.9,0);let d=new _e;Zt(a,n.solid,null,d).scale.set(1,1.1,1),Zt(c,n.dark,[0,0,.015],d).scale.set(1,1.1,1);let x=1.12-h*.1;d.scale.setScalar(x),f.add(d),i.add(f),t.push({o:f,m:d,kind:"thump"})});for(let l=0;l<3;l++)Zt(pn(new Dn(.3,12,6,0,6.3,0,1.6).scale(1,.5,1),(h,f)=>Ft(f>.06?"#e98a4a":"#ffe2b8")),n.solid,[-.72+l*.1,s+.35+l*.28,.1-l*.05],i).scale.setScalar(.8-l*.13);return{hide:[1.28,s+3.55,-.3],up:.32,bits:["#d9a066","#f0c890","#b57a4a"],bk:1,big:1}},drop(i,t,e){let n=Ni();[[-1.42,-.15,.43],[-.76,.38,.4],[0,.6,.37],[.76,.38,.34],[1.42,-.15,.31]].forEach(([r,o,a],c)=>{let l=new _e;l.position.set(r,-.14,o);let u=Zt(Sn([Q([0,.02,0],[a,a*.62,a*.92],["#7f9ab0","#86a8b4","#92b5b6","#a3c2b8","#b9d0be"][c]),Q([a*.3,0,a*.2],[a*.6,a*.42,a*.6],"#8aa4ae",.1)],.06,(h,f,d,m,x)=>{Ge(m,"#e8f4ee",ne(.6,1,x[1])*.45)}),n.solid,null,l);u.rotation.y=c*1.9,i.add(l),t.push({o:l,m:u,kind:"thump",cy:.15})});let s=vh(1.3,.05,.3,"#3f8a45","#a8d860");for(let r=0;r<18;r++){let o=r%2?1:-1,a=Zt(s,n.leaf,[o*(2+r%3*.12),-.15,-1.1+(r>>1)*.2],i);a.rotation.y=r*2.4,a.scale.setScalar(.55+r*7%5*.12)}return{hide:[0,-.92,-.85],up:.5,bits:["#bdf6f2","#e9ffff"],water:1,bk:1}},bell(i,t,e){let n=Ni(),s=e(0,0);Zt(Ze([[-2.1,0,-.25],[-2.05,1.1,-.2],[-1.7,2.2,-.1],[-.95,2.95,0],[0,3.2,.1],[.95,3.08,.15],[1.8,2.7,.2],[2.3,2.3,.2]],.085,.04,"#6db54a","#4d9440",7,1.3),n.solid,[0,s,0],i);let o=[[.02,0],[.17,-.03],[.29,-.16],[.33,-.34],[.31,-.47],[.4,-.6]].reverse().map(u=>new Nt(...u)),a=pn(new Ki(o,24),(u,h,f)=>{let d=Math.atan2(f,u),m=Ft("#fffaf0").slice();return Ge(m,"#ffd7e6",ne(-.35,-.62,h)),Ge(m,"#cfe9b0",ne(-.12,0,h)*.6),m}),c=a.attributes.position;for(let u=0;u<c.count;u++){let h=Math.atan2(c.getZ(u),c.getX(u)),f=c.getY(u),d=1+.1*Math.cos(h*6)*ne(-.42,-.6,f);c.setX(u,c.getX(u)*d),c.setZ(u,c.getZ(u)*d)}a.computeVertexNormals();let l=pn(new Dn(.075,8,8),()=>Ft("#ffc94a"));return[[-1.72,2.1],[-.98,2.85],[-.04,3.12],[.9,3.02],[1.74,2.66]].forEach(([u,h],f)=>{let d=new _e;d.position.set(u+.1,s+h-.02,.2);let m=new _e,x=1.32-f*.13;Zt(a,n.glow,null,m),Zt(l,n.solid,[0,-.55,0],m),m.scale.setScalar(x),d.add(m),i.add(d),t.push({o:d,m,kind:"swing",cy:-.34*x})}),[[-.9,-.5,2.6,-.25,.34],[.55,-.62,2.35,.2,.36],[-.1,-.85,2,0,.4],[1.35,-.45,1.7,.5,.3],[-1.75,-.55,1.6,-.6,.28]].forEach(([u,h,f,d,m])=>{Zt(vh(f,m,.28,"#2f7f42","#96d058"),n.leaf,[u,s-.05,h],i).rotation.set(0,d*1.4,-d*.9)}),{hide:[.12,s-.32,-.72],up:.5,bits:["#fff6e8","#ffd3e6","#e9ffd0"],bk:1}},owl(i,t,e){let n=Ni(),s=e(0,-.8);Zt(Ze([[0,-.3,0],[.05,1,0],[-.05,2.2,0],[.05,3.4,0],[0,4.6,0],[.1,5.4,0]],1.18,.72,"#7d6a78","#544658",20,1.45),n.bark,[0,s,-.8],i);for(let[c,l,u]of[[1,1.9,1.5],[-1,1.7,1.2]])Zt(Ze([[0,0,0],[c*.9,.5,.1],[c*l,u,.1]],.26,.07,"#746072","#4e4152",8,1),n.bark,[c*.4,s+4,-.75],i);Zt(si([[[0,6.1,-.8],[1.7,.95,1.3],520],[[0,5.35,-.6],[1.35,.6,1.05],330],[[2.1,5.5,-.7],[1.1,.75,.95],300],[[-1.95,5.4,-.7],[1.1,.75,.95],300]],.32,37,"#357f56","#93c763","#154a3c"),n.leaf,[0,s,0],i);let r=Zt(pn(new xs(.62,.15,10,30),()=>Ft("#b79aa6")),n.solid,[0,s+3.55,.15],i);r.scale.set(1,1.12,1),r.rotation.x=-.09;let o=Zt(new js(.66,30),n.dark,[0,s+3.55,.13],i);o.scale.set(1,1.12,1),o.rotation.x=-.09;let a=pn(new Dn(.5,22,9,0,6.2832,0,1.62).scale(1,.46,.82),(c,l,u)=>{let h=Ft("#7fd9cf").slice();return Ge(h,"#fff4d8",ne(.04,0,l)),Ge(h,"#d2fff0",ne(.12,.22,l)*.7),Ge(h,"#f8ffe8",ne(.6,.9,Math.sin(c*21)*Math.sin(u*19+c*5))*.8*ne(.03,.06,l)),h});return[[-1.22,.72,.1],[-.66,1.18,.42],[0,1.6,.5],[.62,2.02,.36],[1.02,2.5,.05]].forEach(([c,l,u],h)=>{let f=new _e;f.position.set(c,s+l,u);let d=Zt(a,n.glow,null,f),m=1.16-h*.1;d.scale.setScalar(m),d.rotation.y=c*.7,d.rotation.x=.16,i.add(f),t.push({o:f,m:d,kind:"bob",cy:.1})}),{hide:[0,s+2.96,.04],up:.06,sleep:1,bits:["#a8fff0","#fff2c0","#c8b0ff"],glow:1,bk:0,big:1}},leaf(i,t,e){let n=Ni(),s=e(0,-1);Zt(Ze([[0,-.2,0],[.1,.9,0],[-.1,1.9,0],[.15,3,0],[.1,4,0]],.34,.1,"#6e4a3a","#4b3128",10,1.7),n.bark,[-.3,s,-1.2],i),Zt(Ze([[0,0,0],[.7,.6,.1],[1.4,1.4,.1]],.13,.05,"#6e4a3a","#4b3128",6,1),n.bark,[-.2,s+1.9,-1.2],i),Zt(si([[[0,4.5,-1.2],[1.7,1.15,1.35],560],[[1.4,3.7,-1.1],[1,.75,.9],300],[[-1.6,3.8,-1.2],[1.05,.8,.9],300]],.3,39,"#e0572c","#ffc03a","#a5302a"),n.leaf,[0,s,0],i),[[-1.65,.55,.78],[0,.95,.92],[1.6,.6,.7]].forEach(([a,c,l],u)=>{let h=new _e;h.position.set(a,e(a,c)-.02,c);let f=Zt(si([[[0,.12,0],[l,.52*l,l*.85],260],[[l*.2,.1,l*.2],[l*.7,.62*l,l*.6],140]],.27,41+u,["#d8492a","#ef8a2c","#f2b53a"][u],["#ffb03c","#ffdb55","#ffe98a"][u],"#a03a22"),n.leaf,null,h);i.add(h),t.push({o:h,m:f,kind:"puff",cy:.3})});let r=[],o=(a,c)=>{let l=Math.sin(a*127.1+c*311.7)*43758.5453;return l-Math.floor(l)};return Zt(si([[[0,0,0],[2.9,.012,1.9],240]],.22,47,"#d8602c","#ffc640","#d8602c"),n.leaf,[0,e(0,.6)+.035,.5],i).castShadow=!1,{hide:[0,e(0,.3)-.28,.12],up:.42,bits:["#e8562c","#ff9a30","#ffcf45","#c93f2a"],leafy:1,bk:1}}},Yn=["bird","acorn","frog","wood","drop","bell","owl","leaf"];function Of(i,t){let e=Yn.indexOf(i),n=mn[e],s=i==="frog"?13.4:i==="drop"?13.5:14.1,r=We(n,s),o=new _e;o.position.copy(r),o.rotation.y=n,t.add(o);let a=[],c=(h,f)=>{let d=Math.cos(n),m=Math.sin(n);return Ye(r.x+h*d+f*m,r.z-h*m+f*d)},l=p_[i](o,a,c);o.updateMatrixWorld(!0);let u={track:i,phi:n,r:s,g:o,info:l,T:a,hot:0,seen:0,gone:!1};return a.forEach((h,f)=>{h.lane=f,h.hit=9,h.v=0,h.base=h.o.position.clone(),h.bs=h.m.scale.x,h.br=h.m.rotation.clone(),h.wp=h.o.localToWorld(new L(0,h.cy||0,0)),h.glow=0}),u.world=(h,f,d)=>o.localToWorld(new L(h,f,d)),u.hide=u.world(...l.hide),u.tap=h=>{a[h].hit=0},u.update=(h,f,d)=>{for(let m of a){m.hit+=h;let x=m.hit,g=Math.exp(-x*5),p=Math.sin(x*24)*g,v=m.m;m.glow*=Math.exp(-h*4);let y=u.gone?0:.03*Math.sin(f*Math.PI+m.lane*1.1);switch(m.kind){case"flower":v.scale.setScalar(m.bs*(1+y+p*.45)),v.rotation.z=m.br.z+x*g*5;break;case"hop":m.o.position.y=m.base.y+(x<.55?Math.sin(Math.PI*x/.55)*.95:x<.85?Math.sin(Math.PI*(x-.55)/.3)*.2:0),v.rotation.x=x<.55?x/.55*6.283:0,v.scale.set(m.bs*(1+y),m.bs*(1+y+(x>.55?-Math.sin((x-.55)*24)*Math.exp(-(x-.55)*8)*.25:.12*(x<.55))),m.bs*(1+y));break;case"bob":m.o.position.y=m.base.y-Math.sin(x*11)*Math.exp(-x*3.4)*.17+y*.4,v.rotation.z=m.br.z+Math.sin(x*9+1)*Math.exp(-x*3)*.16,v.scale.setScalar(m.bs*(1+p*.16));break;case"thump":v.scale.set(m.bs*(1+p*.3+y*.7),m.bs*(1-p*.2+y*.7),m.bs*(1+p*.3));break;case"swing":v.rotation.z=Math.sin(x*9)*Math.exp(-x*1.9)*.75+Math.sin(f*Math.PI+m.lane*.8)*.07,v.scale.setScalar(m.bs*(1+p*.14));break;case"puff":v.scale.set(m.bs*(1+p*.35+y),m.bs*(1-p*.5+y),m.bs*(1+p*.35+y));break}}},u}var{mtof:Yr}=uh,_a=(i,t,e)=>i<t?t:i>e?e:i,m_=.14,va=class{constructor(t,e={}){this.ctx=t,this.opt=e,this.now=e.now||(()=>t.currentTime),this.bufs=new Map,this.events=[],this.rule=e.rule||"mix",this.ct=e.toCtx||(d=>d),this.where=e.where||(()=>({pan:0,gain:1}));let n=t,s=d=>{let m=n.createGain();return m.gain.value=d,m};this.out=s(1),this.bus=s(.66),this.wet=s(.5);let r=n.createDynamicsCompressor();Object.entries({threshold:-15,knee:12,ratio:3,attack:.006,release:.16}).forEach(([d,m])=>r[d].value=m);let o=n.createWaveShaper(),a=1024,c=new Float32Array(a);for(let d=0;d<a;d++){let m=d/(a-1)*2-1,x=Math.abs(m);c[d]=Math.sign(m)*(x<.7?x:.7+.27*Math.tanh((x-.7)/.27))}o.curve=c;let l=n.createConvolver(),u=ch(),h=n.createBuffer(2,u[0].length,44100);h.copyToChannel(u[0],0),h.copyToChannel(u[1],1),l.buffer=h;let f=n.createBiquadFilter();f.type="highpass",f.frequency.value=180,f.Q.value=.5,this.wet.connect(f).connect(l).connect(this.bus),this.bus.connect(r).connect(o).connect(this.out).connect(n.destination),this.tr={};for(let d of[...wn,"pad","hum","bear","amb","fx","near"]){let m=An[d]||{gain:1,send:{pad:.3,hum:.32,bear:.1,amb:.08,fx:.35,near:.12}[d]},x=s(1),g=s(1),p=n.createStereoPanner(),v=s(m.send);x.connect(g).connect(p).connect(this.bus),g.connect(v).connect(this.wet),this.tr[d]={inp:x,duck:g,pan:p,send:v,level:m.gain}}this.setMood(e.mood||0),this.pat=new Map,this.order=[],this.rec=new Map,this.times=[],this.stepN=0,this.nextT=0,this.scene="walk",this.barIn=0,this.lift=0,this.walking=!1,this.idle=new Set(wn),this.callI=0,this.solo=null,this.queue=[],this.fills=[],this.lastGliss=0,this.started=!1,this.padUntil=0}setMood(t){this.moodI=t%cr.length,this.mood=cr[this.moodI]}get beat(){return 60/this.mood.bpm}buf(t){let e=this.bufs.get(t);if(e)return e;let[n,s,r]=t.split(":"),o=+s,a=Yr(o),c,l=u=>u.map(h=>Yr(h));switch(n){case"wood":c=Bl(a);break;case"leaf":c=fa(o,+r||2);break;case"frog":c=Hl(a,+r);break;case"acorn":c=Wl(a);break;case"drop":c=ql(a);break;case"bird":c=Zl(a,+r);break;case"bell":c=Jl(a);break;case"owl":c=Br(a,[.3,.52,1][+r]);break;case"choir":c=nh(a,r,this.barLen()+.55);break;case"hum":c=ih(a,[.3,.55,1.05][+r]);break;case"drum":c=Ql(o);break;case"snore":c=th(o);break;case"yawn":c=eh();break;case"step":c=sh(o);break;case"clap":c=rh(o);break;case"shimmer":c=oh();break;case"swell":c=ah();break;case"wind":c=lh();break;case"stream":c=hh();break;case"call":c={wood:()=>Vl(784),leaf:()=>fa(2),frog:()=>Gl(Yr(60)),acorn:()=>Xl(l([72,67,64,67])),drop:()=>Yl(l([79,84,76,88,84])),bird:()=>$l(Yr(86)),bell:()=>Kl(l([84,88,91,96,100])),owl:()=>jl(Yr(67))}[s]();break}return e=this.ctx.createBuffer(1,c.length,44100),e.copyToChannel(c,0),this.bufs.set(t,e),e}barLen(){return 240/92}warmList(){let t=["snore:0","snore:1","step:0","step:1",...wn.map(s=>"call:"+s)],e=s=>s;for(let s of[79,84,88])t.push("wood:"+s);t.push("leaf:0","leaf:1");let n=(s,r)=>{let o=[];for(let a=s;a<=r;a++)[0,2,4,5,7,9,11].includes(a%12)&&o.push(a);return o};for(let s of n(60,81))t.push("acorn:"+s);for(let s of n(74,93))t.push("drop:"+s);for(let s of n(83,98))t.push(`bird:${s}:0`,`bird:${s}:1`);for(let s of n(79,100))t.push("bell:"+s);for(let s of n(50,60))t.push(`frog:${s}:0`);for(let s of n(57,72))t.push(`owl:${s}:1`,`owl:${s}:2`);for(let s of n(52,69))t.push(`choir:${s}:u`);for(let s of n(67,81))t.push(`hum:${s}:0`,`hum:${s}:1`);t.push("yawn","drum:0","drum:1","drum:2","clap:0","clap:1","clap:2","shimmer","swell");for(let s of n(38,48))t.push(`frog:${s}:0`);for(let s of n(55,72))t.push(`choir:${s}:a`);return t}play(t,e,n,s=1,{rate:r=1,pan:o=null,stop:a=0,level:c=null}={}){if(s<=0||t!=="fx"&&this.opt.live&&!this.opt.live())return;let l=this.ctx,u=this.tr[t],h=l.createBufferSource(),f=l.createGain();if(h.buffer=this.buf(e),h.playbackRate.value=r*(t==="near"||t==="amb"||t==="bear"?1:Math.pow(2,this.mood.key/12)),f.gain.value=s*(c??u.level),h.connect(f),o!==null){let d=l.createStereoPanner();d.pan.value=_a(o,-1,1),f.connect(d).connect(u.inp)}else f.connect(u.inp);return n=Math.max(this.ct(n),l.currentTime),h.start(n),a&&(f.gain.setValueAtTime(s*(c??u.level),n+a),f.gain.linearRampToValueAtTime(0,n+a+.06),h.stop(n+a+.08)),h}emit(t,e,n){this.events.push({t,type:e,...n})}drain(t){if(!this.events.length)return[];let e=[],n=[];for(let s of this.events)(s.t<=t?e:n).push(s);return this.events=n,e.sort((s,r)=>s.t-r.t)}start(t){this.nextT=t,this.started=!0,this.t0=t,this.loop("wind","amb",.05)}brook(t){if(!this.started)return;let e=this.ctx.currentTime;if(!this.bk){if(t<.02)return;this.bk=this.loop("stream","amb",0),this.bkT=0}e<this.bkT||(this.bkT=e+.15,this.bk.gain.setTargetAtTime(t*.11,e,.35))}loop(t,e,n){let s=this.ctx.createBufferSource(),r=this.ctx.createGain();return s.buffer=this.buf(t),s.loop=!0,r.gain.value=n,s.connect(r).connect(this.tr[e].inp),s.start(),r}tick(t=this.now()+m_){if(this.started)for(this.nextT<this.now()-.5&&(this.nextT=this.now()+.05);this.nextT<t;){let e=this.stepN,n=this.nextT;this.times.push(n),this.times.length>64&&this.times.shift(),this.onStep(e,n),this.stepN++,this.nextT=n+this.beat*(e%2?1-this.mood.swing:this.mood.swing)}}pos(t=this.now()){let e=this.times,n=e.length;if(!n)return 0;let s=this.stepN-n,r=n-1;for(;r>0&&e[r]>t;)r--;let o=s+r,a=this.beat*(o%2?1-this.mood.swing:this.mood.swing);return o+_a((t-e[r])/a,0,1)}beatPos(t){let e=this.pos(t),n=Math.floor(e),s=e-n,r=this.mood.swing;return(n>>1)+(n%2?r+s*(1-r):s*r)}tap(t,e,n=0,s=1){let r=-1,o=this.now(),a=this.pos(o),c=this.chordAt(this.stepN-1),l=Math.round(a)%16;if(this.pat.has(t)){let u=this.pat.get(t),h=r=xh(t,a%16);for(u.delete(h),u.set(h,e);u.size>An[t].max;)for(let f of u.keys())if(f!==h&&!(An[t].must||[]).includes(f)){u.delete(f);break}}else{let u=this.rec.get(t);u||this.rec.set(t,u={notes:new Map,t0:o,taps:0}),u.taps++,u.last=o;let h=r=xh(t,a%16,u.notes);u.notes.size<An[t].max&&u.notes.set(h,e),this.idle.delete(t)}return this.voice(t,e,c,l,o,1.15*s,2,n),this.emit(o,"tap",{track:t,lane:e,s:r}),r}voice(t,e,n,s,r,o,a,c=null,l=!1){let u=An[t],h=Df(t,e,n,s,this.rule),f=Math.pow(2,this.lift/12);if(t==="leaf")return this.play(t,`leaf:${e?1:0}`,r,o,{pan:c});u.bass&&l&&(h-=12);let d=t==="bird"?`bird:${h}:${a>=3?1:0}`:t==="owl"?`owl:${h}:${a>=5?2:1}`:t==="frog"?`frog:${h}:0`:`${t}:${h}`;return this.play(t,d,r,o,{rate:u.fixed?1:f,pan:c,stop:t==="bird"&&a>=3&&a<4?this.beat*1.35:0}),h}chordAt(t){let e=Math.floor(t/8);if(this.scene==="finale"){let n=t>>3,s=n-this.finBar;return(s>=9&&s<17?this.mood.mid:this.mood.prog)[((s-1)%8+8)%8]}return this.mood.prog[(e%8+8)%8]}join(t,e,n){let s=this.rec.get(t);if(this.rec.delete(t),this.pat.set(t,Uf(t,s?s.notes:new Map,this.order.length)),this.order.push(t),this.idle.delete(t),!n){this.solo={track:t,until:this.stepN+16},this.duck(t,e,16),this.emit(e,"join",{track:t,n:this.order.length});let r=this.chordAt(this.stepN);[0,1,2,3].forEach(o=>this.play("fx",`bell:${rn(79+o*5,r)}`,e+o*.07,.1+o*.02))}}duck(t,e,n,s=.42){let r=this.ct(e);for(let o of wn){let a=this.tr[o].duck.gain;a.cancelScheduledValues(r),a.setTargetAtTime(o===t?1.22:s,r,.03),a.setTargetAtTime(1,r+n*this.beat/2,.25)}}onStep(t,e){let n=t%8,s=t%16,r=t>>3;n===0&&this.emit(e,"bar",{bar:r}),t%2===0&&this.emit(e,"beat",{b:(t>>1)%4});let o=()=>this.opt.dry?0:(Math.random()-.5)*.006;if(this.scene==="walk"||this.scene==="encore")this.walkStep(t,n,s,r,e,o);else if(this.scene==="finale")this.finaleStep(t,n,s,r-this.finBar,e,o);else if(this.scene==="await"){if(s===0){let a=this.mood.prog[7];a.pc.forEach((c,l)=>this.play("pad",`choir:${rn(57+l*5,a)}:u`,e,.13)),this.awaitN=(this.awaitN||0)+1,this.awaitN>4&&this.cue()}n%4===0&&this.play("fx",`bell:${[79,83,86,91][(t>>2)%4]}`,e,.06)}for(let a of this.fills.splice(0))this.playFill(a,t,e);this.stepHook&&this.stepHook(t,e)}walkStep(t,e,n,s,r,o){let a=this.order.length,c=this.scene==="encore",l=this.mood.prog[s%8];if(e===0)for(let[u,h]of[...this.rec]){let f=this.beat*4;r-h.t0>f*.55&&(r-h.last>this.beat*1.6||h.taps>=8||r-h.t0>f*2.2)&&this.join(u,r)}if(this.solo&&t>=this.solo.until&&(this.solo=null,this.order.length===8&&!c&&!this.hushAt&&(this.hushAt=Math.ceil((t+1)/16)*16+16)),this.hushAt&&t>=this.hushAt)return this.hushAt=0,this.hush(r);if(c||(n===0&&(this.play("bear","snore:0",r,.2,{rate:.9}),this.emit(r,"snore",{k:0})),n===8&&(this.play("bear","snore:1",r,.2),this.emit(r,"snore",{k:1}))),!c&&n===(a<2?4:6)&&!this.solo&&this.idle.size){let u=[...this.idle].map(m=>({k:m,...this.where(m)})).sort((m,x)=>x.gain-m.gain),h=u.filter(m=>m.gain>.2),f=h.length?h:u.slice(0,2),d=f[this.callI++%f.length];this.play(d.k,"call:"+d.k,r,(.35+.65*d.gain)*(An[d.k].call/An[d.k].gain)*(a>3?1.15:.9)*.62,{pan:d.pan}),this.emit(r,"call",{track:d.k})}if(this.loops(t,n,l,r,o,c?.8:1),a>=2&&e===0&&this.pad(l,r,"u",_a(.03+a*.006,0,.08)*(this.solo?.7:1)),a>=4&&!this.solo){let u=s%8;if(a>=6||u<4)for(let[h,f,d]of this.mood.theme[u])h===e&&this.play("hum",`hum:${f}:${d>2?2:d>1?1:0}`,r+o(),.13)}this.walking&&t%2===0&&this.play("near",`step:${(t>>1)%2}`,r,.2)}loops(t,e,n,s,r,o=1,a=!1,c=null){for(let[l,u]of this.pat){if(c&&l!==c)continue;let h=u.get(e);if(h===void 0){l==="leaf"&&this.play("leaf","leaf:0",s,e%2?.22:.34);continue}let f=1;for(;f<8&&!u.has((e+f)%16);)f++;let d=e%8===0?1:e%4===0?.92:e%2===0?.82:.72;this.voice(l,h,n,e,s+r(),d*o,f,null,a),this.emit(s,"note",{track:l,lane:h,s:e})}}pad(t,e,n,s,r=0){let o=Math.pow(2,this.lift/12),a=new Set([52,57,60,64].map(c=>rn(c+r,t)));for(let c of a)this.play("pad",`choir:${c}:${n}`,e-(n==="u"?.05:0),s,{rate:o,stop:this.beat*4+.02})}hush(t){this.scene="hush",this.bus.gain.setTargetAtTime(1.02,this.ct(t+3),.8);for(let o of[...wn,"pad","hum"]){let a=this.tr[o].duck.gain,c=this.ct(t);a.cancelScheduledValues(c),a.setTargetAtTime(1,c,.05)}this.emit(t,"hush",{});let e=this.beat;this.play("bear","snore:0",t+e*1.2,.2,{stop:.55}),this.emit(t+e*1.2,"snore",{k:0}),this.emit(t+e*3,"wake",{}),this.play("bear","yawn",t+e*3.4,.34);let n=t+e*8,s=this.mood.prog[0],r=this.stepN;this.emit(n,"gather",{}),this.stepHook=(o,a)=>{let c=o-r-16;if(!(c<0)){if(c<24){if(c%2===0||c>16){let l=60+[0,4,7,4,5,9,12,9,7,11,14,17,19,17,19,23][Math.min(15,c>>1)];this.play("acorn",`acorn:${l>77?l-12:l}`,a,.4+c*.012)}c%4===2&&this.play("wood","wood:79",a,.35),c===16&&this.play("fx","swell",a,.07)}c===24&&(this.stepHook=null,this.scene="await",this.awaitN=0,this.emit(a,"await",{}))}}}cue(){this.scene==="await"?this.shiftTo():this.scene==="fermata"&&this.finish()}shiftTo(){this.stepN=Math.ceil((this.stepN+1)/16)*16,this.finBar=this.stepN>>3,this.scene="finale",this.nextT=Math.max(this.nextT,this.now()+.03),this.times=[],this.emit(this.nextT,"finale",{}),this.soloQ=[...this.order],this.pick=null,this.lift=0}drums(t,e,n,s,r=1){let o=(a,c)=>{this.play("bear","drum:"+a,n,c*r,{level:1}),this.emit(n,"drum",{i:a})};t===0&&o(0,.62),t===4&&o(0,.54),(t===2||t===6)&&o(1,.34),s&&t===7&&o(0,.32),s&&t===3&&e%2&&o(1,.2),s&&(t===2||t===6)&&(this.play("fx","clap:"+(t>>2),n,.3),this.play("fx","clap:2",n+.012,.2),this.emit(n,"clap",{}))}finaleStep(t,e,n,s,r,o){let a=this.chordAt(t),c=this.beat,l=Math.pow(2,this.lift/12),u=f=>this.mood.theme[f%8],h=(f,d)=>{for(let[m,x,g]of u(f))if(m===e)for(let[p,v,y]of d){let _=v==="h"?rn(x-4,{pc:a.pc}):x+v,R=g>2?2:g>1?1:0;p==="hum"?this.play("hum",`hum:${_}:${R}`,r,y,{rate:l}):p==="bird"?this.play("bird",`bird:${_}:${g>1?1:0}`,r,y,{rate:l,stop:g*c/2}):p==="owl"?this.play("owl",`owl:${_}:${R}`,r,y,{rate:l}):this.play(p,`${p}:${_}`,r,y,{rate:l}),this.emit(r,"lead",{m:x,l:g})}};if(s===0){e===0&&this.emit(r,"section",{name:"drum"});let f={0:.75,2:.55,4:.75,5:.4,6:.6,7:.5};f[e]&&(this.play("bear","drum:"+(e===5||e===7?1:0),r,f[e],{level:1}),this.emit(r,"drum",{i:0}));return}if(s<=8){e===0&&s===1&&(this.emit(r,"section",{name:"A"}),this.play("fx","shimmer",r,.12)),this.drums(e,s,r,s>4),this.bassline(e,a,r),h(s-1,s>4?[["hum",0,.24],["bell",12,.42],["owl","h",.7]]:[["hum",0,.26],["acorn",0,.45]]),e===0&&this.pad(a,r,"u",s>4?.1:.075),this.loops(t,n,a,r,o,s>4?.8:.55);return}if(s<=16){if(e===0){s===9&&this.emit(r,"section",{name:"B"});let m=this.pick||this.soloQ[s-9];if(this.pick){let x=this.soloQ.indexOf(this.pick,s-9);x>s-9&&([this.soloQ[x],this.soloQ[s-9]]=[this.soloQ[s-9],this.soloQ[x]]),this.soloQ[s-9]=this.pick}this.pick=null,this.soloNow=m,this.emit(r,"solo",{track:m}),this.play("bear","drum:0",r,.55,{level:1}),this.emit(r,"drum",{i:0}),this.play("fx","clap:1",r,.25),this.pad(a,r,"u",.075)}e===4&&(this.play("bear","drum:1",r,.34,{level:1}),this.emit(r,"drum",{i:1})),e%2===0&&this.play("leaf","leaf:0",r,.35);let f=this.soloNow,d=this.pat.get(f);if(f&&d){let m=[0,8].map(p=>[...d.keys()].filter(v=>v>=p&&v<p+8).length),x=m[1]>m[0]?8:0,g=d.get(x+e);g===void 0&&m[x>>3]<3&&e%2===0&&(g=[0,2,1,2][e>>1]),g!==void 0&&(this.voice(f,g,a,e,r,1.35,2),this.emit(r,"note",{track:f,lane:g,solo:1}))}(e===0||e===3)&&this.bassline(e===3?4:0,a,r,.8),s===16&&(e===0&&this.play("fx","swell",r,.13),this.play("wood","wood:79",r,.3+e*.07),this.play("wood","wood:79",r+c*.25,.25+e*.07),this.play("bear","drum:2",r,.1+e*.04,{level:1}),this.emit(r,"drum",{i:2}));return}if(s<=24){s===17&&e===0&&(this.lift=2,this.emit(r,"section",{name:"C"}));let f=Math.pow(2,2/12);(s===17||s===21)&&e===0&&this.play("fx","shimmer",r,s===17?.26:.18),this.drums(e,s,r,!0,1.08),this.bassline(e,a,r,1.1);let d=s-17;for(let[m,x,g]of u(d))if(m===e){let p=g>2?2:g>1?1:0;this.play("hum",`hum:${x}:${p}`,r,.26,{rate:f}),this.play("bird",`bird:${x+12}:${g>1?1:0}`,r,.7,{rate:f,stop:g*c/2}),this.play("bell",`bell:${x+12}`,r,.45,{rate:f}),this.play("owl",`owl:${rn(x-4,{pc:a.pc})}:${p}`,r,.85,{rate:f}),this.emit(r,"lead",{m:x,l:g})}e===0&&this.pad(a,r,"a",.12,5),e===0&&this.pad(a,r,"u",.06),this.loops(t,n,a,r,o,.78);return}if(s===25){let f=this.mood.prog[7];e===0&&(this.play("bear","drum:0",r,.6,{level:1}),this.emit(r,"drum",{i:0}),this.pad(f,r,"a",.14,5),this.play("fx","swell",r,.15),this.emit(r,"section",{name:"roll"})),this.play("bear","drum:2",r,.16+e*.035,{level:1}),this.emit(r,"drum",{i:2}),this.play("bell",`bell:${[79,83,86,91,95,91,95,98][e]}`,r,.3+e*.05,{rate:l}),e===7&&(this.scene="fermata",this.fermT=r+c*.6,this.emit(r+c*.5,"fermata",{}),this.stepHook=(d,m)=>{this.scene==="fermata"&&m>this.fermT+5.5&&this.finish()})}}bassline(t,e,n,s=1){let r=Math.pow(2,this.lift/12),o=e.bass+(e.bass<41?12:0);if(t===0&&this.play("frog",`frog:${o}:0`,n,1.05*s,{rate:r}),t===4){let a=rn(o+7,{pc:e.pc});this.play("frog",`frog:${a>57?a-12:a}:0`,n,.8*s,{rate:r})}}finish(){if(this.scene!=="fermata")return;this.scene="end",this.stepHook=null;let t=this.now()+.02,e=Math.pow(2,this.lift/12),n=this.mood.prog[0].pc.includes(0)&&this.moodI!==1?{pc:[0,4,7],bass:48}:{pc:[9,0,4],bass:45};this.emit(t,"finish",{}),this.play("bear","drum:0",t,.85,{level:1}),this.emit(t,"drum",{i:0}),this.play("fx","shimmer",t,.3),this.play("fx","clap:0",t,.4),this.play("fx","clap:2",t+.01,.3);for(let o of new Set([52,57,60,64,67,72].map(a=>rn(a,n))))this.play("pad",`choir:${o}:a`,t,.13,{rate:e});this.play("frog",`frog:${n.bass}:0`,t,1.2,{rate:e}),[60,64,67,72,76].forEach((o,a)=>this.play("acorn",`acorn:${rn(o,n)}`,t+a*.012,.6,{rate:e})),[84,88,91,96,100,103].forEach((o,a)=>this.play("bell",`bell:${rn(o,n)}`,t+a*.06,.55,{rate:e})),this.play("bird",`bird:${rn(96,n)}:1`,t,.5,{rate:e}),this.play("hum",`hum:${rn(79,n)}:2`,t,.24,{rate:e}),this.play("owl",`owl:${rn(67,n)}:2`,t,.7,{rate:e});let s=jt(5),r=t+.5;for(let o=0;o<150;o++){let a=Math.pow(s(),.8)*4.6;this.play("fx","clap:"+o%3,r+a,.16*(1-a/5)*(.5+s()),{pan:s()*1.8-.9,rate:.85+s()*.4})}[["bird",1],["frog",1.7],["owl",2.3],["drop",2.8]].forEach(([o,a])=>this.play(o,"call:"+o,t+a,.5)),this.emit(t+6,"after",{}),this.lift0=t+5.5}encore(t=this.now()+.1){this.lift=0,this.bus.gain.setTargetAtTime(.74,this.ct(t),.6),this.scene="encore",this.stepN=Math.ceil((this.stepN+1)/16)*16,this.nextT=Math.max(this.nextT,t),this.times=[]}reset(t){this.setMood(t),this.pat.clear(),this.order=[],this.rec.clear(),this.idle=new Set(wn),this.scene="walk",this.solo=null,this.hushAt=0,this.lift=0,this.stepHook=null,this.stepN=Math.ceil((this.stepN+1)/16)*16,this.times=[],this.bus.gain.setTargetAtTime(.66,this.ct(this.now()),.5)}cheer(t){this.scene==="finale"&&(this.pick=t),this.fills.push({track:t})}playFill({track:t},e,n){let s=this.chordAt(e),r=An[t].lanes.length,o=this.beat/4;for(let a=0;a<3;a++)this.voice(t,Math.min(r-1,(r>3?1:0)+a),s,0,n+a*o,1.1+a*.1,1),this.emit(n+a*o,"note",{track:t,lane:a,fill:1})}gliss(t,e){let n=this.now(),s=this.beat/4;if(n-this.lastGliss<s*.92)return!1;this.lastGliss=n;let r=this.chordAt(this.stepN-1),o=rn(Math.round(79+_a(t,0,1)*19),r,1);return this.play("fx",`bell:${o}`,n,.15,{pan:e,rate:Math.pow(2,this.lift/12)}),o<90&&this.play("fx",`drop:${o}`,n,.1,{pan:e}),!0}};var{sin:Lt,cos:Tn,abs:on,PI:de,min:xn,max:Je,floor:Un,exp:Nn,hypot:dr,random:Ke}=Math,tn=(i,t,e)=>i<t?t:i>e?e:i,$e=(i,t,e)=>i+(t-i)*e,_n=(i,t,e)=>{let n=tn((e-i)/(t-i),0,1);return n*n*(3-2*n)},Ue=(i,t,e,n)=>i+(t-i)*(1-Nn(-e*n)),Wf=new URLSearchParams(location.search),mr=Wf.has("manual"),Ta=document.getElementById("c"),En=new Jo({canvas:Ta,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:mr});En.toneMapping=Rl;En.toneMappingExposure=1.05;En.shadowMap.enabled=!0;En.shadowMap.type=Al;En.setClearColor("#c9bfd8");var Fi=new Ko,Be=new ln(40,1.4,.1,300),Zn=1,yn=1,ur=xn(devicePixelRatio||1,+Wf.get("dpr")||1.75);function Ih(){Zn=innerWidth,yn=innerHeight,En.setPixelRatio(ur),En.setSize(Zn,yn,!1),Be.aspect=Zn/yn,Be.fov=Zn/yn<1.2?40*xn(1.6,1.25/(Zn/yn)):40,Be.updateProjectionMatrix(),Tt&&(Tt.uS.uS.value=yn*ur/(2*Math.tan(Be.fov*de/360)))}Sf();var di=new pa(Fi,1);di.first();var Tt=new ga(Fi),Oe=new qr(Fi);Ih();addEventListener("resize",Ih);var Xe=null,vt=null,ot=0,ba=0,yh=!1,Mh=0,g_={now:()=>ot};function x_(){let i=window.AudioContext||window.webkitAudioContext;Xe=new i({latencyHint:"interactive"}),vt=new va(Xe,{now:g_.now,toCtx:t=>t-ba,live:()=>mr||Xe.state==="running",where:M_,mood:(vn.rounds||0)%cr.length}),Oe.music=vt}function Qr(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}Xe&&Xe.state!=="running"&&!mr&&Xe.resume().catch(()=>{})}function __(i){if(Xe&&Xe.state==="running"&&!mr){let t=Xe.currentTime;yh||(ba=ot-t,yh=!0,Mh=t);let e=t+ba;ot=t===Mh?ot+xn(i,.02)*.5:Je(ot,e),Mh=t,ot>e+.06&&(ot=e+.06)}else yh=!1,ot+=i,Xe&&(ba=ot-Xe.currentTime)}var Th=()=>Xe&&Xe.state==="running"?tn(Xe.outputLatency||Xe.baseLatency||.01,0,.08):0,w={mode:"title",phi:mn[0]-.2,tphi:mn[0]-.2,dir:1,sdir:1,spd:0,camPhi:mn[0]-.03,n:0,tk:.1,tkT:.1,bloom:.06,round:0,idle:0,near:null,focus:0,sec:"",A0:0,solo:null,stage:0,awaitT:0,base:0,encT:0,flash:0},vn=(()=>{try{return JSON.parse(localStorage.getItem("o01"))||{}}catch{return{}}})();vn.songs=Array.isArray(vn.songs)?vn.songs.filter(i=>i&&i.p).slice(-6):[];var v_=()=>{try{localStorage.setItem("o01",JSON.stringify(vn))}catch{}},ya=new L,y_=()=>vt&&vt.started?vt.beatPos(ot-Th()):ot/.5556,Ea=(i,t)=>We(i,t,dh(i,t)),jr=class{constructor(t){this.name=t,this.e=If[t](),this.p=this.e.root.position,this.yaw=0,this.tyaw=0,this.sing=0,this.joy=0,this.mv=0,this.state="hide",this.peek=0,this.vis=1,this.lookY=0,this.wob=0,this.sc=.92,this.seed=t.length*1.7+t.charCodeAt(0),Fi.add(this.e.root)}face(t,e,n){let s=Jt(t-this.yaw);this.yaw+=s*(1-Nn(-e*n))}pose(t,e,n){let s=this.e,r=s.q,o=t-Un(t),a=this.mv,c=this.sing;this.sing*=Nn(-e*5),this.joy=Je(0,this.joy-e);let l=on(Lt(de*t)),u=a>.05?.13*(l-.55)*a:n*.055*Tn(2*de*(t+.5)),h=a*l*.3+(this.air||0)+c*.13;r.position.y=h,r.scale.set(1-u*.55-c*.05,1+u+c*.12,1-u*.55-c*.05),r.rotation.z=n*.05*Lt(de*t+this.seed)*(1-a)+this.wob*Lt(ot*30)*.1,this.wob*=Nn(-e*6),r.rotation.x=a*.1,s.head.rotation.x=-.3*c+n*.06*Tn(2*de*t)+(this.nod||0),s.head.rotation.z=n*.09*Lt(de*t+this.seed*.3),s.head.rotation.y=Ue(s.head.rotation.y,tn(this.lookY,-.9,.9),7,e),s.blink-=e,s.blink<0&&(s.blink=2+Ke()*3.5);let f=s.blink<.12?.1:1,d=this.joy>0||c>.35,m=this.sleep?1:0;if(s.head.eyes.forEach((y,_)=>{y.scale.y=y.userData.s*(m?.13:f),y.visible=!d||m,s.head.joy[_].visible=d&&!m}),s.head.open){let y=c>.22;s.head.open.visible=y,s.head.smile.visible=!y,y&&(s.head.open.scale.y=(s.head.open.userData.s||=s.head.open.scale.y)*(.5+c))}s.beak&&(s.beak[0].rotation.x=-.5*c,s.beak[1].rotation.x=.6*c);let x=s.parts,g=x.arm,p=x.leg,v=x.wing;p&&p.forEach((y,_)=>{let R=y.userData.s;y.rotation.x=a*Lt(de*t+(R>0?0:de))*.8}),g&&g.forEach(y=>{let _=y.userData.s;y.rotation.z=_*(.12+c*1.9+(this.joy>0?1.7+.35*Lt(ot*14):0)+n*.12*(1+Tn(2*de*t))+a*.35),y.rotation.x=a*Lt(de*t+(_>0?de:0))*.7-c*.3}),v&&v.forEach(y=>{let _=y.userData.s;y.rotation.z=_*(.05+c*1.5+(this.joy>0?1+.7*Lt(ot*26):0)+n*.1*(1+Tn(2*de*t))+a*(.5+.4*Lt(ot*22))+(this.air>.1?1+.8*Lt(ot*30):0))}),s.ears&&s.ears.forEach(y=>{let _=y.userData.s;y.rotation.z=-_*(.02+c*.35+a*.15*Lt(2*de*t)),y.rotation.x=-.12-a*.35*l+.1*Lt(ot*1.7+_)+c*.25}),s.tail&&(s.tail.rotation.y=Lt(de*t+1)*(.12*n+.25*a)+.06*Lt(ot*1.3)),s.throat&&s.throat.scale.setScalar(.03+c*.2),s.braids&&s.braids.forEach(y=>{y.rotation.z=y.userData.s*(.08+a*.5*l+.05*Lt(ot*1.6)),y.rotation.x=a*.3}),s.hat&&(s.hat.position.y=.25+a*.07*Je(0,Lt(de*t*2))+c*.05),this.name==="wood"&&c>.05&&(s.head.rotation.x=.55*Lt(ot*46)*c),this.name==="leaf"&&c>.05&&(r.rotation.z+=Lt(ot*52)*.1*c),this.name==="owl"&&c>.02&&(r.scale.x+=c*.12,r.scale.z+=c*.1),s.root.rotation.y=this.yaw,s.root.scale.setScalar(this.sc*this.vis),s.root.visible=this.vis>.02}},gt=new jr("girl");gt.sc=1.06;var Xt=new jr("bear");Xt.sc=1;Xt.sleep=!0;var ie={},Fn={},Jr=[];Xt.p.set(0,ts,0);function Xf(i){let t=Fn[i.name];i.state="hide",i.hp=t.hide,i.p.copy(t.hide),i.yaw=t.phi+(t.info.yaw||0),i.sleep=!!t.info.sleep,i.sc=t.info.big?.9:.95,i.peek=0,i.pt=0,i.air=0,i.mv=0}var bh=[()=>di.second(),...Yn.map(i=>()=>{Fn[i]=Of(i,Fi)}),...Yn.map(i=>()=>{ie[i]=new jr(i),Xf(ie[i])}),()=>x_(),()=>b_()],pr=!1,Ms=null;function M_(i){let t=Fn[i];if(!t)return{pan:0,gain:.2};let e=Jt(t.phi-w.camPhi);return{pan:tn(Lt(e)*1.5,-.9,.9),gain:Je(.13,1/(1+(e/.5)**2)),d:on(e)}}var Ma,bs;function b_(){bs=new _e,Fi.add(bs);let i=26,t=new Float32Array(i*3),e=new Float32Array(i*3),n=new Float32Array(i),s=["#ffb84a","#ff7f6a","#ffd86a","#8fe6c8","#ff9fd0","#9fc4ff"],r=(c,l,u)=>{let h=c/(l-1);return[$e(-7.4,7.4,h),7.6-2.1*(1-(h*2-1)**2)+u*.9-.2,-2.6+u*3.6-1.2*(1-(h*2-1)**2)]},o=[];for(let c=0;c<2;c++){let l=[];for(let f=0;f<=40;f++)l.push(...r(f,41,c));let u=new Yt;u.setAttribute("position",new Kt(new Float32Array(l),3));let h=new ta(u,dn({transparent:!0,v:"varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:"varying vec3 w; uniform float uStar; void main(){ gl_FragColor=vec4(.12,.08,.07,.8*step(.02,uStage.w)); }".replace("uniform float uStar; ","")}));h.frustumCulled=!1,bs.add(h);for(let f=0;f<13;f++){let d=c*13+f,m=r(f,13,c);t.set([m[0],m[1]-.2,m[2]],d*3);let x=new At(s[d%6]);e.set([x.r,x.g,x.b],d*3),n[d]=on(f-6)*2+c}}let a=new Yt;a.setAttribute("position",new Kt(t,3)),a.setAttribute("col",new Kt(e,3)),a.setAttribute("ix",new Kt(n,1)),Ma=new gs(a,dn({transparent:!0,add:!0,uniforms:{uS:Tt.uS.uS,uL:Sa},v:"attribute vec3 col; attribute float ix; varying vec3 c; varying float k; uniform float uS,uL; void main(){ vec4 m=viewMatrix*modelMatrix*vec4(position,1.); k=clamp(uL*16.-ix,0.,1.)*(.8+.2*sin(uT*3.+ix*4.)+.45*uPulse*max(0.,sin(uBeat*3.14159+ix*1.57))); c=col; gl_Position=projectionMatrix*m; gl_PointSize=1.5*uS/-m.z; }",f:`varying vec3 c; varying float k; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float b=smoothstep(.2,.15,length(q*vec2(1.,.86))); gl_FragColor=vec4((c*(b*1.1+pow(1.-d,3.)*.75)+vec3(1.,.95,.8)*smoothstep(.13,.02,d)*.6)*k,1.);
#include <colorspace_fragment>
}`})),Ma.frustumCulled=!1,Ma.renderOrder=6,bs.add(Ma)}var Sa={value:0},Ca={owl:[-2,1,.1],wood:[2,1,.1],bird:[-1.25,1,1.75],drop:[1.25,1,1.75],bell:[-3.75,0,1.5],acorn:[3.75,0,1.5],frog:[-2.5,0,3.5],leaf:[2.5,0,3.5],girl:[0,0,5.1]},kf=i=>{let[t,e,n]=Ca[i],s=w.A0,r=new L(t*Tn(s)+n*Lt(s),0,-t*Lt(s)+n*Tn(s));return r.y=e?ts:Ye(r.x,r.z),r},Ss=new Map,hr=(i,t={})=>(ya.copy(i).project(Be),t.x=(ya.x*.5+.5)*Zn,t.y=(-.5*ya.y+.5)*yn,t.z=ya.z,t),Zr=i=>yn/(2*Math.tan(Be.fov*de/360))/Je(1,Be.position.distanceTo(i));function Eh(i,t,e){let n=null,s=1,r={},o=xn(Zn,yn),a=(c,l,u)=>{if(hr(c,r),r.z>1)return;let h=e?l*.8:l+o*.045,f=dr(r.x-i,r.y-t)/h;f<s&&(s=f,n=u)};if(w.mode==="walk")for(let c of Yn){let l=Fn[c];!l||l.gone||!ie[c]||ie[c].state!=="hide"||on(Jt(l.phi-w.camPhi))>.75||(l.T.forEach((u,h)=>a(u.wp,Zr(u.wp)*.62,{P:l,i:h})),e||a(ie[c].p.clone().setY(ie[c].p.y+.6),Zr(ie[c].p)*.7,{P:l,i:-1}))}if(!e||w.mode!=="walk")for(let c in ie){let l=ie[c];l.state!=="follow"&&l.state!=="seat"||($t.copy(l.p).y+=.55,a($t,Zr($t)*.6,{a:l}))}return $t.copy(Xt.p).y+=1.5,e||(a($t,Zr($t)*1.35,{bear:1}),$t.copy(gt.p).y+=.7,a($t,Zr($t)*.6,{girl:1})),n}var $t=new L;function Ch(i,t,e=14){return new L(i/Zn*2-1,1-t/yn*2,.5).unproject(Be).sub(Be.position).normalize().multiplyScalar(e).add(Be.position)}var Lh=i=>tn((i/Zn-.5)*1.5,-.8,.8);function Rh(i,t,e){t<0&&(t=Un(Ke()*i.T.length));let n=i.T[t],s=i.track,r=i.info;i.tap(t),n.glow=1;let o=vt.tap(s,t,Lh(e)),a=ie[s];a.pt=1,a.sleep=!1,a.wob=1,i.hot=ot,w.idle=0,w.focus=1,w.near=i,Tt.ring(n.wp,s,1.25),Tt.spark(n.wp,s,9,{speed:2.2,size:.3}),r.water?(di.ripple(n.wp.x,n.wp.z,1.3),Tt.bits(n.wp,r.bits,7,{kind:2,size:.1,up:2.8,grav:5,life:.9,side:.45})):Tt.bits(n.wp,r.bits,r.leafy?26:9,{kind:r.bk??0,size:r.leafy?.24:.15,up:r.leafy?3:1.5,spread:r.leafy?1:.3,grav:1.3,life:2}),o>=0&&Tt.toss(n.wp,Oe.slot(s,o),s,.85,c=>{Oe.set(s,o,1),Oe.fl[wn.indexOf(s)*16+o]=1,Tt.spark(c,s,5,{speed:1,size:.35}),Dh(.4)});{let c=Jt(i.phi-w.phi),l=i.info.water?.2:.17;on(on(c)-l)>.06?w.tphi=i.phi-(c<0&&on(c)<.34?-l:l):w.tphi=w.phi}w.hold=!1}function qf(i,t){w.idle=0,i.joy=.7,i.wob=.6;let e=An[i.name].lanes.length;if(i.lane=((i.lane??-1)+1)%e,$t.copy(i.p).y+=i.e.h*.8,Tt.ring($t,i.name,1.2),Tt.spark($t,i.name,8,{speed:1.8,up:1}),vt.scene==="finale"||vt.scene==="await"||vt.scene==="fermata"){vt.cheer(i.name),i.sing=1;return}i.sing=1;let n=vt.tap(i.name,i.lane,Lh(t)),s=$t.clone();Tt.toss(s,Oe.slot(i.name,n),i.name,.8,r=>{let o=vt.pat.get(i.name);o&&Oe.sync(i.name,o),Tt.spark(r,i.name,5,{speed:1,size:.35})})}var fr=0,Dh=i=>{fr=Je(fr,i)};function S_(){w.mode="walk",document.body.classList.add("go"),Qr(),vt.started||vt.start(ot+.06),Tt.spark(gt.p.clone().setY(1.2),"girl",16,{speed:2.4}),gt.joy=.9,[79,84,88,91].forEach((t,e)=>vt.play("fx",`bell:${t}`,ot+.02+e*.09,.13))}function w_(){vt.cue(),gt.sing=1,gt.cueT=ot,$t.copy(gt.p).y+=1.4,Tt.ring($t,"girl",3),Tt.spark($t,"girl",26,{speed:4,size:.4}),w.flash=1}function Uh(i,t,e){if(Qr(),w.idle=0,w.touchT=ot,!pr){w.want=1;return}if(w.mode==="title"){S_(),Ss.set(i,{x:t,y:e,x0:t,y0:e,t:ot,kind:"none"});return}let n={x:t,y:e,x0:t,y0:e,t:ot,kind:"walk",last:null};Ss.set(i,n);let s=vt.scene;if(s==="await"||s==="fermata"){n.kind="sky",w_();return}let r=Eh(t,e);if(r&&r.P){n.kind="play",n.last=r.P.T[r.i],Rh(r.P,r.i,t);return}if(r&&r.a){n.kind="play",n.last=r.a,qf(r.a,t);return}if(w.mode==="walk"){if(r&&r.bear){Dh(1),vt.play("bear","snore:0",ot,.12,{rate:1.25,stop:.3}),$t.copy(Xt.p).y+=2.4,Tt.ring($t,"bear",1.6),n.kind="none";return}if(r&&r.girl){gt.joy=.8,gt.sing=.8,vt.play("hum",`hum:${[76,79,84][Un(Ke()*3)]-5}:0`,ot,.16),n.kind="none";return}Nh(t,e),w.hold=!0;return}if(n.kind="sky",r&&r.bear){A_();return}if(w.mode==="encore"&&I_(t,e)){jf();return}$f(t,e,1,n)}function A_(){Xt.sing=1,Xt.joy=.5;let i=w.bb=((w.bb||0)+1)%2;Xt.hit=[ot,i];let t=(vt.scene==="finale",0);vt.play("bear","drum:"+i,ot+t,.5,{level:1}),$t.copy(Xt.p).y+=1.1,Tt.ring($t,"bear",2.6),Tt.spark($t,"bear",12,{speed:3})}function Yf(i,t,e){let n=Ss.get(i);if(!n)return;let s=t-n.x,r=e-n.y;if(n.x=t,n.y=e,w.idle=0,w.touchT=ot,w.mode!=="title"){if(n.kind==="walk"&&w.mode==="walk"){let o=Eh(t,e,1);if(o&&o.P&&o.i>=0&&o.P.T[o.i]!==n.last&&dr(t-n.x0,e-n.y0)>24){n.last=o.P.T[o.i],n.kind="play",Rh(o.P,o.i,t);return}Nh(t,e);return}if(n.kind==="play"){let o=Eh(t,e,1);o&&o.P&&o.i>=0&&o.P.T[o.i]!==n.last?(n.last=o.P.T[o.i],Rh(o.P,o.i,t)):o&&o.a&&o.a!==n.last&&(n.last=o.a,qf(o.a,t))}n.kind==="sky"&&(n.d=(n.d||0)+dr(s,r),n.d>14&&(n.d=0,$f(t,e,0,n)))}}function Zf(i){Ss.delete(i),[...Ss.values()].some(t=>t.kind==="walk")||(w.hold=!1)}function $f(i,t,e,n){if(vt.scene==="hush"||vt.scene==="gather"){Tt.spark(Ch(i,t,12),"girl",3,{speed:.5,size:.2});return}let s=Ch(i,t,12),r=Object.values(xa)[Un((1-t/yn)*7.99)],o=vt.gliss(1-t/yn,Lh(i));gt.sing=Je(gt.sing,.5),gt.aim=[i,t,ot],e?(Tt.ring(s,r,1.5),Tt.spark(s,r,26,{speed:3.4,size:.34,life:1.2}),Tt.bits(s,["#ffb5d6","#fff2c4","#bfe8ff"],8,{kind:1,up:1,life:3,grav:.8})):Tt.spark(s,r,o?6:2,{speed:.7,size:.32,life:1.3})}function Nh(i){let t=(i/Zn-.5)*2*Math.tan(Be.fov*de/360)*Be.aspect*10.6/qn,e=w.camPhi+t;on(Jt(e-w.phi))<.03||(w.tphi=w.phi+Jt(e-w.phi))}var T_=i=>{if(i.pointerType==="mouse"&&i.buttons===0&&i.type==="pointermove")return;let t=i.clientX,e=i.clientY;i.type==="pointerdown"?(Ta.setPointerCapture&&(()=>{try{Ta.setPointerCapture(i.pointerId)}catch{}})(),Uh(i.pointerId,t,e)):i.type==="pointermove"?Yf(i.pointerId,t,e):Zf(i.pointerId),i.preventDefault()};for(let i of["pointerdown","pointermove","pointerup","pointercancel"])Ta.addEventListener(i,T_,{passive:!1});for(let i of["touchstart","touchmove","touchend","gesturestart","contextmenu","dblclick","selectstart"])document.addEventListener(i,t=>{i==="touchend"&&Qr(),t.preventDefault()},{passive:!1});for(let i of["pointerup","click","keydown"])addEventListener(i,Qr);document.addEventListener("visibilitychange",()=>{document.hidden||(Qr(),lr=0),Ss.clear(),w.hold=!1,document.hidden&&Xe&&!mr&&Xe.suspend()});function E_(i){let t=ie[i.track];switch(i.type){case"note":t&&(t.state==="follow"||t.state==="seat"||t.state==="leap")&&(t.sing=Je(t.sing,i.solo?1:.8),t.dirty=1,$t.copy(t.p).y+=t.e.h*.95,Ke()<.8&&Tt.spark($t,i.track,i.solo||i.fill?6:2,{speed:i.solo?1.8:.7,up:.9,size:.24,life:.7})),i.s!==void 0&&Oe.hit(i.track,i.s);break;case"call":{let e=Fn[i.track];if(!e||e.gone)break;let n=e.world(0,1.9,.6);for(let s=0;s<3;s++)Tt.ring(n,i.track,1.25+s*.35,{delay:s*.24,life:1.25,a:.8,thin:1});e.T.forEach((s,r)=>zf(r*.12,()=>{s.hit>.6&&(s.hit=.12,s.glow=.8,Tt.spark(s.wp,i.track,2,{speed:.5,size:.3}))})),ie[i.track].pt=Je(ie[i.track].pt||0,.55);break}case"join":R_(i);break;case"snore":Xt.sn=[i.t,i.k];break;case"hush":w.mode="hush",w.sec="hush",w.A0=C_(w.camPhi),w.tkT=4,w.hold=!1,w.tphi=w.phi;for(let e in ie)ie[e].joy=0;Kf(1);break;case"wake":Xt.sleep=!1,Xt.wokeT=ot,fr=1,$t.copy(Xt.e.bubble.getWorldPosition(new L)),Tt.spark($t,"#bfeaff",22,{speed:2.6,size:.22}),Tt.ring($t,"#dff6ff",1.2),Xt.e.bubble.visible=!1;break;case"gather":w.sec="gather",w.stageT=ot,Yn.forEach((e,n)=>Bf(ie[e],kf(e),.1+n*.28,4.2)),Bf(gt,kf("girl"),.2,4.6),bs.rotation.y=w.A0;break;case"await":w.mode="stage",w.sec="await",w.awaitT=ot;break;case"finale":w.mode="stage",w.tkT=5;break;case"section":if(w.sec=i.name,w.secT=ot,i.name==="C"){w.flash=1,Aa(60);for(let e in ie)ie[e].joy=1.2;gt.joy=1.2}i.name==="A"&&Aa(20);break;case"solo":w.solo=i.track,ie[i.track]&&(ie[i.track].joy=.5);break;case"drum":{let e=i.i;Xt.hit=[ot,e===2?w.rr=1-(w.rr||0):e],Xt.sing=Je(Xt.sing,e===0?.8:.4),e===0&&(w.kick=1,di.stumpU.uHit.value=1,$t.copy(Xt.p),$t.y=ts+.06,Tt.ring($t,"bear",4.4,{flat:1,life:.8,a:.6}));break}case"bar":(w.sec==="C"||w.sec==="end")&&Vf();break;case"lead":if(w.mode==="stage"){let e=(i.m-64)/20,n=new L($e(-4.5,4.5,Ke()),ts+3.2+e*2.6,-1.5).applyAxisAngle(Fh,w.A0);Tt.spark(n,"#ffe29a",3,{speed:.5,size:.3,life:1.1,grav:-.3})}break;case"clap":for(let e in ie)Ke()<.5&&(ie[e].wob=.3);break;case"fermata":w.sec="fermata",w.awaitT=ot;break;case"finish":w.sec="end",w.flash=1.4,w.secT=ot,Aa(90);for(let e=0;e<6;e++)zf(e*.22,Vf);for(let e in ie)ie[e].joy=5;gt.joy=5,Xt.joy=5;break;case"after":P_();break}}var Fh=new L(0,1,0),wa=[],zf=(i,t)=>wa.push([ot+i,t]),C_=i=>{let t=0,e=9;return mn.forEach(n=>{let s=on(Jt(n-i));s<e&&(e=s,t=n)}),t};function R_(i){let t=ie[i.track],e=Fn[i.track];e.gone=!0,w.n=i.n,w.tkT=[.1,.62,1,1.4,1.8,2.15,2.5,2.85,3.15][i.n],Oe.sync(i.track,vt.pat.get(i.track)),t.sleep=!1,t.joy=2.6,t.state="leap",t.lt=0,t.from=t.p.clone(),Jr.push(t),t.slot=Jr.length-1,t.lane=-1,$t.copy(t.p).y+=.6,Tt.ring($t,i.track,3.2,{life:1.1}),Tt.spark($t,i.track,34,{speed:4,size:.4,life:1.2}),Tt.bits($t,e.info.bits,22,{kind:e.info.bk??0,up:3,size:.2,life:2.4,spread:.6}),gt.joy=1.6;for(let n of Jr)n.joy=Je(n.joy,1);Dh(1),w.focus=0}function Bf(i,t,e,n){i.state="run",i.rt=-e,i.rd=n,i.from=i.p.clone(),i.to=t}function Aa(i){for(let t=0;t<i;t++){let e=new L((Ke()-.5)*13,ts+4+Ke()*4,(Ke()-.3)*7).applyAxisAngle(Fh,w.A0);Tt.bits(e,["#ffb5d6","#ffe0ee","#fff2c4","#ffd98a","#c4ecff"],1,{kind:1,size:.16,up:-.1,life:5.5,grav:.75,delay:1.5,side:.5})}}function Vf(){let i=new L((Ke()-.5)*13,ts+5.5+Ke()*3.2,-5-Ke()*4).applyAxisAngle(Fh,w.A0),t=Object.values(xa)[Un(Ke()*9)];Tt.spark(i,t,44,{speed:5.4,size:.5,life:1.5,grav:1}),Tt.spark(i,"#fff3c8",14,{speed:2.4,size:.4,life:1.1}),Tt.ring(i,t,2.6,{life:.7})}var Jf=0,Kf=i=>{Jf=i};function P_(){w.mode="encore",w.sec="encore",w.encT=ot,vt.encore(ot+.1);let i=[...vt.pat].map(([t,e])=>[t,[...e]]);vn.songs.push({m:vt.moodI,p:i}),vn.songs=vn.songs.slice(-6),vn.rounds=(vn.rounds||0)+1,v_(),Qf(vn.songs[vn.songs.length-1],!0)}var Kr=new L,I_=(i,t)=>{let e=hr(Kr);return e.z<1&&dr(e.x-i,e.y-t)<yn*.3&&ot-w.encT>2};function jf(){w.mode==="encore"&&(w.mode="dawn",w.dawnT=ot,w.tkT=6,gt.joy=1,vt.play("fx","swell",ot,.08),[72,76,79,84,88,91].forEach((i,t)=>vt.play("fx",`bell:${i}`,ot+t*.16,.12)),Tt.spark(Ch(Zn/2,yn*.3,13),"#ffe6a0",40,{speed:4,size:.4}))}function L_(){w.round++,vt.reset((vn.rounds||w.round)%cr.length);for(let[i]of[...D_()])Oe.sync(i,new Map);Jr.length=0;for(let i of Yn){let t=ie[i];Fn[i].gone=!1,Tt.spark(t.p.clone().setY(t.p.y+.5),i,14,{speed:2.4}),Xf(t),t.vis=.01}w.n=0,w.tk=w.tkT=0,w.tkT=.1,w.mode="walk",w.sec="",w.phi=w.tphi=w.A0-.36,w.camPhi=w.A0,w.base=xn(.5,w.round*.2),Xt.sleep=!0,Xt.e.bubble.visible=!0,gt.state="walk",Kf(0),w.solo=null}var D_=()=>Object.entries(ie),$r=[];function Qf(i,t){if(!Oe)return;let e=new qr(Fi);e.m.scale.setScalar(.001);for(let[s,r]of i.p)e.sync(s,new Map(r));let n=$r.length%6;if($r.push({w:e,i:n,t:t?0:1,song:i}),$r.length>6){let s=$r.shift();Fi.remove(s.w.m)}}var Ne={phi:w.camPhi,r:27.5,y:4.4,lx:0,ly:2.45,lz:0,x:0};function U_(i){let t={r:27.5,y:4.6,lx:0,ly:1.45,lz:0,x:0,k:1.7},e=w.camPhi,n=ot-(w.secT||0);if(w.mode==="title")t.y=4.2,t.ly=2.15,t.r=27.2;else if(w.mode==="walk"){let a=w.focus;t.r=27.5-2.2*a,t.y=4.6-.25*a,t.ly=1.45-.75*a,t.k=2}else{if(e=w.A0+.035*Lt(ot*.21),t.r=15,t.y=4.7,t.ly=4.15,t.k=1.25,w.sec==="hush"&&(t.r=10.5,t.y=4.1,t.ly=3.6,t.k=.9),w.sec==="gather"&&(t.r=15.5,t.y=5,t.ly=3.9,t.k=.8),w.sec==="drum"&&(t.r=9.6,t.y=3.9,t.ly=3.75,t.k=2.2),w.sec==="A"&&(e=w.A0+.16*Lt(n*.24),t.r=14.6-.4*Lt(n*.3)),w.sec==="B"){let a=w.solo&&Ca[w.solo];a&&(t.r=11.4,t.y=4.2,t.x=a[0]*.42,t.lx=a[0]*.6,t.ly=3.35,t.k=2.6)}if(w.sec==="C"&&(e=w.A0+.2*Lt(n*.27),t.r=16.2+.8*Lt(n*.2),t.y=5.3,t.ly=4.7,t.k=1.2),(w.sec==="roll"||w.sec==="fermata")&&(t.r=11.4,t.y=3.9,t.ly=3.3,t.k=1.6),w.sec==="end"&&(t.r=16.6,t.y=5.2,t.ly=4.9,t.k=3),w.mode==="dawn"){let a=_n(1.5,6,ot-w.dawnT);t.r=$e(15.5,27.5,a),t.y=4.7,t.ly=$e(4.6,1.5,a)}}Ne.phi+=Jt(e-Ne.phi)*(1-Nn(-i*(w.mode==="walk"||w.mode==="title"?60:1.6)));for(let a of["r","y","lx","ly","lz","x"])Ne[a]=Ue(Ne[a],t[a],t.k,i);let s=Tn(Ne.phi),r=Lt(Ne.phi),o=1.06-.06*w.flash;Be.position.set(r*Ne.r+s*Ne.x,Ne.y+.05*Lt(ot*.5),s*Ne.r-r*Ne.x),Be.lookAt(s*Ne.lx+r*Ne.lz,Ne.ly-.05*w.kick,-r*Ne.lx+s*Ne.lz),Be.updateMatrixWorld()}w.kick=0;function Oh(i){if(__(i),vt){vt.tick();for(let u of vt.drain(ot-Th()))E_(u)}for(let u=wa.length-1;u>=0;u--)wa[u][0]<=ot&&wa.splice(u,1)[0][1]();let t=y_(),e=w.n>0||w.mode==="stage",n=w.sec==="hush",s=n?0:tn(.25+w.n*.11,0,1);if(w.idle+=i,w.kick*=Nn(-i*6),w.flash*=Nn(-i*2.2),Wt.uT.value=ot,Wt.uBeat.value=t%64,Wt.uPulse.value=Ue(Wt.uPulse.value,n?0:tn(w.n/6,.12,1.25),2,i),Wt.uSway.value=Ue(Wt.uSway.value,n?.05:1,2,i),w.tk=Ue(w.tk,w.tkT,w.mode==="dawn"?.75:.8,i),di.time(w.tk),Wt.uBloom.value=Ue(Wt.uBloom.value,tn(w.base+.1+w.n/8,0,1.1),1.2,i),di.stumpU.uHit.value*=Nn(-i*2.6),vt&&vt.brook(w.mode==="walk"?Nn(-((Jt(mn[4]-w.camPhi)/.33)**2)):0),w.mode==="walk"||w.mode==="title"){let u=Jt(w.tphi-w.phi),h=on(u)>.012;if(h&&(w.dir=u>0?1:-1),w.hold)for(let g of Ss.values())g.kind==="walk"&&Nh(g.x);w.spd=Ue(w.spd,h?xn(.2,on(u)*2.2):0,7,i),w.phi+=tn(u,-w.spd*i,w.spd*i),w.sdir=Ue(w.sdir,w.dir,2.4,i),vt&&(vt.walking=w.spd>.05),gt.mv=Ue(gt.mv,w.spd>.04?1:0,8,i),gt.p.copy(Ea(w.phi,qn)),gt.face(w.phi+(gt.mv>.3?w.dir*1.12:w.mode==="walk"&&w.near&&w.nd<.4?Jt(w.near.phi-w.phi)>0?.42:-.42:w.dir*.3),8,i);let f=null,d=9;for(let g of Yn){let p=Fn[g];if(!p||p.gone)continue;let v=on(Jt(p.phi-w.phi));v<d&&(d=v,f=p)}w.near=f,w.nd=d;let m=f&&d<.4&&w.mode==="walk";w.focus=Ue(w.focus,m?ot-f.hot<6?1:.35:0,2.2,i),gt.lookY=m&&gt.mv<.4?Jt(f.phi-w.phi)*2.2-w.dir*.1:gt.mv<.4&&w.mode==="title"?-.1:0;let x=w.mode==="title"?mn[0]-.03:m?w.phi+Jt(f.phi-w.phi)*.88:w.phi+w.sdir*.1;if(w.camPhi+=Jt(x-w.camPhi)*(1-Nn(-i*1.9)),w.mode==="walk"&&f&&d>.3&&w.idle>4.5&&!w.hold&&!h&&(w.tphi=w.phi+Jt(f.phi-w.phi)*(1-.17/d)),w.mode==="walk"&&f&&!m&&Un(t)!==w.gb&&(w.idle>2.5||w.n<1)){w.gb=Un(t);let g=Jt(f.phi-w.phi)>0?1:-1,p=w.gb%4,v=Ea(w.phi+g*(.09+p*.055),qn-.3);v.y+=.5+.25*(p%2),Tt.spark(v,f.track,5,{speed:.5,size:.4,up:.5}),Tt.ring(v,f.track,.5,{life:.6})}if(w.mode==="walk"&&m&&w.idle>3&&Un(t)!==w.gb){w.gb=Un(t);let g=f.T[w.gb%f.T.length];g.hit=xn(g.hit,.1),Tt.ring(g.wp,f.track,.95,{life:.8,a:.9}),Tt.spark(g.wp,f.track,2,{speed:.5})}}let r=w.mode==="stage"||w.mode==="encore";for(let u in ie){let h=ie[u],f=Fn[u];if(h.state==="hide"){let d=vt&&vt.rec.has(u);h.pt=d?1:Je(0,(h.pt||0)-i*.45),h.peek=Ue(h.peek,d?1:h.pt>.05?.6:.16+.08*Lt(ot*1.1+h.seed),7,i),h.p.copy(h.hp),h.p.y+=f.info.up*h.peek,h.yaw=f.phi,h.lookY=Jt(Math.atan2(gt.p.x-h.p.x,gt.p.z-h.p.z)-h.yaw),h.vis=Ue(h.vis,1,3,i),h.pose(t,i,d?.9:.15)}else if(h.state==="leap"){h.lt+=i;let d=xn(1,h.lt/1.15),m=Ph(h);h.p.lerpVectors(h.from,m,_n(0,1,d)),h.p.y=$e(h.from.y,m.y,d)+Lt(de*d)*2.3,h.yaw=f.phi+d*d*6.283,h.air=.2,h.mv=0,h.pose(t,i,.4),d>=1&&(h.air=0,h.state="follow",h.yaw=f.phi,$t.copy(h.p),Tt.ring($t.setY(h.p.y+.06),u,1.6,{flat:1}),Tt.bits(h.p,["#cfe89a","#a9d66a","#e8d7a8"],6,{up:1.6,size:.1}))}else if(h.state==="follow"){let d=Ph(h),m=d.x-h.p.x,x=d.z-h.p.z,g=dr(m,x),p=xn(g*3.2,5.2);g>.001&&(h.p.x+=m/g*xn(g,p*i),h.p.z+=x/g*xn(g,p*i)),h.p.y=Ue(h.p.y,Je(d.y,dh(Math.atan2(h.p.x,h.p.z),dr(h.p.x,h.p.z))),14,i),h.mv=Ue(h.mv,p>.7?1:0,7,i),h.face(h.mv>.4?Math.atan2(m,x):w.camPhi-tn(Jt(Math.atan2(h.p.x,h.p.z)-w.camPhi)*2.2,-.6,.6),7,i),h.lookY=h.mv>.4?0:tn(Jt(Math.atan2(gt.p.x-h.p.x,gt.p.z-h.p.z)-h.yaw)*.5,-.6,.6),h.pose(t+h.slot*0,i,s)}else if(h.state==="run"){h.rt+=i;let d=tn(h.rt/h.rd,0,1);h.p.lerpVectors(h.from,h.to,_n(0,1,d)),h.p.y=$e(Je(Ye(h.p.x,h.p.z),-.1),h.to.y,_n(.8,1,d))+(h.to.y>1.7?Lt(de*_n(.75,1,d))*.8:0),h.mv=d>0&&d<1?1:0,h.face(d<1?Math.atan2(h.to.x-h.from.x,h.to.z-h.from.z):w.A0,6,i),h.pose(t,i,.3),d>=1&&(h.state="seat",h.p.copy(h.to),h.wob=.5)}else if(h.state==="seat"){h.mv=0;let d=Math.atan2(Be.position.x-h.p.x,Be.position.z-h.p.z),m=w.sec==="await"||w.sec==="fermata"||w.sec==="roll";h.face(m?d:w.A0-Ca[u][0]*.1+.25*Lt(t*de/4+h.seed)*s,4,i),h.lookY=w.sec==="B"&&w.solo&&w.solo!==u?tn(Jt(Math.atan2(ie[w.solo].p.x-h.p.x,ie[w.solo].p.z-h.p.z)-h.yaw),-.8,.8):0;let x=w.sec==="C"?1.5:w.sec==="B"&&w.solo===u?1.7:1;h.air=w.sec==="C"||w.sec==="end"?.22*on(Lt(de*t)):0,h.sc=Ue(h.sc,w.sec==="B"&&w.solo===u?1.42:1.16,5,i),h.pose(t,i,m?.12:s*x)}}if(w.mode!=="walk"&&w.mode!=="title"&&gt.state==="run"){gt.rt+=i;let u=tn(gt.rt/gt.rd,0,1);gt.p.lerpVectors(gt.from,gt.to,_n(0,1,u)),gt.p.y=Je(Ye(gt.p.x,gt.p.z),0),gt.mv=u<1&&u>0?1:0,gt.face(u<1?w.A0+de*.85:w.A0,5,i),u>=1&&(gt.state="seat")}if(gt.state==="seat"){gt.mv=0;let u=w.sec==="await"||w.sec==="fermata"||w.sec==="roll"||w.sec==="end"||w.mode==="encore";gt.face(w.A0+(u?.12:de*.78+.35*Lt(t*de/8)),4.5,i),gt.air=w.sec==="C"?.16*on(Lt(de*t)):0}gt.pose(t,i,n?.05:Je(.35,s*.8));{let u=gt.e.parts.arm[1],h=gt.e.parts.arm[0],f=gt.e.wand,d=gt.state==="seat",m=w.sec==="await"||w.sec==="fermata";if(d){let g=m?0:1,p=m?2.5+.06*Lt(ot*3):1.5+.85*Tn(de*t);u.rotation.z=Ue(u.rotation.z,p+gt.sing*.6,18,i),u.rotation.x=-.35+g*.4*Lt(de*t),h.rotation.z=-(m?.5:1.2+.6*Tn(de*t+1))-gt.sing*.5}f.rotation.x=d?.2:1.1;let x=m?.075+.03*Lt(ot*6):.045+.03*gt.sing;gt.e.tip.scale.setScalar(x),(m||gt.sing>.3)&&Ke()<i*22&&Tt.spark(gt.e.tip.getWorldPosition($t),"girl",1,{speed:.5,size:.34}),m&&Un(t)!==w.gb&&(w.gb=Un(t),Tt.ring(gt.e.tip.getWorldPosition($t),"girl",1.5+w.gb%2*.5,{life:1}))}F_(t,i,s,r);{let u=w.mode==="walk"||w.mode==="title"||w.mode==="dawn"&&ot-w.dawnT>4?0:1;if(w.part=tn((w.part||0)+(u?i/.95:-i/1.1),0,1),w.part!==w.partO){w.partO=w.part;let h=_n(0,1,w.part);di.part(w.A0,h);for(let f of Yn){let d=Fn[f];d&&on(Jt(d.phi-w.A0))<.68&&(d.g.visible=h<.995,d.g.scale.setScalar(Je(.001,1-h)))}}}let o=w.wk=Ue(w.wk||0,Jf,.9,i),a=w.mode==="walk"||w.mode==="title"?w.camPhi:Ne.phi;Oe.u.uA.value=Ue(Oe.u.uA.value,w.mode==="title"?0:n?.25:.85+.1*w.kick,1.6,i),Oe.u.uB.value=$e(.12+.24*xn(1,w.n/3),.1,o),Oe.u.uR.value.set($e(.44,.7,o),$e(.075,.041,o)),Oe.m.rotation.set(0,a,0);let c=$e(0,-3.2,o);Oe.m.position.set(Lt(a)*c,$e(7.15,6.1,o),Tn(a)*c),Oe.m.scale.setScalar($e(2.5,4.7,o)*(1+.02*w.kick)),Oe.m.updateMatrixWorld(),Oe.update(i,vt&&vt.started?vt.pos(ot-Th()):ot*1.8);let l=w.mode==="dawn"?1-_n(0,3.5,ot-w.dawnT):w.sec==="gather"||r?1:0;Wt.uMoon.value=Ue(Wt.uMoon.value,l,.8,i),Kr.set(-Lt(Ne.phi)*3.2,6.1-(1-Wt.uMoon.value)*5,-Tn(Ne.phi)*3.2),di.moonU.uMD.value.copy(Kr).sub(Be.position).normalize(),w.mode==="encore"&&ot-w.encT>6&&Un(t/8)!==w.mb&&(w.mb=Un(t/8),Tt.ring(Kr,"#ffe9b0",5.2,{life:2.2,a:.5})),w.stage=Ue(w.stage,w.sec==="gather"||w.sec==="await"?.7:r||w.sec==="end"?1.45:0,1.1,i),Wt.uStage.value.set(Lt(w.A0)*7.4,ts+4.6,Tn(w.A0)*7.4,w.stage*1.45*(1+.28*w.kick+.5*w.flash)),Sa.value=Ue(Sa.value,w.sec==="gather"||r||w.mode==="stage"?1.7:0,.7,i),bs&&(bs.visible=Sa.value>.02),(w.sec==="C"||w.sec==="end")&&Ke()<i*9&&Aa(1),w.mode==="encore"&&ot-w.encT>70&&w.idle>30&&jf(),w.mode==="dawn"&&ot-w.dawnT>5.2&&L_(),$r.forEach((u,h)=>{u.t=xn(1,u.t+i*.35);let f=a+[-.52,.5,-.95,.9,-.3,.3][u.i],d=u.w.m,m=_n(0,1,u.t),x=9.6+[0,.7,.2,.4,2.3,2.6][u.i];d.position.set(Lt(f+de)*$e(3,19,m),$e(6,x,m),Tn(f+de)*$e(3,19,m)),d.rotation.set(0,a,0),d.scale.setScalar($e(4.7,1.25,m)*(u.on?1.15:1)),u.w.u.uA.value=.5+.4*Wt.uStar.value,u.w.update(i,vt&&vt.started?vt.pos(ot):ot*1.8)});for(let u of Yn)Fn[u]&&Fn[u].update(i,t,Wt.uPulse.value);if(Ke()<i*.8&&w.mode!=="stage"){let u=We(w.camPhi+(Ke()-.5)*.8,10+Ke()*7,6.5);Tt.bits(u,["#9ccb4a","#c9dd62","#e9d56a"],1,{life:7,up:-.1,grav:.55,size:.16})}Tt.uF.uC.value.set(Lt(w.camPhi)*11,r?1.4:0,Tn(w.camPhi)*11),Tt.update(i),U_(i),di.follow(Ne.phi,We(Ne.phi,w.mode==="walk"||w.mode==="title"?13.5:3))}var N_=[[-.255,16.5],[.195,16.9],[.255,16.2],[-.235,15.5],[.185,15.7],[.285,17.15],[-.315,17],[.315,15.5]];function Ph(i){let t=w.near;if(w.mode==="walk"&&t&&w.nd<.27&&w.spd<.05){let r=Jt(t.phi-w.phi)>=0?1:-1,[o,a]=N_[i.slot%8];return Ea(t.phi+r*o,a)}let e=i.slot,n=e>>1,s=e&1;return Ea(w.phi-w.sdir*(.085+n*.066+s*.022),qn+(s?.62:-.72)-(1-on(w.sdir))*(n*.25+.2))}function F_(i,t,e,n){let s=Xt.e,r=s.parts.arm;Xt.face(w.mode==="walk"||w.mode==="title"?w.camPhi+.2:Ne.phi,1.2,t),fr*=Nn(-t*2.2);let o=Xt.sleep?.34:0;Xt.nod=Ue(Xt.nod||0,o,3,t);let a=Xt.sleep?0:e*.8;if(Xt.lookY=!Xt.sleep&&w.sec==="B"&&w.solo?tn(Ca[w.solo][0]*.18,-.5,.5):0,Xt.pose(i,t,a),s.q.position.y=xn(s.q.position.y,.14),Xt.sleep){let[c,l]=Xt.sn||[ot-1,0],u=tn((ot-c)/1.9,0,1),h=l?1-_n(0,1,u):_n(0,1,u);s.q.scale.set(1+h*.035,1+h*.045,1+h*.05),s.head.rotation.x=.34-h*.1,s.head.rotation.z=.12+fr*.12*Lt(ot*22);let f=(l?.1+.3*_n(0,.9,u):.4-.28*_n(0,.6,u))*(1+w.n*.05)*(1+.12*fr*Lt(ot*30));s.bubble.scale.setScalar(f),s.bubble.position.set(.2,-.2-f*.1,.66+f*.8),s.bubble.visible=!0,r.forEach(d=>{d.rotation.z=d.userData.s*.1,d.rotation.x=-.25})}else{let c=ot-(Xt.wokeT||0);if(c<3.4&&w.sec==="hush"){let l=_n(.3,1.2,c)*(1-_n(2.2,3.2,c));s.head.rotation.x=-.35*l,s.head.open.visible=l>.1,s.head.smile.visible=l<=.1,s.head.open.scale.y=.1+.2*l,r.forEach(u=>{u.rotation.z=u.userData.s*(.1+2.4*l)}),s.head.eyes.forEach(u=>u.scale.y=u.userData.s*(l>.2?.13:1))}else if(n||w.sec==="gather"){let l=Xt.hit;r.forEach((h,f)=>{let d=l&&l[1]===f?Nn(-(ot-l[0])*7):0,m=w.sec==="gather"||w.mode==="encore"?.5:1;h.rotation.x=$e(-.3,-1.35,m)+d*.95,h.rotation.z=h.userData.s*($e(.1,.28,m)-d*.75),Xt.joy>.1&&w.sec==="end"&&(h.rotation.z=h.userData.s*(2.3+.3*Lt(ot*12)),h.rotation.x=-.2)});let u=l?Nn(-(ot-l[0])*9):0;s.q.scale.x+=u*.05,s.q.scale.z+=u*.06,s.q.scale.y-=u*.05}}}var lr=0,Sh=0,Hf=0,wh=0,Ah=0,Gf=0,L1=performance.now(),Ra={boot:0,ready:0};function td(i){let t=performance.now();for(;wh<bh.length&&performance.now()-t<i;)bh[wh++]();if(wh===bh.length&&!pr)pr=!0,Ra.ready=performance.now(),vn.songs.forEach(e=>Qf(e)),document.body.classList.add("ready"),Ms=vt.warmList(),w.want&&Uh(-1,Zn/2,yn/2);else if(Ms&&Ms.length)for(;Ms.length&&performance.now()-t<i*.5;)vt.buf(Ms.shift())}function kh(){En.render(Fi,Be),Gf||(Gf=1,Ra.boot=performance.now(),document.body.classList.add("drawn"))}function ed(i){requestAnimationFrame(ed);let t=lr?xn(.05,(i-lr)/1e3):.016;if(lr&&!document.hidden&&(Ah+=i-lr,++Hf===45)){let e=Ah/45;Hf=Ah=0,pr&&(!Ms||!Ms.length)&&(e>21?++Sh>=2&&(Sh=0,ur>1.05?(ur=Je(1,ur*.84),Ih()):w.half=1):Sh=0),Ra.ms=e}lr=i,Oh(t),w.half&&(En.shadowMap.autoUpdate=!1,En.shadowMap.needsUpdate=w.hf=!w.hf),kh(),td(pr?5:14)}var D1=window.__game={S:w,perf:Ra,state:()=>({mode:w.mode,sec:w.sec,n:w.n,scene:vt&&vt.scene,t:ot,phi:w.phi,order:vt?[...vt.order]:[],pats:vt?[...vt.pat].map(([i,t])=>[i,[...t]]):[],lift:vt&&vt.lift,near:w.near&&w.near.track,round:w.round,mood:vt&&vt.moodI,songs:vn.songs.length,beads:Oe.on.reduce((i,t)=>i+(t?1:0),0),calls:En.info.render.calls,tris:En.info.render.triangles,dpr:ur,ctx:Xe&&Xe.state}),step(i,t=1/30){for(let e=0,n=Math.round(i/t);e<n;e++)Oh(t);return ot},draw(){kh()},finishLoad(){for(;!pr;)td(1e9)},down:Uh,move:Yf,up:Zf,targets:i=>Fn[i].T.map(t=>hr(t.wp)),animal:i=>hr(ie[i].p.clone().setY(ie[i].p.y+.55)),moon:()=>hr(Kr),bearXY:()=>hr(Xt.p.clone().setY(Xt.p.y+1.5)),goto(i){w.phi=w.tphi=mn[Yn.indexOf(i)]-.17,w.camPhi=mn[Yn.indexOf(i)]-.05,Jr.forEach(t=>t.p.copy(Ph(t)))},get music(){return vt},get ani(){return ie},girl:gt,bear:Xt,world:di,fx:Tt,wheel:Oe,cam:Be,rd:En,THREEinfo:En.info};mr?(Oh(.001),kh()):requestAnimationFrame(ed);
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
