(()=>{var yf=0,nh=1,Mf=2;var Ss=1,Sf=2,lr=3,es=0,an=1,mi=2,bs=0,cr=1,ma=2,ih=3,sh=4,bf=5;var ws=100,wf=101,Tf=102,Af=103,Ef=104,Rf=200,Cf=201,Pf=202,If=203,rh=204,ah=205,Lf=206,Df=207,Nf=208,Uf=209,Ff=210,Of=211,Bf=212,zf=213,kf=214,yo=0,Mo=1,So=2,Ks=3,bo=4,wo=5,To=6,Ao=7,oh=0,Vf=1,Gf=2,gi=0,lh=1,ch=2,hh=3,uh=4,fh=5,dh=6,ga=7;var ph=300,Ui=301,ns=302,xa=303,_a=304,Eo=1e3,hi=1001,Ro=1002,He=1003,sl=1004;var mh=1005;var _n=1006,Hf=1007;var Ts=1008;var Mn=1009,gh=1010,xh=1011,hr=1012,rl=1013,jn=1014,Dn=1015,ti=1016,al=1017,ol=1018,As=1020,_h=35902,vh=35899,yh=1021,Mh=1022,ei=1023,fi=1026,xi=1027,ll=1028,cl=1029,is=1030,hl=1031;var ul=1033,va=33776,ya=33777,Ma=33778,Sa=33779,fl=35840,dl=35841,pl=35842,ml=35843,gl=36196,xl=37492,_l=37496,vl=37488,yl=37489,ba=37490,Ml=37491,Sl=37808,bl=37809,wl=37810,Tl=37811,Al=37812,El=37813,Rl=37814,Cl=37815,Pl=37816,Il=37817,Ll=37818,Dl=37819,Nl=37820,Ul=37821,Fl=36492,Ol=36494,Bl=36495,zl=36283,kl=36284,wa=36285,Vl=36286;var Fr=2300,Co=2301,_o=2302,Wc=2303,Xc=2400,qc=2401,Qc=2402;var Wf=3200;var Gl=0,Xf=1,Fi="",gn="srgb",Or="srgb-linear",Br="linear",Re="srgb";var vo=7680;var qf=519,Qf=512,Yf=513,Zf=514,Sh=515,Jf=516,Kf=517,bh=518,wh=519,$f=35044,Hl=35048;var Th="300 es",Bn=2e3,$s=2001;function Xp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var qp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(qp.Float16Array=Float16Array);function Qp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function zr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function jf(){let i=zr("canvas");return i.style.display="block",i}var Fu={},js=null;function Ah(...i){let t="THREE."+i.shift();js?js("log",t,...i):console.log(t,...i)}function td(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Zt(...i){i=td(i);let t="THREE."+i.shift();if(js)js("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Yt(...i){i=td(i);let t="THREE."+i.shift();if(js)js("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function ui(...i){let t=i.join(" ");t in Fu||(Fu[t]=!0,Zt(...i))}function ed(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var nd={[yo]:yo,[So]:To,[bo]:bo,[Ks]:wo,[Mo]:Mo,[To]:So,[Ao]:Ao,[wo]:Ks},di=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},un=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var xc=Math.PI/180,Po=180/Math.PI;function ur(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(un[i&255]+un[i>>8&255]+un[i>>16&255]+un[i>>24&255]+"-"+un[t&255]+un[t>>8&255]+"-"+un[t>>16&15|64]+un[t>>24&255]+"-"+un[e&63|128]+un[e>>8&255]+"-"+un[e>>16&255]+un[e>>24&255]+un[n&255]+un[n>>8&255]+un[n>>16&255]+un[n>>24&255]).toLowerCase()}function me(i,t,e){return Math.max(t,Math.min(e,i))}function Yp(i,t){return(i%t+t)%t}function _c(i,t,e){return(1-e)*i+e*t}function Wl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Eh(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Zp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Eh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Jp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Eh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Dh=class Dh{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Dh.prototype.isVector2=!0;var ct=Dh,zn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],d=r[a+0],u=r[a+1],m=r[a+2],_=r[a+3];if(f!==_||l!==d||c!==u||h!==m){let g=l*d+c*u+h*m+f*_;g<0&&(d=-d,u=-u,m=-m,_=-_,g=-g);let x=1-o;if(g<.9995){let M=Math.acos(g),E=Math.sin(M);x=Math.sin(x*M)/E,o=Math.sin(o*M)/E,l=l*x+d*o,c=c*x+u*o,h=h*x+m*o,f=f*x+_*o}else{l=l*x+d*o,c=c*x+u*o,h=h*x+m*o,f=f*x+_*o;let M=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=M,c*=M,h*=M,f*=M}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[a],d=r[a+1],u=r[a+2],m=r[a+3];return t[e]=o*m+h*f+l*u-c*d,t[e+1]=l*m+h*d+c*f-o*u,t[e+2]=c*m+h*u+o*d-l*f,t[e+3]=h*m-o*f-l*d-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),f=o(r/2),d=l(n/2),u=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*f+c*u*m,this._y=c*u*f-d*h*m,this._z=c*h*m+d*u*f,this._w=c*h*f-d*u*m;break;case"YXZ":this._x=d*h*f+c*u*m,this._y=c*u*f-d*h*m,this._z=c*h*m-d*u*f,this._w=c*h*f+d*u*m;break;case"ZXY":this._x=d*h*f-c*u*m,this._y=c*u*f+d*h*m,this._z=c*h*m+d*u*f,this._w=c*h*f-d*u*m;break;case"ZYX":this._x=d*h*f-c*u*m,this._y=c*u*f+d*h*m,this._z=c*h*m-d*u*f,this._w=c*h*f+d*u*m;break;case"YZX":this._x=d*h*f+c*u*m,this._y=c*u*f+d*h*m,this._z=c*h*m-d*u*f,this._w=c*h*f-d*u*m;break;case"XZY":this._x=d*h*f-c*u*m,this._y=c*u*f-d*h*m,this._z=c*h*m+d*u*f,this._w=c*h*f+d*u*m;break;default:Zt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],d=n+o+f;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(a-s)*u}else if(n>o&&n>f){let u=2*Math.sqrt(1+n-o-f);this._w=(h-l)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+c)/u}else if(o>f){let u=2*Math.sqrt(1+o-n-f);this._w=(r-c)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+f-n-o);this._w=(a-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(me(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Nh=class Nh{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ou.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ou.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=s+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return vc.copy(this).projectOnVector(t),this.sub(vc)}reflect(t){return this.sub(vc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Nh.prototype.isVector3=!0;var B=Nh,vc=new B,Ou=new zn,Uh=class Uh{constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],d=n[2],u=n[5],m=n[8],_=s[0],g=s[3],x=s[6],M=s[1],E=s[4],T=s[7],A=s[2],w=s[5],p=s[8];return r[0]=a*_+o*M+l*A,r[3]=a*g+o*E+l*w,r[6]=a*x+o*T+l*p,r[1]=c*_+h*M+f*A,r[4]=c*g+h*E+f*w,r[7]=c*x+h*T+f*p,r[2]=d*_+u*M+m*A,r[5]=d*g+u*E+m*w,r[8]=d*x+u*T+m*p,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,d=o*l-h*r,u=c*r-a*l,m=e*f+n*d+s*u;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=f*_,t[1]=(s*c-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=d*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-o*e)*_,t[6]=u*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return ui("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(yc.makeScale(t,e)),this}rotate(t){return ui("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(yc.makeRotation(-t)),this}translate(t,e){return ui("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(yc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Uh.prototype.isMatrix3=!0;var $t=Uh,yc=new $t,Bu=new $t().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zu=new $t().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Kp(){let i={enabled:!0,workingColorSpace:Or,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Re&&(s.r=Ii(s.r),s.g=Ii(s.g),s.b=Ii(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Re&&(s.r=Js(s.r),s.g=Js(s.g),s.b=Js(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fi?Br:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Or]:{primaries:t,whitePoint:n,transfer:Br,toXYZ:Bu,fromXYZ:zu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:n,transfer:Re,toXYZ:Bu,fromXYZ:zu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),i}var _e=Kp();function Ii(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Js(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Fs,Io=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Fs===void 0&&(Fs=zr("canvas")),Fs.width=t.width,Fs.height=t.height;let s=Fs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Fs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=zr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ii(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ii(e[n]/255)*255):e[n]=Ii(e[n]);return{data:e,width:t.width,height:t.height}}else return Zt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},$p=0,tr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$p++}),this.uuid=ur(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Mc(s[a].image)):r.push(Mc(s[a]))}else r=Mc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Mc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Io.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Zt("Texture: Unable to serialize Texture."),{})}var jp=0,Sc=new B,yn=class i extends di{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=hi,s=hi,r=_n,a=Ts,o=ei,l=Mn,c=i.DEFAULT_ANISOTROPY,h=Fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=ur(),this.name="",this.source=new tr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $t,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Sc).x}get height(){return this.source.getSize(Sc).y}get depth(){return this.source.getSize(Sc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Zt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ph)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Eo:t.x=t.x-Math.floor(t.x);break;case hi:t.x=t.x<0?0:1;break;case Ro:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Eo:t.y=t.y-Math.floor(t.y);break;case hi:t.y=t.y<0?0:1;break;case Ro:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};yn.DEFAULT_IMAGE=null;yn.DEFAULT_MAPPING=ph;yn.DEFAULT_ANISOTROPY=1;var Fh=class Fh{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=me(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],f=l[8],d=l[1],u=l[5],m=l[9],_=l[2],g=l[6],x=l[10];if(Math.abs(h-d)<.01&&Math.abs(f-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+u+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let E=(c+1)/2,T=(u+1)/2,A=(x+1)/2,w=(h+d)/4,p=(f+_)/4,v=(m+g)/4;return E>T&&E>A?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=w/n,r=p/n):T>A?T<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),n=w/s,r=v/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=p/r,s=v/r),this.set(n,s,r,e),this}let M=Math.sqrt((g-m)*(g-m)+(f-_)*(f-_)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(f-_)/M,this.z=(d-h)/M,this.w=Math.acos((c+u+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this.w=me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this.w=me(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Fh.prototype.isVector4=!0;var Ue=Fh,Lo=class extends di{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:_n,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ue(0,0,t,e),this.scissorTest=!1,this.viewport=new Ue(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new yn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:_n,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new tr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rn=class extends Lo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},kr=class extends yn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Do=class extends yn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=He,this.minFilter=He,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var il=class il{constructor(t,e,n,s,r,a,o,l,c,h,f,d,u,m,_,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,f,d,u,m,_,g)}set(t,e,n,s,r,a,o,l,c,h,f,d,u,m,_,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=s,x[1]=r,x[5]=a,x[9]=o,x[13]=l,x[2]=c,x[6]=h,x[10]=f,x[14]=d,x[3]=u,x[7]=m,x[11]=_,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new il().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Os.setFromMatrixColumn(t,0).length(),r=1/Os.setFromMatrixColumn(t,1).length(),a=1/Os.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let d=a*h,u=a*f,m=o*h,_=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=u+m*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=m+u*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,u=l*f,m=c*h,_=c*f;e[0]=d+_*o,e[4]=m*o-u,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=u*o-m,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,u=l*f,m=c*h,_=c*f;e[0]=d-_*o,e[4]=-a*f,e[8]=m+u*o,e[1]=u+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,u=a*f,m=o*h,_=o*f;e[0]=l*h,e[4]=m*c-u,e[8]=d*c+_,e[1]=l*f,e[5]=_*c+d,e[9]=u*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,u=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-d*f,e[8]=m*f+u,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=u*f+m,e[10]=d-_*f}else if(t.order==="XZY"){let d=a*l,u=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=d*f+_,e[5]=a*h,e[9]=u*f-m,e[2]=m*f-u,e[6]=o*h,e[10]=_*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(tm,t,em)}lookAt(t,e,n){let s=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Wi.crossVectors(n,An),Wi.lengthSq()===0&&(Math.abs(n.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Wi.crossVectors(n,An)),Wi.normalize(),Ha.crossVectors(An,Wi),s[0]=Wi.x,s[4]=Ha.x,s[8]=An.x,s[1]=Wi.y,s[5]=Ha.y,s[9]=An.y,s[2]=Wi.z,s[6]=Ha.z,s[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],d=n[9],u=n[13],m=n[2],_=n[6],g=n[10],x=n[14],M=n[3],E=n[7],T=n[11],A=n[15],w=s[0],p=s[4],v=s[8],I=s[12],R=s[1],P=s[5],N=s[9],L=s[13],O=s[2],z=s[6],Q=s[10],G=s[14],Y=s[3],W=s[7],tt=s[11],gt=s[15];return r[0]=a*w+o*R+l*O+c*Y,r[4]=a*p+o*P+l*z+c*W,r[8]=a*v+o*N+l*Q+c*tt,r[12]=a*I+o*L+l*G+c*gt,r[1]=h*w+f*R+d*O+u*Y,r[5]=h*p+f*P+d*z+u*W,r[9]=h*v+f*N+d*Q+u*tt,r[13]=h*I+f*L+d*G+u*gt,r[2]=m*w+_*R+g*O+x*Y,r[6]=m*p+_*P+g*z+x*W,r[10]=m*v+_*N+g*Q+x*tt,r[14]=m*I+_*L+g*G+x*gt,r[3]=M*w+E*R+T*O+A*Y,r[7]=M*p+E*P+T*z+A*W,r[11]=M*v+E*N+T*Q+A*tt,r[15]=M*I+E*L+T*G+A*gt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],d=t[10],u=t[14],m=t[3],_=t[7],g=t[11],x=t[15],M=l*u-c*d,E=o*u-c*f,T=o*d-l*f,A=a*u-c*h,w=a*d-l*h,p=a*f-o*h;return e*(_*M-g*E+x*T)-n*(m*M-g*A+x*w)+s*(m*E-_*A+x*p)-r*(m*T-_*w+g*p)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],d=t[10],u=t[11],m=t[12],_=t[13],g=t[14],x=t[15],M=e*o-n*a,E=e*l-s*a,T=e*c-r*a,A=n*l-s*o,w=n*c-r*o,p=s*c-r*l,v=h*_-f*m,I=h*g-d*m,R=h*x-u*m,P=f*g-d*_,N=f*x-u*_,L=d*x-u*g,O=M*L-E*N+T*P+A*R-w*I+p*v;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/O;return t[0]=(o*L-l*N+c*P)*z,t[1]=(s*N-n*L-r*P)*z,t[2]=(_*p-g*w+x*A)*z,t[3]=(d*w-f*p-u*A)*z,t[4]=(l*R-a*L-c*I)*z,t[5]=(e*L-s*R+r*I)*z,t[6]=(g*T-m*p-x*E)*z,t[7]=(h*p-d*T+u*E)*z,t[8]=(a*N-o*R+c*v)*z,t[9]=(n*R-e*N-r*v)*z,t[10]=(m*w-_*T+x*M)*z,t[11]=(f*T-h*w-u*M)*z,t[12]=(o*I-a*P-l*v)*z,t[13]=(e*P-n*I+s*v)*z,t[14]=(_*E-m*A-g*M)*z,t[15]=(h*A-f*E+d*M)*z,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,d=r*c,u=r*h,m=r*f,_=a*h,g=a*f,x=o*f,M=l*c,E=l*h,T=l*f,A=n.x,w=n.y,p=n.z;return s[0]=(1-(_+x))*A,s[1]=(u+T)*A,s[2]=(m-E)*A,s[3]=0,s[4]=(u-T)*w,s[5]=(1-(d+x))*w,s[6]=(g+M)*w,s[7]=0,s[8]=(m+E)*p,s[9]=(g-M)*p,s[10]=(1-(d+_))*p,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Os.set(s[0],s[1],s[2]).length(),o=Os.set(s[4],s[5],s[6]).length(),l=Os.set(s[8],s[9],s[10]).length();r<0&&(a=-a),qn.copy(this);let c=1/a,h=1/o,f=1/l;return qn.elements[0]*=c,qn.elements[1]*=c,qn.elements[2]*=c,qn.elements[4]*=h,qn.elements[5]*=h,qn.elements[6]*=h,qn.elements[8]*=f,qn.elements[9]*=f,qn.elements[10]*=f,e.setFromRotationMatrix(qn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=Bn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-s),d=(e+t)/(e-t),u=(n+s)/(n-s),m,_;if(l)m=r/(a-r),_=a*r/(a-r);else if(o===Bn)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===$s)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=f,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Bn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-s),d=-(e+t)/(e-t),u=-(n+s)/(n-s),m,_;if(l)m=1/(a-r),_=a/(a-r);else if(o===Bn)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===$s)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=f,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};il.prototype.isMatrix4=!0;var Te=il,Os=new B,qn=new Te,tm=new B(0,0,0),em=new B(1,1,1),Wi=new B,Ha=new B,An=new B,ku=new Te,Vu=new zn,$n=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],f=s[2],d=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,u),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-me(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:Zt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ku.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ku,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vu.setFromEuler(this),this.setFromQuaternion(Vu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};$n.DEFAULT_ORDER="XYZ";var er=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},nm=0,Gu=new B,Bs=new zn,Ai=new Te,Wa=new B,Er=new B,im=new B,sm=new zn,Hu=new B(1,0,0),Wu=new B(0,1,0),Xu=new B(0,0,1),qu={type:"added"},rm={type:"removed"},zs={type:"childadded",child:null},bc={type:"childremoved",child:null},wc=!0,Tc=!0,dn=class i extends di{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=ur(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new B,e=new $n,n=new zn,s=new B(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Te},normalMatrix:{value:new $t}}),this.matrix=new Te,this.matrixWorld=new Te,this.matrixAutoUpdate=wc,this.matrixWorldAutoUpdate=Tc,this.matrixWorldNeedsUpdate=!1,this.layers=new er,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Bs.setFromAxisAngle(t,e),this.quaternion.multiply(Bs),this}rotateOnWorldAxis(t,e){return Bs.setFromAxisAngle(t,e),this.quaternion.premultiply(Bs),this}rotateX(t){return this.rotateOnAxis(Hu,t)}rotateY(t){return this.rotateOnAxis(Wu,t)}rotateZ(t){return this.rotateOnAxis(Xu,t)}translateOnAxis(t,e){return Gu.copy(t).applyQuaternion(this.quaternion),this.position.add(Gu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Hu,t)}translateY(t){return this.translateOnAxis(Wu,t)}translateZ(t){return this.translateOnAxis(Xu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ai.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Wa.copy(t):Wa.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ai.lookAt(Er,Wa,this.up):Ai.lookAt(Wa,Er,this.up),this.quaternion.setFromRotationMatrix(Ai),s&&(Ai.extractRotation(s.matrixWorld),Bs.setFromRotationMatrix(Ai),this.quaternion.premultiply(Bs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(qu),zs.child=t,this.dispatchEvent(zs),zs.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(rm),bc.child=t,this.dispatchEvent(bc),bc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ai.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ai.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ai),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(qu),zs.child=t,this.dispatchEvent(zs),zs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,t,im),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,sm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),d=a(t.skeletons),u=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tc=t}};dn.DEFAULT_UP=new B(0,1,0);var we=class extends dn{constructor(){super(),this.isGroup=!0,this.type="Group"}},am={type:"move"},nr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new we,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new we,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new we,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let _ of t.hand.values()){let g=e.getJointPose(_,n),x=this._getHandJoint(c,_);g!==null&&(x.matrix.fromArray(g.transform.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=g.radius),x.visible=g!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],d=h.position.distanceTo(f.position),u=.02,m=.005;c.inputState.pinching&&d>u+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=u-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(am)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new we;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},id={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qn={h:0,s:0,l:0},ps={h:0,s:0,l:0};function Ac(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Vt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=gn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,_e.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=_e.workingColorSpace){return this.r=t,this.g=e,this.b=n,_e.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=_e.workingColorSpace){if(t=Yp(t,1),e=me(e,0,1),n=me(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ac(a,r,t+1/3),this.g=Ac(a,r,t),this.b=Ac(a,r,t-1/3)}return _e.colorSpaceToWorking(this,s),this}setStyle(t,e=gn){function n(r){r!==void 0&&parseFloat(r)<1&&Zt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Zt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Zt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=gn){let n=id[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Zt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ii(t.r),this.g=Ii(t.g),this.b=Ii(t.b),this}copyLinearToSRGB(t){return this.r=Js(t.r),this.g=Js(t.g),this.b=Js(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=gn){return _e.workingToColorSpace(fn.copy(this),t),Math.round(me(fn.r*255,0,255))*65536+Math.round(me(fn.g*255,0,255))*256+Math.round(me(fn.b*255,0,255))}getHexString(t=gn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=_e.workingColorSpace){_e.workingToColorSpace(fn.copy(this),e);let n=fn.r,s=fn.g,r=fn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=_e.workingColorSpace){return _e.workingToColorSpace(fn.copy(this),e),t.r=fn.r,t.g=fn.g,t.b=fn.b,t}getStyle(t=gn){_e.workingToColorSpace(fn.copy(this),t);let e=fn.r,n=fn.g,s=fn.b;return t!==gn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Qn),this.setHSL(Qn.h+t,Qn.s+e,Qn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Qn),t.getHSL(ps),Qn.s===0&&(Qn.h=ps.h),ps.s===0&&(ps.h=Qn.h);let n=_c(Qn.h,ps.h,e),s=_c(Qn.s,ps.s,e),r=_c(Qn.l,ps.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},fn=new Vt;Vt.NAMES=id;var Vr=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Vt(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},vs=class extends dn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $n,this.environmentIntensity=1,this.environmentRotation=new $n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Yn=new B,Ei=new B,Ec=new B,Ri=new B,ks=new B,Vs=new B,Qu=new B,Rc=new B,Cc=new B,Pc=new B,Ic=new Ue,Lc=new Ue,Dc=new Ue,Gr=class i{constructor(t=new B,e=new B,n=new B){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Yn.subVectors(t,e),s.cross(Yn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Yn.subVectors(s,e),Ei.subVectors(n,e),Ec.subVectors(t,e);let a=Yn.dot(Yn),o=Yn.dot(Ei),l=Yn.dot(Ec),c=Ei.dot(Ei),h=Ei.dot(Ec),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let d=1/f,u=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-u-m,m,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ri)===null?!1:Ri.x>=0&&Ri.y>=0&&Ri.x+Ri.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Ri)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ri.x),l.addScaledVector(a,Ri.y),l.addScaledVector(o,Ri.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return Ic.setScalar(0),Lc.setScalar(0),Dc.setScalar(0),Ic.fromBufferAttribute(t,e),Lc.fromBufferAttribute(t,n),Dc.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Ic,r.x),a.addScaledVector(Lc,r.y),a.addScaledVector(Dc,r.z),a}static isFrontFacing(t,e,n,s){return Yn.subVectors(n,e),Ei.subVectors(t,e),Yn.cross(Ei).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Yn.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),Yn.cross(Ei).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;ks.subVectors(s,n),Vs.subVectors(r,n),Rc.subVectors(t,n);let l=ks.dot(Rc),c=Vs.dot(Rc);if(l<=0&&c<=0)return e.copy(n);Cc.subVectors(t,s);let h=ks.dot(Cc),f=Vs.dot(Cc);if(h>=0&&f<=h)return e.copy(s);let d=l*f-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(ks,a);Pc.subVectors(t,r);let u=ks.dot(Pc),m=Vs.dot(Pc);if(m>=0&&u<=m)return e.copy(r);let _=u*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Vs,o);let g=h*m-u*f;if(g<=0&&f-h>=0&&u-m>=0)return Qu.subVectors(r,s),o=(f-h)/(f-h+(u-m)),e.copy(s).addScaledVector(Qu,o);let x=1/(g+_+d);return a=_*x,o=d*x,e.copy(n).addScaledVector(ks,a).addScaledVector(Vs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},pi=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Zn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Zn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Zn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Zn):Zn.fromBufferAttribute(r,a),Zn.applyMatrix4(t.matrixWorld),this.expandByPoint(Zn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Xa.copy(n.boundingBox)),Xa.applyMatrix4(t.matrixWorld),this.union(Xa)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Zn),Zn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Rr),qa.subVectors(this.max,Rr),Gs.subVectors(t.a,Rr),Hs.subVectors(t.b,Rr),Ws.subVectors(t.c,Rr),!Nc(om,Gs,Hs,Ws,qa)))return!1;Xi.subVectors(Hs,Gs),qi.subVectors(Ws,Hs),ms.subVectors(Gs,Ws);let e=[0,-Xi.z,Xi.y,0,-qi.z,qi.y,0,-ms.z,ms.y,Xi.z,0,-Xi.x,qi.z,0,-qi.x,ms.z,0,-ms.x,-Xi.y,Xi.x,0,-qi.y,qi.x,0,-ms.y,ms.x,0];return Nc(e,Gs,Hs,Ws,qa)?(Qa.crossVectors(Xi,qi),e=[Qa.x,Qa.y,Qa.z],Nc(e,Gs,Hs,Ws,qa)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ci=[new B,new B,new B,new B,new B,new B,new B,new B],Zn=new B,Xa=new pi,Gs=new B,Hs=new B,Ws=new B,Xi=new B,qi=new B,ms=new B,Rr=new B,qa=new B,Qa=new B,gs=new B,om=[1,0,0,0,1,0,0,0,1];function Nc(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){gs.fromArray(i,r);let o=s.x*Math.abs(gs.x)+s.y*Math.abs(gs.y)+s.z*Math.abs(gs.z),l=t.dot(gs),c=e.dot(gs),h=n.dot(gs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ke=new B,Ya=new ct,lm=0,Kn=class extends di{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=$f,this.updateRanges=[],this.gpuType=Dn,this.version=0,this._normalizationScale=t!==void 0?Eh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ya.fromBufferAttribute(this,e),Ya.applyMatrix3(t),this.setXY(e,Ya.x,Ya.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix3(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix4(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyNormalMatrix(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.transformDirection(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Zp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Jp(t,this.array)}};var Hr=class extends Kn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Wr=class extends Kn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ze=class extends Kn{constructor(t,e,n){super(new Float32Array(t),e,n)}},cm=new pi,Cr=new B,Uc=new B,Zi=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):cm.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Cr.subVectors(t,this.center);let e=Cr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Cr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Uc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Cr.copy(t.center).add(Uc)),this.expandByPoint(Cr.copy(t.center).sub(Uc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},hm=0,On=new Te,Fc=new dn,Xs=new B,En=new pi,Pr=new pi,li=new B,Za=new B,Ja=new B,Cn=class i extends di{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hm++}),this.uuid=ur(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Xp(t)?Wr:Hr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new $t().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,n){return On.makeTranslation(t,e,n),this.applyMatrix4(On),this}scale(t,e,n){return On.makeScale(t,e,n),this.applyMatrix4(On),this}lookAt(t){return Fc.lookAt(t),Fc.updateMatrix(),this.applyMatrix4(Fc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ze(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Zt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];En.setFromBufferAttribute(r),this.morphTargetsRelative?(Za.addVectors(this.boundingBox.min,En.min),Ja.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(Za),this.boundingBox.expandByPoint(Ja)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Zi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let n=this.boundingSphere.center;if(En.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Pr.setFromBufferAttribute(o),this.morphTargetsRelative?(Za.addVectors(En.min,Pr.min),Ja.addVectors(En.max,Pr.max),En.expandByPoint(Za),En.expandByPoint(Ja)):(En.expandByPoint(Pr.min),En.expandByPoint(Pr.max))}En.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)li.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(li));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)li.fromBufferAttribute(o,c),l&&(Xs.fromBufferAttribute(t,c),li.add(Xs)),s=Math.max(s,n.distanceToSquared(li))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Kn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new B,l[I]=new B;let h=new B,f=new B,d=new B,u=new ct,m=new ct,_=new ct,g=new B,x=new B;function M(I,R,P){c[I]=c[R]=c[P]=1,h.fromBufferAttribute(n,I),f.fromBufferAttribute(n,R),d.fromBufferAttribute(n,P),u.fromBufferAttribute(r,I),m.fromBufferAttribute(r,R),_.fromBufferAttribute(r,P),f.sub(h),d.sub(h),m.sub(u),_.sub(u);let N=1/(m.x*_.y-_.x*m.y);isFinite(N)&&(g.copy(f).multiplyScalar(_.y).addScaledVector(d,-m.y).multiplyScalar(N),x.copy(d).multiplyScalar(m.x).addScaledVector(f,-_.x).multiplyScalar(N),o[I].add(g),o[R].add(g),o[P].add(g),l[I].add(x),l[R].add(x),l[P].add(x))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let I=0,R=E.length;I<R;++I){let P=E[I],N=P.start,L=P.count;for(let O=N,z=Math.min(t.count,N+L);O<z;O+=3)M(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let T=new B,A=new B,w=new B,p=new B;function v(I){w.fromBufferAttribute(s,I),p.copy(w);let R=o[I];T.copy(R),T.sub(w.multiplyScalar(w.dot(R))).normalize(),T.lengthSq()===0&&(Math.abs(p.x)<.9?T.set(1,0,0):T.set(0,1,0),T.crossVectors(p,T).normalize()),A.crossVectors(p,R);let N=A.dot(l[I])<0?-1:1;a.setXYZW(I,T.x,T.y,T.z,N)}for(let I=0,R=n.count;I<R;++I)c[I]&&v(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Kn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let s=new B,r=new B,a=new B,o=new B,l=new B,c=new B,h=new B,f=new B;if(t)for(let d=0,u=t.count;d<u;d+=3){let m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,u=e.count;d<u;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)li.fromBufferAttribute(t,e),li.normalize(),t.setXYZ(e,li.x,li.y,li.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,d=new c.constructor(l.length*h),u=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?u=l[_]*o.data.stride+o.offset:u=l[_]*h;for(let x=0;x<h;x++)d[m++]=c[u++]}return new Kn(d,h,f)}if(this.index===null)return Zt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let d=c[h],u=t(d,n);l.push(u)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,d=c.length;f<d;f++){let u=c[f];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let d=0,u=f.length;d<u;d++)h.push(f[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Oc=new B,um=new B,fm=new $t,Jn=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Oc.subVectors(n,e).cross(um.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Oc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||fm.getNormalMatrix(t),s=this.coplanarPoint(Oc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},dm=0,Ji=class extends di{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=ur(),this.name="",this.type="Material",this.blending=cr,this.side=es,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rh,this.blendDst=ah,this.blendEquation=ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Vt(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=qf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vo,this.stencilZFail=vo,this.stencilZPass=vo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Zt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Vt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Jn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ct().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Pi=new B,Bc=new B,Ka=new B,$a=new B,Xr=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Pi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Pi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Pi.copy(this.origin).addScaledVector(this.direction,e),Pi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Bc.copy(t).add(e).multiplyScalar(.5),Ka.copy(e).sub(t).normalize(),$a.copy(this.origin).sub(Bc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ka),o=$a.dot(this.direction),l=-$a.dot(Ka),c=$a.lengthSq(),h=Math.abs(1-a*a),f,d,u,m;if(h>0)if(f=a*l-o,d=a*o-l,m=r*h,f>=0)if(d>=-m)if(d<=m){let _=1/h;f*=_,d*=_,u=f*(f+a*d+2*o)+d*(a*f+d+2*l)+c}else d=r,f=Math.max(0,-(a*d+o)),u=-f*f+d*(d+2*l)+c;else d=-r,f=Math.max(0,-(a*d+o)),u=-f*f+d*(d+2*l)+c;else d<=-m?(f=Math.max(0,-(-a*r+o)),d=f>0?-r:Math.min(Math.max(-r,-l),r),u=-f*f+d*(d+2*l)+c):d<=m?(f=0,d=Math.min(Math.max(-r,-l),r),u=d*(d+2*l)+c):(f=Math.max(0,-(a*r+o)),d=f>0?r:Math.min(Math.max(-r,-l),r),u=-f*f+d*(d+2*l)+c);else d=a>0?-r:r,f=Math.max(0,-(a*d+o)),u=-f*f+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Bc).addScaledVector(Ka,d),u}intersectSphere(t,e){if(t.radius<0)return null;Pi.subVectors(t.center,this.origin);let n=Pi.dot(this.direction),s=Pi.dot(Pi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-d.z)*f,l=(t.max.z-d.z)*f):(o=(t.max.z-d.z)*f,l=(t.min.z-d.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Pi)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,d=t.y-a.y,u=t.z-a.z,m=e.x-a.x,_=e.y-a.y,g=e.z-a.z,x=n.x-a.x,M=n.y-a.y,E=n.z-a.z,T=Math.abs(l),A=Math.abs(c),w=Math.abs(h),p,v,I,R,P,N,L,O,z,Q,G,Y;if(T>=A&&T>=w?(I=l,N=f,z=m,Y=x,l>=0?(p=c,v=h,R=d,P=u,L=_,O=g,Q=M,G=E):(p=h,v=c,R=u,P=d,L=g,O=_,Q=E,G=M)):A>=w?(I=c,N=d,z=_,Y=M,c>=0?(p=h,v=l,R=u,P=f,L=g,O=m,Q=E,G=x):(p=l,v=h,R=f,P=u,L=m,O=g,Q=x,G=E)):(I=h,N=u,z=g,Y=E,h>=0?(p=l,v=c,R=f,P=d,L=m,O=_,Q=x,G=M):(p=c,v=l,R=d,P=f,L=_,O=m,Q=M,G=x)),I===0)return null;let W=p/I,tt=v/I,gt=1/I,Pt=R-W*N,te=P-tt*N,Z=L-W*z,St=O-tt*z,Lt=Q-W*Y,Wt=G-tt*Y,bt=Lt*St-Wt*Z,Xt=Pt*Wt-te*Lt,Fe=Z*te-St*Pt;if(s){if(bt<0||Xt<0||Fe<0)return null}else if((bt<0||Xt<0||Fe<0)&&(bt>0||Xt>0||Fe>0))return null;let qt=bt+Xt+Fe;if(qt===0)return null;let ue=gt*(bt*N+Xt*z+Fe*Y);return(qt>0?ue<0:ue>0)?null:this.at(ue/qt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Li=class extends Ji{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Yu=new Te,xs=new Xr,ja=new Zi,Zu=new B,to=new B,eo=new B,no=new B,Ju=new B,Ku=new B,$u=new B,io=new ct,so=new ct,ro=new ct,zc=new Ue,ao=new Ue,ju=new B,oo=new B,qe=class extends dn{constructor(t=new Cn,e=new Li){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){ao.setScalar(0);for(let c=0,h=a.length;c<h;c++){let f=l[c];f!==0&&(zc.fromBufferAttribute(a[c],e),o?ao.addScaledVector(zc,f):ao.addScaledVector(zc.sub(n),f))}n.add(ao)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ja.copy(n.boundingSphere),ja.applyMatrix4(r),xs.copy(t.ray).recast(t.near),!(ja.containsPoint(xs.origin)===!1&&(xs.intersectSphere(ja,Zu)===null||xs.origin.distanceToSquared(Zu)>(t.far-t.near)**2))&&(Yu.copy(r).invert(),xs.copy(t.ray).applyMatrix4(Yu),!(n.boundingBox!==null&&xs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,xs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,d=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let g=d[m],x=a[g.materialIndex],M=Math.max(g.start,u.start),E=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let T=M,A=E;T<A;T+=3){let w=o.getX(T),p=o.getX(T+1),v=o.getX(T+2);s=lo(this,x,t,n,c,h,f,w,p,v),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,u.start),_=Math.min(o.count,u.start+u.count);for(let g=m,x=_;g<x;g+=3){let M=o.getX(g),E=o.getX(g+1),T=o.getX(g+2);s=lo(this,a,t,n,c,h,f,M,E,T),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let g=d[m],x=a[g.materialIndex],M=Math.max(g.start,u.start),E=Math.min(l.count,Math.min(g.start+g.count,u.start+u.count));for(let T=M,A=E;T<A;T+=3){let w=T,p=T+1,v=T+2;s=lo(this,x,t,n,c,h,f,w,p,v),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,u.start),_=Math.min(l.count,u.start+u.count);for(let g=m,x=_;g<x;g+=3){let M=g,E=g+1,T=g+2;s=lo(this,a,t,n,c,h,f,M,E,T),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function pm(i,t,e,n,s,r,a,o){let l;if(t.side===an?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===es,o),l===null)return null;oo.copy(o),oo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(oo);return c<e.near||c>e.far?null:{distance:c,point:oo.clone(),object:i}}function lo(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,to),i.getVertexAttribute("position",l,eo),i.getVertexAttribute("position",c,no);let h=pm(i,t,e,n,to,eo,no,ju);if(h){let f=new B;Gr.getBarycoord(ju,to,eo,no,f),s&&(i.getVertexAttribute("uv",o,io),i.getVertexAttribute("uv",l,so),i.getVertexAttribute("uv",c,ro),h.uv=new ct().addScaledVector(io,f.x).addScaledVector(so,f.y).addScaledVector(ro,f.z)),r&&(i.getVertexAttribute("uv1",o,io),i.getVertexAttribute("uv1",l,so),i.getVertexAttribute("uv1",c,ro),h.uv1=new ct().addScaledVector(io,f.x).addScaledVector(so,f.y).addScaledVector(ro,f.z)),a&&(i.getVertexAttribute("normal",o,Ju),i.getVertexAttribute("normal",l,Ku),i.getVertexAttribute("normal",c,$u),h.normal=new B().addScaledVector(Ju,f.x).addScaledVector(Ku,f.y).addScaledVector($u,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new B,materialIndex:0};Gr.getNormal(to,eo,no,d.normal),h.face=d,h.barycoord=f}return h}var qr=class extends yn{constructor(t=null,e=1,n=1,s,r,a,o,l,c=He,h=He,f,d){super(null,a,o,l,c,h,s,r,f,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qr=class extends Kn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},qs=new Te,tf=new Te,co=[],ef=new pi,mm=new Te,Ir=new qe,Lr=new Zi,kn=class extends qe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Qr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,mm)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new pi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,qs),ef.copy(t.boundingBox).applyMatrix4(qs),this.boundingBox.union(ef)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Zi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,qs),Lr.copy(t.boundingSphere).applyMatrix4(qs),this.boundingSphere.union(Lr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ir.geometry=this.geometry,Ir.material=this.material,Ir.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lr.copy(this.boundingSphere),Lr.applyMatrix4(n),t.ray.intersectsSphere(Lr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,qs),tf.multiplyMatrices(n,qs),Ir.matrixWorld=tf,Ir.raycast(t,co);for(let a=0,o=co.length;a<o;a++){let l=co[a];l.instanceId=r,l.object=this,e.push(l)}co.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Qr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new qr(new Float32Array(s*this.count),s,this.count,ll,Dn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},_s=new Zi,gm=new ct(.5,.5),ho=new B,Ki=class{constructor(t=new Jn,e=new Jn,n=new Jn,s=new Jn,r=new Jn,a=new Jn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Bn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],d=r[6],u=r[7],m=r[8],_=r[9],g=r[10],x=r[11],M=r[12],E=r[13],T=r[14],A=r[15];if(s[0].setComponents(c-a,u-h,x-m,A-M).normalize(),s[1].setComponents(c+a,u+h,x+m,A+M).normalize(),s[2].setComponents(c+o,u+f,x+_,A+E).normalize(),s[3].setComponents(c-o,u-f,x-_,A-E).normalize(),n)s[4].setComponents(l,d,g,T).normalize(),s[5].setComponents(c-l,u-d,x-g,A-T).normalize();else if(s[4].setComponents(c-l,u-d,x-g,A-T).normalize(),e===Bn)s[5].setComponents(c+l,u+d,x+g,A+T).normalize();else if(e===$s)s[5].setComponents(l,d,g,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),_s.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),_s.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(_s)}intersectsSprite(t){_s.center.set(0,0,0);let e=gm.distanceTo(t.center);return _s.radius=.7071067811865476+e,_s.applyMatrix4(t.matrixWorld),this.intersectsSphere(_s)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ho.x=s.normal.x>0?t.max.x:t.min.x,ho.y=s.normal.y>0?t.max.y:t.min.y,ho.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ho)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nf=new Te,No=class i{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];nf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ki),n[s].setFromProjectionMatrix(nf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ki),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Yr=class extends yn{constructor(t=[],e=Ui,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Di=class extends yn{constructor(t,e,n=jn,s,r,a,o=He,l=He,c,h=fi,f=1){if(h!==fi&&h!==xi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:f};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new tr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Zr=class extends Di{constructor(t,e=jn,n=Ui,s,r,a=He,o=He,l,c=fi){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Jr=class extends yn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ir=class i extends Cn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],d=0,u=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ze(c,3)),this.setAttribute("normal",new ze(h,3)),this.setAttribute("uv",new ze(f,2));function m(_,g,x,M,E,T,A,w,p,v,I){let R=T/p,P=A/v,N=T/2,L=A/2,O=w/2,z=p+1,Q=v+1,G=0,Y=0,W=new B;for(let tt=0;tt<Q;tt++){let gt=tt*P-L;for(let Pt=0;Pt<z;Pt++){let te=Pt*R-N;W[_]=te*M,W[g]=gt*E,W[x]=O,c.push(W.x,W.y,W.z),W[_]=0,W[g]=0,W[x]=w>0?1:-1,h.push(W.x,W.y,W.z),f.push(Pt/p),f.push(1-tt/v),G+=1}}for(let tt=0;tt<v;tt++)for(let gt=0;gt<p;gt++){let Pt=d+gt+z*tt,te=d+gt+z*(tt+1),Z=d+(gt+1)+z*(tt+1),St=d+(gt+1)+z*tt;l.push(Pt,te,St),l.push(te,Z,St),Y+=6}o.addGroup(u,Y,I),u+=Y,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Pn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Zt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,u=(a-h)/d;return(s+u)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new ct:new B);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new B,s=[],r=[],a=[],o=new B,l=new Te;for(let u=0;u<=t;u++){let m=u/t;s[u]=this.getTangentAt(m,new B)}r[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),f=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),a[u]=a[u-1].clone(),o.crossVectors(s[u-1],s[u]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(me(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(l.makeRotationAxis(o,m))}a[u].crossVectors(s[u],r[u])}if(e===!0){let u=Math.acos(me(r[0].dot(r[t]),-1,1));u/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(u=-u);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],u*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},sr=class extends Pn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ct){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),d=l-this.aX,u=c-this.aY;l=d*h-u*f+this.aX,c=d*f+u*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Uo=class extends sr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Rh(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,u=(o-a)/h-(l-a)/(h+f)+(l-o)/f;d*=h,u*=h,s(a,o,d,u)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var sf=new B,rf=new B,kc=new Rh,Vc=new Rh,Gc=new Rh,Fo=class extends Pn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new B){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(rf.subVectors(s[0],s[1]).add(s[0]),c=rf);let f=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(sf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=sf),this.curveType==="centripetal"||this.curveType==="chordal"){let u=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(f),u),_=Math.pow(f.distanceToSquared(d),u),g=Math.pow(d.distanceToSquared(h),u);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),kc.initNonuniformCatmullRom(c.x,f.x,d.x,h.x,m,_,g),Vc.initNonuniformCatmullRom(c.y,f.y,d.y,h.y,m,_,g),Gc.initNonuniformCatmullRom(c.z,f.z,d.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(kc.initCatmullRom(c.x,f.x,d.x,h.x,this.tension),Vc.initCatmullRom(c.y,f.y,d.y,h.y,this.tension),Gc.initCatmullRom(c.z,f.z,d.z,h.z,this.tension));return n.set(kc.calc(l),Vc.calc(l),Gc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function af(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function xm(i,t){let e=1-i;return e*e*t}function _m(i,t){return 2*(1-i)*i*t}function vm(i,t){return i*i*t}function Nr(i,t,e,n){return xm(i,t)+_m(i,e)+vm(i,n)}function ym(i,t){let e=1-i;return e*e*e*t}function Mm(i,t){let e=1-i;return 3*e*e*i*t}function Sm(i,t){return 3*(1-i)*i*i*t}function bm(i,t){return i*i*i*t}function Ur(i,t,e,n,s){return ym(i,t)+Mm(i,e)+Sm(i,n)+bm(i,s)}var Kr=class extends Pn{constructor(t=new ct,e=new ct,n=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ur(t,s.x,r.x,a.x,o.x),Ur(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Oo=class extends Pn{constructor(t=new B,e=new B,n=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new B){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ur(t,s.x,r.x,a.x,o.x),Ur(t,s.y,r.y,a.y,o.y),Ur(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},$r=class extends Pn{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Bo=class extends Pn{constructor(t=new B,e=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new B){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new B){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},jr=class extends Pn{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Nr(t,s.x,r.x,a.x),Nr(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zo=class extends Pn{constructor(t=new B,e=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new B){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Nr(t,s.x,r.x,a.x),Nr(t,s.y,r.y,a.y),Nr(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ta=class extends Pn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],f=s[a>s.length-3?s.length-1:a+2];return n.set(af(o,l.x,c.x,h.x,f.x),af(o,l.y,c.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},Yc=Object.freeze({__proto__:null,ArcCurve:Uo,CatmullRomCurve3:Fo,CubicBezierCurve:Kr,CubicBezierCurve3:Oo,EllipseCurve:sr,LineCurve:$r,LineCurve3:Bo,QuadraticBezierCurve:jr,QuadraticBezierCurve3:zo,SplineCurve:ta}),ko=class extends Pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Yc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Yc[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Ni=class extends ko{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new $r(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new jr(this.currentPoint.clone(),new ct(t,e),new ct(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new Kr(this.currentPoint.clone(),new ct(t,e),new ct(n,s),new ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ta(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new sr(t,e,n,s,r,a,o,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Vn=class extends Ni{constructor(t){super(t),this.uuid=ur(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Ni().fromJSON(s))}return this}};function wm(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=sd(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Cm(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,f=l;for(let d=e;d<s;d+=e){let u=i[d],m=i[d+1];u<o&&(o=u),m<l&&(l=m),u>h&&(h=u),m>f&&(f=m)}c=Math.max(h-o,f-l),c=c!==0?32767/c:0}return ea(r,a,e,o,l,c,0),a}function sd(i,t,e,n,s){let r;if(s===km(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=of(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=of(a/n|0,i[a],i[a+1],r);return r&&rr(r,r.next)&&(ia(r),r=r.next),r}function ys(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(rr(e,e.next)||Ge(e.prev,e,e.next)===0)){if(ia(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ea(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Nm(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Am(i,n,s,r):Tm(i)){t.push(l.i,i.i,c.i),ia(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Em(ys(i),t),ea(i,t,e,n,s,r,2)):a===2&&Rm(i,t,e,n,s,r):ea(ys(i),t,e,n,s,r,1);break}}}function Tm(i){let t=i.prev,e=i,n=i.next;if(Ge(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),f=Math.min(o,l,c),d=Math.max(s,r,a),u=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=f&&m.y<=u&&Dr(s,o,r,l,a,c,m.x,m.y)&&Ge(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Am(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Ge(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,f=r.y,d=a.y,u=Math.min(o,l,c),m=Math.min(h,f,d),_=Math.max(o,l,c),g=Math.max(h,f,d),x=Zc(u,m,t,e,n),M=Zc(_,g,t,e,n),E=i.prevZ,T=i.nextZ;for(;E&&E.z>=x&&T&&T.z<=M;){if(E.x>=u&&E.x<=_&&E.y>=m&&E.y<=g&&E!==s&&E!==a&&Dr(o,h,l,f,c,d,E.x,E.y)&&Ge(E.prev,E,E.next)>=0||(E=E.prevZ,T.x>=u&&T.x<=_&&T.y>=m&&T.y<=g&&T!==s&&T!==a&&Dr(o,h,l,f,c,d,T.x,T.y)&&Ge(T.prev,T,T.next)>=0))return!1;T=T.nextZ}for(;E&&E.z>=x;){if(E.x>=u&&E.x<=_&&E.y>=m&&E.y<=g&&E!==s&&E!==a&&Dr(o,h,l,f,c,d,E.x,E.y)&&Ge(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;T&&T.z<=M;){if(T.x>=u&&T.x<=_&&T.y>=m&&T.y<=g&&T!==s&&T!==a&&Dr(o,h,l,f,c,d,T.x,T.y)&&Ge(T.prev,T,T.next)>=0)return!1;T=T.nextZ}return!0}function Em(i,t){let e=i;do{let n=e.prev,s=e.next.next;!rr(n,s)&&ad(n,e,e.next,s)&&na(n,s)&&na(s,n)&&(t.push(n.i,e.i,s.i),ia(e),ia(e.next),e=i=s),e=e.next}while(e!==i);return ys(e)}function Rm(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Om(a,o)){let l=od(a,o);a=ys(a,a.next),l=ys(l,l.next),ea(a,t,e,n,s,r,0),ea(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Cm(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=sd(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Fm(c))}s.sort(Pm);for(let r=0;r<s.length;r++)e=Im(s[r],e);return e}function Pm(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Im(i,t){let e=Lm(i,t);if(!e)return t;let n=od(e,i);return ys(n,n.next),ys(e,e.next)}function Lm(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(rr(i,e))return e;do{if(rr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let f=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&rd(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let f=Math.abs(s-e.y)/(n-e.x);na(e,i)&&(f<h||f===h&&(e.x>a.x||e.x===a.x&&Dm(a,e)))&&(a=e,h=f)}e=e.next}while(e!==o);return a}function Dm(i,t){return Ge(i.prev,i,t.prev)<0&&Ge(t.next,i,i.next)<0}function Nm(i,t,e,n){let s=i;do s.z===0&&(s.z=Zc(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Um(s)}function Um(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Zc(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Fm(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function rd(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Dr(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&rd(i,t,e,n,s,r,a,o)}function Om(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Bm(i,t)&&(na(i,t)&&na(t,i)&&zm(i,t)&&(Ge(i.prev,i,t.prev)||Ge(i,t.prev,t))||rr(i,t)&&Ge(i.prev,i,i.next)>0&&Ge(t.prev,t,t.next)>0)}function Ge(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function rr(i,t){return i.x===t.x&&i.y===t.y}function ad(i,t,e,n){let s=fo(Ge(i,t,e)),r=fo(Ge(i,t,n)),a=fo(Ge(e,n,i)),o=fo(Ge(e,n,t));return!!(s!==r&&a!==o||s===0&&uo(i,e,t)||r===0&&uo(i,n,t)||a===0&&uo(e,i,n)||o===0&&uo(e,t,n))}function uo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function fo(i){return i>0?1:i<0?-1:0}function Bm(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&ad(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function na(i,t){return Ge(i.prev,i,i.next)<0?Ge(i,t,i.next)>=0&&Ge(i,i.prev,t)>=0:Ge(i,t,i.prev)<0||Ge(i,i.next,t)<0}function zm(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function od(i,t){let e=Jc(i.i,i.x,i.y),n=Jc(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function of(i,t,e,n){let s=Jc(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ia(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Jc(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function km(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Kc=class{static triangulate(t,e,n=2){return wm(t,e,n)}},Yi=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];lf(t),cf(n,t);let a=t.length;e.forEach(lf);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,cf(n,e[l]);let o=Kc.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function lf(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function cf(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var sa=class i extends Cn{constructor(t=new Vn([new ct(.5,.5),new ct(-.5,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new ze(s,3)),this.setAttribute("uv",new ze(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,u=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:u-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,x=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:Vm,E,T=!1,A,w,p,v;if(x){E=x.getSpacedPoints(h),T=!0,d=!1;let et=x.isCatmullRomCurve3?x.closed:!1;A=x.computeFrenetFrames(h,et),w=new B,p=new B,v=new B}d||(g=0,u=0,m=0,_=0);let I=o.extractPoints(c),R=I.shape,P=I.holes;!Yi.isClockWise(R)&&(R=R.reverse());for(let et=0,dt=P.length;et<dt;et++){let lt=P[et];Yi.isClockWise(lt)&&(P[et]=lt.reverse())}function L(et){let lt=10000000000000001e-36,It=et[0];for(let yt=1;yt<=et.length;yt++){let ie=yt%et.length,zt=et[ie],fe=zt.x-It.x,ge=zt.y-It.y,Se=fe*fe+ge*ge,F=Math.max(Math.abs(zt.x),Math.abs(zt.y),Math.abs(It.x),Math.abs(It.y)),Ze=lt*F*F;if(Se<=Ze){et.splice(ie,1),yt--;continue}It=zt}}L(R),P.forEach(L);let O=P.length,z=R;for(let et=0;et<O;et++){let dt=P[et];R=R.concat(dt)}function Q(et,dt,lt){return dt||Yt("ExtrudeGeometry: vec does not exist"),et.clone().addScaledVector(dt,lt)}let G=R.length;function Y(et,dt,lt){let It,yt,ie,zt=et.x-dt.x,fe=et.y-dt.y,ge=lt.x-et.x,Se=lt.y-et.y,F=zt*zt+fe*fe,Ze=zt*Se-fe*ge;if(Math.abs(Ze)>Number.EPSILON){let de=Math.sqrt(F),Ie=Math.sqrt(ge*ge+Se*Se),ut=dt.x-fe/de,We=dt.y+zt/de,Qt=lt.x-Se/Ie,jt=lt.y+ge/Ie,C=((Qt-ut)*Se-(jt-We)*ge)/(zt*Se-fe*ge);It=ut+zt*C-et.x,yt=We+fe*C-et.y;let S=It*It+yt*yt;if(S<=2)return new ct(It,yt);ie=Math.sqrt(S/2)}else{let de=!1;zt>Number.EPSILON?ge>Number.EPSILON&&(de=!0):zt<-Number.EPSILON?ge<-Number.EPSILON&&(de=!0):Math.sign(fe)===Math.sign(Se)&&(de=!0),de?(It=-fe,yt=zt,ie=Math.sqrt(F)):(It=zt,yt=fe,ie=Math.sqrt(F/2))}return new ct(It/ie,yt/ie)}let W=[];for(let et=0,dt=z.length,lt=dt-1,It=et+1;et<dt;et++,lt++,It++)lt===dt&&(lt=0),It===dt&&(It=0),W[et]=Y(z[et],z[lt],z[It]);let tt=[],gt,Pt=W.concat();for(let et=0,dt=O;et<dt;et++){let lt=P[et];gt=[];for(let It=0,yt=lt.length,ie=yt-1,zt=It+1;It<yt;It++,ie++,zt++)ie===yt&&(ie=0),zt===yt&&(zt=0),gt[It]=Y(lt[It],lt[ie],lt[zt]);tt.push(gt),Pt=Pt.concat(gt)}let te;if(g===0)te=Yi.triangulateShape(z,P);else{let et=[],dt=[];for(let lt=0;lt<g;lt++){let It=lt/g,yt=u*Math.cos(It*Math.PI/2),ie=m*Math.sin(It*Math.PI/2)+_;for(let zt=0,fe=z.length;zt<fe;zt++){let ge=Q(z[zt],W[zt],ie);Xt(ge.x,ge.y,-yt),It===0&&et.push(ge)}for(let zt=0,fe=O;zt<fe;zt++){let ge=P[zt];gt=tt[zt];let Se=[];for(let F=0,Ze=ge.length;F<Ze;F++){let de=Q(ge[F],gt[F],ie);Xt(de.x,de.y,-yt),It===0&&Se.push(de)}It===0&&dt.push(Se)}}te=Yi.triangulateShape(et,dt)}let Z=te.length,St=m+_;for(let et=0;et<G;et++){let dt=d?Q(R[et],Pt[et],St):R[et];T?(p.copy(A.normals[0]).multiplyScalar(dt.x),w.copy(A.binormals[0]).multiplyScalar(dt.y),v.copy(E[0]).add(p).add(w),Xt(v.x,v.y,v.z)):Xt(dt.x,dt.y,0)}for(let et=1;et<=h;et++)for(let dt=0;dt<G;dt++){let lt=d?Q(R[dt],Pt[dt],St):R[dt];T?(p.copy(A.normals[et]).multiplyScalar(lt.x),w.copy(A.binormals[et]).multiplyScalar(lt.y),v.copy(E[et]).add(p).add(w),Xt(v.x,v.y,v.z)):Xt(lt.x,lt.y,f/h*et)}for(let et=g-1;et>=0;et--){let dt=et/g,lt=u*Math.cos(dt*Math.PI/2),It=m*Math.sin(dt*Math.PI/2)+_;for(let yt=0,ie=z.length;yt<ie;yt++){let zt=Q(z[yt],W[yt],It);Xt(zt.x,zt.y,f+lt)}for(let yt=0,ie=P.length;yt<ie;yt++){let zt=P[yt];gt=tt[yt];for(let fe=0,ge=zt.length;fe<ge;fe++){let Se=Q(zt[fe],gt[fe],It);T?Xt(Se.x,Se.y+E[h-1].y,E[h-1].x+lt):Xt(Se.x,Se.y,f+lt)}}}Lt(),Wt();function Lt(){let et=s.length/3;if(d){let dt=0,lt=G*dt;for(let It=0;It<Z;It++){let yt=te[It];Fe(yt[2]+lt,yt[1]+lt,yt[0]+lt)}dt=h+g*2,lt=G*dt;for(let It=0;It<Z;It++){let yt=te[It];Fe(yt[0]+lt,yt[1]+lt,yt[2]+lt)}}else{for(let dt=0;dt<Z;dt++){let lt=te[dt];Fe(lt[2],lt[1],lt[0])}for(let dt=0;dt<Z;dt++){let lt=te[dt];Fe(lt[0]+G*h,lt[1]+G*h,lt[2]+G*h)}}n.addGroup(et,s.length/3-et,0)}function Wt(){let et=s.length/3,dt=0;bt(z,dt),dt+=z.length;for(let lt=0,It=P.length;lt<It;lt++){let yt=P[lt];bt(yt,dt),dt+=yt.length}n.addGroup(et,s.length/3-et,1)}function bt(et,dt){let lt=et.length;for(;--lt>=0;){let It=lt,yt=lt-1;yt<0&&(yt=et.length-1);for(let ie=0,zt=h+g*2;ie<zt;ie++){let fe=G*ie,ge=G*(ie+1),Se=dt+It+fe,F=dt+yt+fe,Ze=dt+yt+ge,de=dt+It+ge;qt(Se,F,Ze,de)}}}function Xt(et,dt,lt){l.push(et),l.push(dt),l.push(lt)}function Fe(et,dt,lt){ue(et),ue(dt),ue(lt);let It=s.length/3,yt=M.generateTopUV(n,s,It-3,It-2,It-1);ye(yt[0]),ye(yt[1]),ye(yt[2])}function qt(et,dt,lt,It){ue(et),ue(dt),ue(It),ue(dt),ue(lt),ue(It);let yt=s.length/3,ie=M.generateSideWallUV(n,s,yt-6,yt-3,yt-2,yt-1);ye(ie[0]),ye(ie[1]),ye(ie[3]),ye(ie[1]),ye(ie[2]),ye(ie[3])}function ue(et){s.push(l[et*3+0]),s.push(l[et*3+1]),s.push(l[et*3+2])}function ye(et){r.push(et.x),r.push(et.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Gm(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Yc[s.type]().fromJSON(s)),new i(n,t.options)}},Vm={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new ct(r,a),new ct(o,l),new ct(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],f=t[n*3+2],d=t[s*3],u=t[s*3+1],m=t[s*3+2],_=t[r*3],g=t[r*3+1],x=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ct(a,1-l),new ct(c,1-f),new ct(d,1-m),new ct(_,1-x)]:[new ct(o,1-l),new ct(h,1-f),new ct(u,1-m),new ct(g,1-x)]}};function Gm(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Ms=class i extends Cn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,f=t/o,d=e/l,u=[],m=[],_=[],g=[];for(let x=0;x<h;x++){let M=x*d-a;for(let E=0;E<c;E++){let T=E*f-r;m.push(T,-M,0),_.push(0,0,1),g.push(E/o),g.push(1-x/l)}}for(let x=0;x<l;x++)for(let M=0;M<o;M++){let E=M+c*x,T=M+c*(x+1),A=M+1+c*(x+1),w=M+1+c*x;u.push(E,T,w),u.push(T,A,w)}this.setIndex(u),this.setAttribute("position",new ze(m,3)),this.setAttribute("normal",new ze(_,3)),this.setAttribute("uv",new ze(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ra=class i extends Cn{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],f=t,d=(e-t)/s,u=new B,m=new ct;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){let x=r+g/n*a;u.x=f*Math.cos(x),u.y=f*Math.sin(x),l.push(u.x,u.y,u.z),c.push(0,0,1),m.x=(u.x/e+1)/2,m.y=(u.y/e+1)/2,h.push(m.x,m.y)}f+=d}for(let _=0;_<s;_++){let g=_*(n+1);for(let x=0;x<n;x++){let M=x+g,E=M,T=M+n+1,A=M+n+2,w=M+1;o.push(E,T,w),o.push(T,A,w)}}this.setIndex(o),this.setAttribute("position",new ze(l,3)),this.setAttribute("normal",new ze(c,3)),this.setAttribute("uv",new ze(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var ar=class i extends Cn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new B,d=new B,u=[],m=[],_=[],g=[];for(let x=0;x<=n;x++){let M=[],E=x/n,T=a+E*o,A=t*Math.cos(T),w=Math.sqrt(t*t-A*A),p=0;x===0&&a===0?p=.5/e:x===n&&l===Math.PI&&(p=-.5/e);for(let v=0;v<=e;v++){let I=v/e,R=s+I*r;f.x=-w*Math.cos(R),f.y=A,f.z=w*Math.sin(R),m.push(f.x,f.y,f.z),d.copy(f).normalize(),_.push(d.x,d.y,d.z),g.push(I+p,1-E),M.push(c++)}h.push(M)}for(let x=0;x<n;x++)for(let M=0;M<e;M++){let E=h[x][M+1],T=h[x][M],A=h[x+1][M],w=h[x+1][M+1];(x!==0||a>0)&&u.push(E,T,w),(x!==n-1||l<Math.PI)&&u.push(T,A,w)}this.setIndex(u),this.setAttribute("position",new ze(m,3)),this.setAttribute("normal",new ze(_,3)),this.setAttribute("uv",new ze(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Es(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(hf(s))s.isRenderTargetTexture?(Zt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(hf(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function pn(i){let t={};for(let e=0;e<i.length;e++){let n=Es(i[e]);for(let s in n)t[s]=n[s]}return t}function hf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Hm(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Ch(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:_e.workingColorSpace}var ld={clone:Es,merge:pn},Wm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,In=class extends Ji{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wm,this.fragmentShader=Xm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Es(t.uniforms),this.uniformsGroups=Hm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Vt().setHex(s.value);break;case"v2":this.uniforms[n].value=new ct().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ue().fromArray(s.value);break;case"m3":this.uniforms[n].value=new $t().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Te().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Vo=class extends In{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},aa=class extends Ji{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Vt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Vt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gl,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Go=class extends Ji{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Wf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ho=class extends Ji{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Qs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function po(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var $i=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Wo=class extends $i{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xc,endingEnd:Xc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case qc:r=t,o=2*e-n;break;case Qc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case qc:a=t,l=2*n-e;break;case Qc:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,u=this._weightNext,m=(n-e)/(s-e),_=m*m,g=_*m,x=-d*g+2*d*_-d*m,M=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*m+1,E=(-1-u)*g+(1.5+u)*_+.5*m,T=u*g-u*_;for(let A=0;A!==o;++A)r[A]=x*a[h+A]+M*a[c+A]+E*a[l+A]+T*a[f+A];return r}},Xo=class extends $i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),f=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*f+a[l+d]*h;return r}},qo=class extends $i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Qo=class extends $i{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let m=(n-e)/(s-e),_=1-m;for(let g=0;g!==o;++g)r[g]=a[c+g]*_+a[l+g]*m;return r}let d=o*2,u=t-1;for(let m=0;m!==o;++m){let _=a[c+m],g=a[l+m],x=u*d+m*2,M=f[x],E=f[x+1],T=t*d+m*2,A=h[T],w=h[T+1],p=Qm(n,e,M,A,s);r[m]=cd(p,_,E,w,g)}return r}};function cd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function qm(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Qm(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=cd(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=qm(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Ln=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Qs(e,this.TimeBufferType),this.values=Qs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Qs(t.times,Array),values:Qs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),po(t.settings)&&(n.settings={inTangents:Qs(t.settings.inTangents,Array),outTangents:Qs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new qo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Xo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Wo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Qo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Fr:e=this.InterpolantFactoryMethodDiscrete;break;case Co:e=this.InterpolantFactoryMethodLinear;break;case _o:e=this.InterpolantFactoryMethodSmooth;break;case Wc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Zt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fr;case this.InterpolantFactoryMethodLinear:return Co;case this.InterpolantFactoryMethodSmooth:return _o;case this.InterpolantFactoryMethodBezier:return Wc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;po(this.settings)&&(uf(this.settings.inTangents,t),uf(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;po(this.settings)&&(ff(this.settings.inTangents,t),ff(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Yt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Yt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Yt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Yt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&Qp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Yt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===_o,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let f=o*n,d=f-n,u=f+n;for(let m=0;m!==n;++m){let _=e[f+m];if(_!==e[d+m]||_!==e[u+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,d=a*n;for(let u=0;u!==n;++u)e[d+u]=e[f+u]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,po(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function uf(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function ff(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Ln.prototype.ValueTypeName="";Ln.prototype.TimeBufferType=Float32Array;Ln.prototype.ValueBufferType=Float32Array;Ln.prototype.DefaultInterpolation=Co;var ji=class extends Ln{constructor(t,e,n){super(t,e,n)}};ji.prototype.ValueTypeName="bool";ji.prototype.ValueBufferType=Array;ji.prototype.DefaultInterpolation=Fr;ji.prototype.InterpolantFactoryMethodLinear=void 0;ji.prototype.InterpolantFactoryMethodSmooth=void 0;var Yo=class extends Ln{constructor(t,e,n,s){super(t,e,n,s)}};Yo.prototype.ValueTypeName="color";var Zo=class extends Ln{constructor(t,e,n,s){super(t,e,n,s)}};Zo.prototype.ValueTypeName="number";var Jo=class extends $i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)zn.slerpFlat(r,0,a,c-o,a,c,l);return r}},oa=class extends Ln{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Jo(this.times,this.values,this.getValueSize(),t)}};oa.prototype.ValueTypeName="quaternion";oa.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Ln{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Fr;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Ko=class extends Ln{constructor(t,e,n,s){super(t,e,n,s)}};Ko.prototype.ValueTypeName="vector";var $o=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,d=c.length;f<d;f+=2){let u=c[f],m=c[f+1];if(u.global&&(u.lastIndex=0),u.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},hd=new $o,jo=class{constructor(t){this.manager=t!==void 0?t:hd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};jo.DEFAULT_MATERIAL_NAME="__DEFAULT";var la=class extends dn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Vt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ca=class extends la{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(dn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Vt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Hc=new Te,df=new B,pf=new B,tl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ct(512,512),this.mapType=Mn,this.map=null,this.mapPass=null,this.matrix=new Te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ki,this._frameExtents=new ct(1,1),this._viewportCount=1,this._viewports=[new Ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;df.setFromMatrixPosition(t.matrixWorld),e.position.copy(df),pf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(pf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Hc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Hc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===$s||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Hc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},mo=new B,go=new zn,ci=new B,ha=class extends dn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Te,this.projectionMatrix=new Te,this.projectionMatrixInverse=new Te,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(mo,go,ci),ci.x===1&&ci.y===1&&ci.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,ci.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(mo,go,ci),ci.x===1&&ci.y===1&&ci.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,ci.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Qi=new B,mf=new ct,gf=new ct,xn=class extends ha{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Po*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(xc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Po*2*Math.atan(Math.tan(xc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qi.x,Qi.y).multiplyScalar(-t/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-t/Qi.z)}getViewSize(t,e){return this.getViewBounds(t,mf,gf),e.subVectors(gf,mf)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(xc*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var ua=class extends ha{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},$c=class extends tl{constructor(){super(new ua(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fa=class extends la{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(dn.DEFAULT_UP),this.updateMatrix(),this.target=new dn,this.shadow=new $c}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Ys=-90,Zs=1,or=class extends dn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new xn(Ys,Zs,t,e);s.layers=this.layers,this.add(s);let r=new xn(Ys,Zs,t,e);r.layers=this.layers,this.add(r);let a=new xn(Ys,Zs,t,e);a.layers=this.layers,this.add(a);let o=new xn(Ys,Zs,t,e);o.layers=this.layers,this.add(o);let l=new xn(Ys,Zs,t,e);l.layers=this.layers,this.add(l);let c=new xn(Ys,Zs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===$s)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),d=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=_,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,d,u),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},el=class extends xn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ph="\\[\\]\\.:\\/",Ym=new RegExp("["+Ph+"]","g"),Ih="[^"+Ph+"]",Zm="[^"+Ph.replace("\\.","")+"]",Jm=/((?:WC+[\/:])*)/.source.replace("WC",Ih),Km=/(WCOD+)?/.source.replace("WCOD",Zm),$m=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ih),jm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ih),t0=new RegExp("^"+Jm+Km+$m+jm+"$"),e0=["material","materials","bones","map"],xo=["__proto__","constructor","prototype"],jc=class{constructor(t,e,n){let s=n||Be.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Be=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ym,"")}static parseTrackName(t){let e=t0.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);e0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Zt("PropertyBinding: No target node found for track: "+this.path+".");return}if(xo.includes(n)||xo.includes(e.objectIndex)||xo.includes(s)||xo.includes(r)){Yt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Yt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Yt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Yt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Be.Composite=jc;Be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Be.prototype.GetterByBindingType=[Be.prototype._getValue_direct,Be.prototype._getValue_array,Be.prototype._getValue_arrayElement,Be.prototype._getValue_toArray];Be.prototype.SetterByBindingTypeAndVersioning=[[Be.prototype._setValue_direct,Be.prototype._setValue_direct_setNeedsUpdate,Be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_array,Be.prototype._setValue_array_setNeedsUpdate,Be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_arrayElement,Be.prototype._setValue_arrayElement_setNeedsUpdate,Be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_fromArray,Be.prototype._setValue_fromArray_setNeedsUpdate,Be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var zv=new Float32Array(1);var xf=new Te,da=class{constructor(t,e,n=0,s=1/0){this.ray=new Xr(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new er,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Yt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return xf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(xf),this}intersectObject(t,e=!0,n=[]){return th(t,this,n,e),n.sort(_f),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)th(t[s],this,n,e);return n.sort(_f),n}};function _f(i,t){return i.distance-t.distance}function th(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)th(r[a],t,e,!0)}}var Oh=class Oh{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Oh.prototype.isMatrix2=!0;var eh=Oh,vf=new ct,nl=class{constructor(t=new ct(1/0,1/0),e=new ct(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=vf.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,vf).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}};var pa=class{constructor(){this.type="ShapePath",this.color=new Vt,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new Ni,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,s){return this.currentPath.quadraticCurveTo(t,e,n,s),this}bezierCurveTo(t,e,n,s,r,a){return this.currentPath.bezierCurveTo(t,e,n,s,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,f=c.length;for(let d=0,u=f-1;d<f;u=d++){let m=c[d],_=c[u];m.y>l.y!=_.y>l.y&&l.x<(_.x-m.x)*(l.y-m.y)/(_.y-m.y)+m.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new ct);if(t(h,l))return h;let f=h.y,d=[],u=l.length;for(let m=0;m<u;m++){let _=l[m],g=l[(m+1)%u];if(_.y>f!=g.y>f){let x=_.x+(f-_.y)*(g.x-_.x)/(g.y-_.y);d.push(x)}}return d.length>1&&(d.sort((m,_)=>m-_),h.x=(d[0]+d[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(Zt('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=Yi.area(c);if(h===0)continue;let f=new nl;for(let d=0;d<c.length;d++)f.expandByPoint(c[d]);r.push({subPath:l,points:c,boundingBox:f,interiorPoint:e(c,f),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let f=l-1;f>=0;f--){let d=r[f];if(d.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,d.points)){c.container=d.exclude?d.container:d,h=d.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new Vn;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new Ni;h.curves=l.subPath.curves,c.holes.push(h)}return a}};function Lh(i,t,e,n){let s=n0(n);switch(e){case yh:return i*t;case ll:return i*t/s.components*s.byteLength;case cl:return i*t/s.components*s.byteLength;case is:return i*t*2/s.components*s.byteLength;case hl:return i*t*2/s.components*s.byteLength;case Mh:return i*t*3/s.components*s.byteLength;case ei:return i*t*4/s.components*s.byteLength;case ul:return i*t*4/s.components*s.byteLength;case va:case ya:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ma:case Sa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case dl:case ml:return Math.max(i,16)*Math.max(t,8)/4;case fl:case pl:return Math.max(i,8)*Math.max(t,8)/2;case gl:case xl:case vl:case yl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case _l:case ba:case Ml:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Sl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case bl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case wl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Tl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Al:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case El:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Rl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Cl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Pl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Il:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Nl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ul:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Fl:case Ol:case Bl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case zl:case kl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case wa:case Vl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function n0(i){switch(i){case Mn:case gh:return{byteLength:1,components:1};case hr:case xh:case ti:return{byteLength:2,components:1};case al:case ol:return{byteLength:2,components:4};case jn:case rl:case Dn:return{byteLength:4,components:1};case _h:case vh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Zt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Ld(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function s0(i){let t=new WeakMap;function e(l,c){let h=l.array,f=l.usage,d=h.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,h,f),l.onUploadCallback();let m;if(h instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=i.HALF_FLOAT;else if(h instanceof Uint16Array)m=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=i.SHORT;else if(h instanceof Uint32Array)m=i.UNSIGNED_INT;else if(h instanceof Int32Array)m=i.INT;else if(h instanceof Int8Array)m=i.BYTE;else if(h instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let f=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,f);else{d.sort(s);let u=0;for(let m=1;m<d.length;m++){let _=d[u],g=d[m];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++u,d[u]=g)}d.length=u+1;for(let m=0,_=d.length;m<_;m++){let g=d[m];i.bufferSubData(h,g.start*f.BYTES_PER_ELEMENT,f,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var r0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,a0=`#ifdef USE_ALPHAHASH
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
#endif`,l0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,c0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,h0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,u0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,f0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,d0=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,p0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,m0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,g0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,x0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,_0=`#ifdef USE_IRIDESCENCE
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
#endif`,v0=`#ifdef USE_BUMPMAP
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
#endif`,y0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,M0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,S0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,w0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,T0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,A0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,E0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,R0=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,C0=`vec3 transformedNormal = objectNormal;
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
#endif`,P0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,I0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,L0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,D0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,N0="gl_FragColor = linearToOutputTexel( gl_FragColor );",U0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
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
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,O0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,B0=`#ifdef USE_ENVMAP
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
#endif`,z0=`#ifdef USE_ENVMAP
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
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,V0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,G0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,H0=`#ifdef USE_FOG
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
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,q0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Q0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Y0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Z0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,J0=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,K0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,j0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,eg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,ng=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,ig=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,sg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,rg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ag=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,og=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ug=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,fg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,dg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,pg=`#if defined( USE_POINTS_UV )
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
#endif`,mg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_g=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yg=`#ifdef USE_MORPHTARGETS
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
#endif`,Mg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,wg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ag=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Eg=`#ifdef USE_NORMALMAP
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
#endif`,Rg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Cg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Pg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ig=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Lg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ng=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ug=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Og=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,kg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Vg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,Gg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,Hg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,Wg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Xg=`#ifdef USE_SKINNING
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
#endif`,qg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qg=`#ifdef USE_SKINNING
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
#endif`,Yg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Zg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Kg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,$g=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,jg=`#ifdef USE_TRANSMISSION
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
#endif`,tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,ex=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,nx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,ix=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,sx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,rx=`uniform sampler2D t2D;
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
}`,ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ox=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`#include <common>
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
}`,ux=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,fx=`#define DISTANCE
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
}`,dx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,mx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gx=`uniform float scale;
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
}`,xx=`uniform vec3 diffuse;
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
}`,_x=`#include <common>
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
}`,vx=`uniform vec3 diffuse;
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
}`,yx=`#define LAMBERT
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
}`,Mx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Sx=`#define MATCAP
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
}`,bx=`#define MATCAP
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
}`,wx=`#define NORMAL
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
}`,Tx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ax=`#define PHONG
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
}`,Ex=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Rx=`#define STANDARD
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
}`,Cx=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Px=`#define TOON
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
}`,Ix=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,Lx=`uniform float size;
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
}`,Dx=`uniform vec3 diffuse;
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
}`,Nx=`#include <common>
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
}`,Ux=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Fx=`uniform float rotation;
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
}`,Ox=`uniform vec3 diffuse;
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
}`,ce={alphahash_fragment:r0,alphahash_pars_fragment:a0,alphamap_fragment:o0,alphamap_pars_fragment:l0,alphatest_fragment:c0,alphatest_pars_fragment:h0,aomap_fragment:u0,aomap_pars_fragment:f0,batching_pars_vertex:d0,batching_vertex:p0,begin_vertex:m0,beginnormal_vertex:g0,bsdfs:x0,iridescence_fragment:_0,bumpmap_pars_fragment:v0,clipping_planes_fragment:y0,clipping_planes_pars_fragment:M0,clipping_planes_pars_vertex:S0,clipping_planes_vertex:b0,color_fragment:w0,color_pars_fragment:T0,color_pars_vertex:A0,color_vertex:E0,common:R0,defaultnormal_vertex:C0,displacementmap_pars_vertex:P0,displacementmap_vertex:I0,emissivemap_fragment:L0,emissivemap_pars_fragment:D0,colorspace_fragment:N0,colorspace_pars_fragment:U0,envmap_fragment:F0,envmap_common_pars_fragment:O0,envmap_pars_fragment:B0,envmap_pars_vertex:z0,envmap_physical_pars_fragment:J0,envmap_vertex:k0,fog_vertex:V0,fog_pars_vertex:G0,fog_fragment:H0,fog_pars_fragment:W0,gradientmap_pars_fragment:X0,lightmap_pars_fragment:q0,lights_lambert_fragment:Q0,lights_lambert_pars_fragment:Y0,lights_pars_begin:Z0,lights_toon_fragment:K0,lights_toon_pars_fragment:$0,lights_phong_fragment:j0,lights_phong_pars_fragment:tg,lights_physical_fragment:eg,lights_physical_pars_fragment:ng,lights_fragment_begin:ig,lights_fragment_maps:sg,lights_fragment_end:rg,lightprobes_pars_fragment:ag,logdepthbuf_fragment:og,logdepthbuf_pars_fragment:lg,logdepthbuf_pars_vertex:cg,logdepthbuf_vertex:hg,map_fragment:ug,map_pars_fragment:fg,map_particle_fragment:dg,map_particle_pars_fragment:pg,metalnessmap_fragment:mg,metalnessmap_pars_fragment:gg,morphinstance_vertex:xg,morphcolor_vertex:_g,morphnormal_vertex:vg,morphtarget_pars_vertex:yg,morphtarget_vertex:Mg,normal_fragment_begin:Sg,normal_fragment_maps:bg,normal_pars_fragment:wg,normal_pars_vertex:Tg,normal_vertex:Ag,normalmap_pars_fragment:Eg,clearcoat_normal_fragment_begin:Rg,clearcoat_normal_fragment_maps:Cg,clearcoat_pars_fragment:Pg,iridescence_pars_fragment:Ig,opaque_fragment:Lg,packing:Dg,premultiplied_alpha_fragment:Ng,project_vertex:Ug,dithering_fragment:Fg,dithering_pars_fragment:Og,roughnessmap_fragment:Bg,roughnessmap_pars_fragment:zg,shadowmap_pars_fragment:kg,shadowmap_pars_vertex:Vg,shadowmap_vertex:Gg,shadowmask_pars_fragment:Hg,skinbase_vertex:Wg,skinning_pars_vertex:Xg,skinning_vertex:qg,skinnormal_vertex:Qg,specularmap_fragment:Yg,specularmap_pars_fragment:Zg,tonemapping_fragment:Jg,tonemapping_pars_fragment:Kg,transmission_fragment:$g,transmission_pars_fragment:jg,uv_pars_fragment:tx,uv_pars_vertex:ex,uv_vertex:nx,worldpos_vertex:ix,background_vert:sx,background_frag:rx,backgroundCube_vert:ax,backgroundCube_frag:ox,cube_vert:lx,cube_frag:cx,depth_vert:hx,depth_frag:ux,distance_vert:fx,distance_frag:dx,equirect_vert:px,equirect_frag:mx,linedashed_vert:gx,linedashed_frag:xx,meshbasic_vert:_x,meshbasic_frag:vx,meshlambert_vert:yx,meshlambert_frag:Mx,meshmatcap_vert:Sx,meshmatcap_frag:bx,meshnormal_vert:wx,meshnormal_frag:Tx,meshphong_vert:Ax,meshphong_frag:Ex,meshphysical_vert:Rx,meshphysical_frag:Cx,meshtoon_vert:Px,meshtoon_frag:Ix,points_vert:Lx,points_frag:Dx,shadow_vert:Nx,shadow_frag:Ux,sprite_vert:Fx,sprite_frag:Ox},Ea=class extends Rn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Yr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ir(5,5,5),r=new In({name:"CubemapFromEquirect",uniforms:Es(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:an,blending:bs});r.uniforms.tEquirect.value=e;let a=new qe(s,r),o=e.minFilter;return e.minFilter===Ts&&(e.minFilter=_n),new or(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Ql=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new or(1,10,null),this._boxMesh=new qe(new ir(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ui||t.mapping===ns?(this._cubemapMaterial===null&&(this._cubemapMaterial=fd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ud(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ud(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Yl(i,t,e){return new Ea(i,{minFilter:Ts,generateMipmaps:t,type:ti,colorSpace:Or,depthBuffer:e})}function pr(i,t,e){return new In({name:i,uniforms:t,vertexShader:ce.cube_vert,fragmentShader:e,side:an,blending:bs,depthTest:!1,depthWrite:!1})}function ud(i){return pr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function fd(i){return pr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Bx=256,dd=256,zx=512,kh=class{constructor(t){this._cubeMapGenerator=new Ql(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Wl(6/r),16),Bx),o=Math.min(2*a,dd),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Yl(a,!1,!1),n.texture.minFilter=_n);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=kx());let d=this._blurMaterial.uniforms;return d.envMap.value=f.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(f.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Ui||t.mapping===ns?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Wl(s),dd),zx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Yl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function kx(){return pr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var At={common:{diffuse:{value:new Vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $t}},envmap:{envMap:{value:null},envMapRotation:{value:new $t},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $t}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $t}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $t},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $t},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $t},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $t}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $t}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $t}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Vt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0},uvTransform:{value:new $t}},sprite:{diffuse:{value:new Vt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}}},vi={basic:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:ce.meshbasic_vert,fragmentShader:ce.meshbasic_frag},lambert:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Vt(0)},envMapIntensity:{value:1}}]),vertexShader:ce.meshlambert_vert,fragmentShader:ce.meshlambert_frag},phong:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Vt(0)},specular:{value:new Vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ce.meshphong_vert,fragmentShader:ce.meshphong_frag},standard:{uniforms:pn([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag},toon:{uniforms:pn([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Vt(0)}}]),vertexShader:ce.meshtoon_vert,fragmentShader:ce.meshtoon_frag},matcap:{uniforms:pn([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:ce.meshmatcap_vert,fragmentShader:ce.meshmatcap_frag},points:{uniforms:pn([At.points,At.fog]),vertexShader:ce.points_vert,fragmentShader:ce.points_frag},dashed:{uniforms:pn([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ce.linedashed_vert,fragmentShader:ce.linedashed_frag},depth:{uniforms:pn([At.common,At.displacementmap]),vertexShader:ce.depth_vert,fragmentShader:ce.depth_frag},normal:{uniforms:pn([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:ce.meshnormal_vert,fragmentShader:ce.meshnormal_frag},sprite:{uniforms:pn([At.sprite,At.fog]),vertexShader:ce.sprite_vert,fragmentShader:ce.sprite_frag},background:{uniforms:{uvTransform:{value:new $t},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ce.background_vert,fragmentShader:ce.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $t}},vertexShader:ce.backgroundCube_vert,fragmentShader:ce.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ce.cube_vert,fragmentShader:ce.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ce.equirect_vert,fragmentShader:ce.equirect_frag},distance:{uniforms:pn([At.common,At.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ce.distance_vert,fragmentShader:ce.distance_frag},shadow:{uniforms:pn([At.lights,At.fog,{color:{value:new Vt(0)},opacity:{value:1}}]),vertexShader:ce.shadow_vert,fragmentShader:ce.shadow_frag}};vi.physical={uniforms:pn([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $t},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $t},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $t},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $t},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $t},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $t},sheen:{value:0},sheenColor:{value:new Vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $t},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $t},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $t},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $t},attenuationDistance:{value:0},attenuationColor:{value:new Vt(0)},specularColor:{value:new Vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $t},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $t},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $t}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag};var Xl={r:0,b:0,g:0},Vx=new Te,Dd=new $t;Dd.set(-1,0,0,0,1,0,0,0,1);function Gx(i,t,e,n,s,r){let a=new Vt(0),o=s===!0?0:1,l,c,h=null,f=0,d=null,u=new WeakMap,m=null;function _(A){let w=A.isScene===!0?A.background:null;if(w&&w.isTexture){let p=w.mapping;(p===Ui||p===ns||p===xa||p===_a)&&A.backgroundBlurriness>0&&w.isPMREMTexture===!1?w=g(A):w=t.get(w)}return w}function g(A){let w=A.background,p=u.get(A);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},u.set(A,p));let v=A.backgroundBlurriness;if(p.texture!==w||p.version!==w.pmremVersion||p.blurriness!==v){let I=w.image;if(!(I&&(w.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;m===null&&(m=new kh(i)),p.renderTarget=m.fromTexture(w,v,p.renderTarget),p.texture!==w&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),w.addEventListener("dispose",p.onTextureDispose),p.texture=w),p.version=w.pmremVersion,p.blurriness=v}return p.renderTarget.texture}function x(A){let w=!1,p=_(A);p===null?E(a,o):p&&p.isColor&&(E(p,1),w=!0);let v=i.xr.getEnvironmentBlendMode();v==="additive"?e.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||w)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(A,w){let p=_(w);p&&p.isCubeTexture?(c===void 0&&(c=new qe(new ir(1,1,1),new In({name:"BackgroundCubeMaterial",uniforms:Es(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:an,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=p,c.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Vx.makeRotationFromEuler(w.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Dd),c.material.toneMapped=_e.getTransfer(p.colorSpace)!==Re,(h!==p||f!==p.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=p,f=p.version,d=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):p&&p.isTexture&&(l===void 0&&(l=new qe(new Ms(2,2),new In({name:"BackgroundMaterial",uniforms:Es(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:es,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=p,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=_e.getTransfer(p.colorSpace)!==Re,p.matrixAutoUpdate===!0&&p.updateMatrix(),l.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||f!==p.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=p,f=p.version,d=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function E(A,w){A.getRGB(Xl,Ch(i)),e.buffers.color.setClear(Xl.r,Xl.g,Xl.b,w,r)}function T(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),u=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(A,w=1){a.set(A),o=w,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,E(a,o)},render:x,addToRenderList:M,dispose:T}}function Hx(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(P,N,L,O,z){let Q=!1,G=f(P,O,L,N);r!==G&&(r=G,c(r.object)),Q=u(P,O,L,z),Q&&m(P,O,L,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(Q||a)&&(a=!1,T(P,N,L,O),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function h(P){return i.deleteVertexArray(P)}function f(P,N,L,O){let z=O.wireframe===!0,Q=n[N.id];Q===void 0&&(Q={},n[N.id]=Q);let G=P.isInstancedMesh===!0?P.id:0,Y=Q[G];Y===void 0&&(Y={},Q[G]=Y);let W=Y[L.id];W===void 0&&(W={},Y[L.id]=W);let tt=W[z];return tt===void 0&&(tt=d(l()),W[z]=tt),tt}function d(P){let N=[],L=[],O=[];for(let z=0;z<e;z++)N[z]=0,L[z]=0,O[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:L,attributeDivisors:O,object:P,attributes:{},index:null}}function u(P,N,L,O){let z=r.attributes,Q=N.attributes,G=0,Y=L.getAttributes();for(let W in Y)if(Y[W].location>=0){let gt=z[W],Pt=Q[W];if(Pt===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(Pt=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(Pt=P.instanceColor)),gt===void 0||gt.attribute!==Pt||Pt&&gt.data!==Pt.data)return!0;G++}return r.attributesNum!==G||r.index!==O}function m(P,N,L,O){let z={},Q=N.attributes,G=0,Y=L.getAttributes();for(let W in Y)if(Y[W].location>=0){let gt=Q[W];gt===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(gt=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(gt=P.instanceColor));let Pt={};Pt.attribute=gt,gt&&gt.data&&(Pt.data=gt.data),z[W]=Pt,G++}r.attributes=z,r.attributesNum=G,r.index=O}function _(){let P=r.newAttributes;for(let N=0,L=P.length;N<L;N++)P[N]=0}function g(P){x(P,0)}function x(P,N){let L=r.newAttributes,O=r.enabledAttributes,z=r.attributeDivisors;L[P]=1,O[P]===0&&(i.enableVertexAttribArray(P),O[P]=1),z[P]!==N&&(i.vertexAttribDivisor(P,N),z[P]=N)}function M(){let P=r.newAttributes,N=r.enabledAttributes;for(let L=0,O=N.length;L<O;L++)N[L]!==P[L]&&(i.disableVertexAttribArray(L),N[L]=0)}function E(P,N,L,O,z,Q,G){G===!0?i.vertexAttribIPointer(P,N,L,z,Q):i.vertexAttribPointer(P,N,L,O,z,Q)}function T(P,N,L,O){_();let z=O.attributes,Q=L.getAttributes(),G=N.defaultAttributeValues;for(let Y in Q){let W=Q[Y];if(W.location>=0){let tt=z[Y];if(tt===void 0&&(Y==="instanceMatrix"&&P.instanceMatrix&&(tt=P.instanceMatrix),Y==="instanceColor"&&P.instanceColor&&(tt=P.instanceColor)),tt!==void 0){let gt=tt.normalized,Pt=tt.itemSize,te=t.get(tt);if(te===void 0)continue;let Z=te.buffer,St=te.type,Lt=te.bytesPerElement,Wt=St===i.INT||St===i.UNSIGNED_INT||tt.gpuType===rl;if(tt.isInterleavedBufferAttribute){let bt=tt.data,Xt=bt.isInterleavedBuffer===!0?bt.stride:bt.itemSize,Fe=tt.offset;if(bt.isInstancedInterleavedBuffer||bt.isInstancedBufferAttribute){for(let qt=0;qt<W.locationSize;qt++)x(W.location+qt,bt.meshPerAttribute);P.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=bt.meshPerAttribute*bt.count)}else for(let qt=0;qt<W.locationSize;qt++)g(W.location+qt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let qt=0;qt<W.locationSize;qt++)E(W.location+qt,Pt/W.locationSize,St,gt,Xt*Lt,(Fe+Pt/W.locationSize*qt)*Lt,Wt)}else{if(tt.isInstancedBufferAttribute){for(let bt=0;bt<W.locationSize;bt++)x(W.location+bt,tt.meshPerAttribute);P.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let bt=0;bt<W.locationSize;bt++)g(W.location+bt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let bt=0;bt<W.locationSize;bt++)E(W.location+bt,Pt/W.locationSize,St,gt,Pt*Lt,Pt/W.locationSize*bt*Lt,Wt)}}else if(G!==void 0){let gt=G[Y];if(gt!==void 0)switch(gt.length){case 2:i.vertexAttrib2fv(W.location,gt);break;case 3:i.vertexAttrib3fv(W.location,gt);break;case 4:i.vertexAttrib4fv(W.location,gt);break;default:i.vertexAttrib1fv(W.location,gt)}}}}M()}function A(){I();for(let P in n){let N=n[P];for(let L in N){let O=N[L];for(let z in O){let Q=O[z];for(let G in Q)h(Q[G].object),delete Q[G];delete O[z]}}delete n[P]}}function w(P){if(n[P.id]===void 0)return;let N=n[P.id];for(let L in N){let O=N[L];for(let z in O){let Q=O[z];for(let G in Q)h(Q[G].object),delete Q[G];delete O[z]}}delete n[P.id]}function p(P){for(let N in n){let L=n[N];for(let O in L){let z=L[O];if(z[P.id]===void 0)continue;let Q=z[P.id];for(let G in Q)h(Q[G].object),delete Q[G];delete z[P.id]}}}function v(P){for(let N in n){let L=n[N],O=P.isInstancedMesh===!0?P.id:0,z=L[O];if(z!==void 0){for(let Q in z){let G=z[Q];for(let Y in G)h(G[Y].object),delete G[Y];delete z[Q]}delete L[O],Object.keys(L).length===0&&delete n[N]}}}function I(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:A,releaseStatesOfGeometry:w,releaseStatesOfObject:v,releaseStatesOfProgram:p,initAttributes:_,enableAttribute:g,disableUnusedAttributes:M}}function Wx(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let u=0;u<h;u++)d+=c[u];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Xx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let p=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==ei&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){let v=p===ti&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(p!==Mn&&p!==Dn&&!v&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Zt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Zt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Zt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),x=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),T=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:u,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:x,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:T,maxSamples:A,samples:w}}function qx(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Jn,o=new $t,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let u=f.length!==0||d||n!==0||s;return s=d,n=f.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){e=h(f,d,0)},this.setState=function(f,d,u){let m=f.clippingPlanes,_=f.clipIntersection,g=f.clipShadows,x=i.get(f);if(!s||m===null||m.length===0||r&&!g)r?h(null):c();else{let M=r?0:n,E=M*4,T=x.clippingState||null;l.value=T,T=h(m,d,E,u);for(let A=0;A!==E;++A)T[A]=e[A];x.clippingState=T,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,d,u,m){let _=f!==null?f.length:0,g=null;if(_!==0){if(g=l.value,m!==!0||g===null){let x=u+_*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<x)&&(g=new Float32Array(x));for(let E=0,T=u;E!==_;++E,T+=4)a.copy(f[E]).applyMatrix4(M,o),a.normal.toArray(g,T),g[T+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}var pd=256,Qx=3,Yx=20,Nd=256,Ud=16,Zx=3,Jx=new B,Kx=new Vt,dr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ql(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Jx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,d=l.autoClearColor,u=l.autoClearDepth,m=l.autoClearStencil,_=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(t.background=l.getClearColor(Kx));let g=new or(n,s,h);return g.position.copy(o),g.update(l,t),l.autoClear=f,l.autoClearColor=d,l.autoClearDepth=u,l.autoClearStencil=m,t.background=_,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(pd,Wl(t))}_fromTexture(t,e){t.mapping===Ui||t.mapping===ns?this._setSize(t.image.length===0?pd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Yl(t,!1,!1),n=Math.log2(t)-Qx;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Yl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=$x(),this._integrationMaterial=jx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Ud);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Zx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(Nd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=t_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function $x(){return pr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Nd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function jx(){return pr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ud}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function t_(){return pr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Yx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function e_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,u=!1){return d==null?null:u?a(d):r(d)}function r(d){if(d&&d.isTexture){let u=d.mapping;if(u===xa||u===_a)if(t.has(d)){let m=t.get(d).texture;return o(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let _=new Ea(m.height);return _.fromEquirectangularTexture(i,d),t.set(d,_),d.addEventListener("dispose",c),o(_.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,m=u===xa||u===_a,_=u===Ui||u===ns;if(m||_){let g=e.get(d),x=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==x)return n===null&&(n=new dr(i)),g=m?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let M=d.image;return m&&M&&M.height>0||_&&M&&l(M)?(n===null&&(n=new dr(i)),g=m?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,u){return u===xa?d.mapping=Ui:u===_a&&(d.mapping=ns),d}function l(d){let u=0,m=6;for(let _=0;_<m;_++)d[_]!==void 0&&u++;return u===m}function c(d){let u=d.target;u.removeEventListener("dispose",c);let m=t.get(u);m!==void 0&&(t.delete(u),m.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let m=e.get(u);m!==void 0&&(e.delete(u),m.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function n_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ui("WebGLRenderer: "+n+" extension not supported."),s}}}function i_(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let _=r.get(m);_&&(t.remove(_),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),e.memory.geometries++),_}function h(m){let _=m.attributes;for(let g in _)t.update(_[g],i.ARRAY_BUFFER)}function f(m){let _=m.index,g=m.attributes.position,x=0;if(g===void 0)return;let M=_!==null?_.count:g.count-1,E=g.count>=65535?Wr:Hr,T=new E(Math.ceil(M/3)*6,1),A=T.array;if(_!==null){let p=_.array;x=_.version;for(let v=0,I=0;v<M;v+=3){let R=p[v+0],P=p[v+1],N=p[v+2];A[I++]=R,A[I++]=P,A[I++]=P,A[I++]=N,A[I++]=N,A[I++]=R}}else{x=g.version;for(let p=0,v=0;p<M;p+=3){let I=p+0,R=p+1,P=p+2;A[v++]=I,A[v++]=R,A[v++]=R,A[v++]=P,A[v++]=P,A[v++]=I}}T.version=x;let w=r.get(m);w&&t.remove(w),r.set(m,T)}function d(m){let _=r.get(m);if(_){let g=m.index;g!==null&&_.version<g.version&&f(m)}else f(m);return r.get(m)}function u(){for(let m in s){let _=s[m].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:d,dispose:u}}function s_(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*a),e.update(d,n,1)}function c(f,d,u){u!==0&&(i.drawElementsInstanced(n,d,r,f*a,u),e.update(d,n,u))}function h(f,d,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,u);let _=0;for(let g=0;g<u;g++)_+=d[g];e.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function r_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Yt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function a_(i,t,e){let n=new WeakMap,s=new Ue;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==f){let I=function(){p.dispose(),n.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let u=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],E=0;u===!0&&(E=1),m===!0&&(E=2),_===!0&&(E=3);let T=o.attributes.position.count*E,A=1;T>t.maxTextureSize&&(A=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);let w=new Float32Array(T*A*4*f),p=new kr(w,T,A,f);p.type=Dn,p.needsUpdate=!0;let v=E*4;for(let R=0;R<f;R++){let P=g[R],N=x[R],L=M[R],O=T*A*4*R;for(let z=0;z<P.count;z++){let Q=z*v;u===!0&&(s.fromBufferAttribute(P,z),w[O+Q+0]=s.x,w[O+Q+1]=s.y,w[O+Q+2]=s.z,w[O+Q+3]=0),m===!0&&(s.fromBufferAttribute(N,z),w[O+Q+4]=s.x,w[O+Q+5]=s.y,w[O+Q+6]=s.z,w[O+Q+7]=0),_===!0&&(s.fromBufferAttribute(L,z),w[O+Q+8]=s.x,w[O+Q+9]=s.y,w[O+Q+10]=s.z,w[O+Q+11]=L.itemSize===4?s.w:1)}}d={count:f,texture:p,size:new ct(T,A)},n.set(o,d),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let u=0;for(let _=0;_<c.length;_++)u+=c[_];let m=o.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function o_(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,f=c.geometry,d=t.get(c,f);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let u=c.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var l_={[lh]:"LINEAR_TONE_MAPPING",[ch]:"REINHARD_TONE_MAPPING",[hh]:"CINEON_TONE_MAPPING",[uh]:"ACES_FILMIC_TONE_MAPPING",[dh]:"AGX_TONE_MAPPING",[ga]:"NEUTRAL_TONE_MAPPING",[fh]:"CUSTOM_TONE_MAPPING"};function c_(i,t,e,n,s,r){let a=new Rn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Cn;h.setAttribute("position",new ze([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ze([0,2,0,0,2,0],2));let f=new Vo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new qe(h,f),u=new ua(-1,1,1,-1,0,1),m=null,_=null,g=!1,x,M=null,E=[],T=!1,A=performance.now();this.setSize=function(w,p){a.setSize(w,p),o!==null&&o.setSize(w,p),l!==null&&l.setSize(w,p);for(let v=0;v<E.length;v++){let I=E[v];I.setSize&&I.setSize(w,p)}},this.setEffects=function(w){E=w,T=E.length>0&&E[0].isRenderPass===!0;let p=a.width,v=a.height;E.length>0&&o===null&&(o=new Rn(p,v,{type:ti,depthBuffer:!1,stencilBuffer:!1}),l=new Rn(p,v,{type:ti,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&E.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new Di(p,v),r===!0&&(c.format=xi,c.type=As)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<E.length;R++){let P=E[R];P.setSize&&P.setSize(p,v),I&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(w,p){if(g||w.toneMapping===gi&&E.length===0)return!1;if(M=p,p!==null){let v=p.width,I=p.height;(a.width!==v||a.height!==I)&&this.setSize(v,I)}return T===!1&&w.setRenderTarget(a),x=w.toneMapping,w.toneMapping=gi,!0},this.hasRenderPass=function(){return T},this.end=function(w){w.toneMapping=x,g=!0;let p=performance.now(),v=(p-A)/1e3;A=p;let I=a,R=o;for(let P=0;P<E.length;P++){let N=E[P];N.enabled!==!1&&(N.render(w,R,I,v),N.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(m!==w.outputColorSpace||_!==w.toneMapping){m=w.outputColorSpace,_=w.toneMapping,f.defines={},_e.getTransfer(m)===Re&&(f.defines.SRGB_TRANSFER="");let P=l_[_];P&&(f.defines[P]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,w.setRenderTarget(M),w.render(d,u),M=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}var Fd=new yn,Od=new Di(1,1),Bd=new Zr(1),zd=new kr,kd=new Do,Vd=new Yr,md=[],gd=[],xd=new Float32Array(16),_d=new Float32Array(9),vd=new Float32Array(4);function mr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=md[s];if(r===void 0&&(r=new Float32Array(s),md[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function tn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function en(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Jl(i,t){let e=gd[t];e===void 0&&(e=new Int32Array(t),gd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function h_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function u_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(tn(e,t))return;i.uniform2fv(this.addr,t),en(e,t)}}function f_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(tn(e,t))return;i.uniform3fv(this.addr,t),en(e,t)}}function d_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(tn(e,t))return;i.uniform4fv(this.addr,t),en(e,t)}}function p_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(tn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),en(e,t)}else{if(tn(e,n))return;vd.set(n),i.uniformMatrix2fv(this.addr,!1,vd),en(e,n)}}function m_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(tn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),en(e,t)}else{if(tn(e,n))return;_d.set(n),i.uniformMatrix3fv(this.addr,!1,_d),en(e,n)}}function g_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(tn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),en(e,t)}else{if(tn(e,n))return;xd.set(n),i.uniformMatrix4fv(this.addr,!1,xd),en(e,n)}}function x_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function __(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(tn(e,t))return;i.uniform2iv(this.addr,t),en(e,t)}}function v_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(tn(e,t))return;i.uniform3iv(this.addr,t),en(e,t)}}function y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(tn(e,t))return;i.uniform4iv(this.addr,t),en(e,t)}}function M_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function S_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(tn(e,t))return;i.uniform2uiv(this.addr,t),en(e,t)}}function b_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(tn(e,t))return;i.uniform3uiv(this.addr,t),en(e,t)}}function w_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(tn(e,t))return;i.uniform4uiv(this.addr,t),en(e,t)}}function Kl(i){return i.version===0&&(i.compareFunction=wh,i.needsUpdate=!0),i}function T_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Kl(Od):r=Fd,e.setTexture2D(t||r,s)}function A_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||kd,s)}function E_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Kl(Bd):r=Vd,e.setTextureCube(t||r,s)}function R_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||zd,s)}function C_(i){switch(i){case 5126:return h_;case 35664:return u_;case 35665:return f_;case 35666:return d_;case 35674:return p_;case 35675:return m_;case 35676:return g_;case 5124:case 35670:return x_;case 35667:case 35671:return __;case 35668:case 35672:return v_;case 35669:case 35673:return y_;case 5125:return M_;case 36294:return S_;case 36295:return b_;case 36296:return w_;case 35678:case 36198:case 36298:case 36306:case 35682:return T_;case 35679:case 36299:case 36307:return A_;case 35680:case 36300:case 36308:case 36293:return E_;case 36289:case 36303:case 36311:case 36292:return R_}}function P_(i,t){i.uniform1fv(this.addr,t)}function I_(i,t){let e=mr(t,this.size,2);i.uniform2fv(this.addr,e)}function L_(i,t){let e=mr(t,this.size,3);i.uniform3fv(this.addr,e)}function D_(i,t){let e=mr(t,this.size,4);i.uniform4fv(this.addr,e)}function N_(i,t){let e=mr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function U_(i,t){let e=mr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function F_(i,t){let e=mr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function O_(i,t){i.uniform1iv(this.addr,t)}function B_(i,t){i.uniform2iv(this.addr,t)}function z_(i,t){i.uniform3iv(this.addr,t)}function k_(i,t){i.uniform4iv(this.addr,t)}function V_(i,t){i.uniform1uiv(this.addr,t)}function G_(i,t){i.uniform2uiv(this.addr,t)}function H_(i,t){i.uniform3uiv(this.addr,t)}function W_(i,t){i.uniform4uiv(this.addr,t)}function X_(i,t,e){let n=this.cache,s=t.length,r=Jl(e,s);tn(n,r)||(i.uniform1iv(this.addr,r),en(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Kl(Od):a=Fd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function q_(i,t,e){let n=this.cache,s=t.length,r=Jl(e,s);tn(n,r)||(i.uniform1iv(this.addr,r),en(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||kd,r[a])}function Q_(i,t,e){let n=this.cache,s=t.length,r=Jl(e,s);tn(n,r)||(i.uniform1iv(this.addr,r),en(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Kl(Bd):a=Vd;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Y_(i,t,e){let n=this.cache,s=t.length,r=Jl(e,s);tn(n,r)||(i.uniform1iv(this.addr,r),en(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||zd,r[a])}function Z_(i){switch(i){case 5126:return P_;case 35664:return I_;case 35665:return L_;case 35666:return D_;case 35674:return N_;case 35675:return U_;case 35676:return F_;case 5124:case 35670:return O_;case 35667:case 35671:return B_;case 35668:case 35672:return z_;case 35669:case 35673:return k_;case 5125:return V_;case 36294:return G_;case 36295:return H_;case 36296:return W_;case 35678:case 36198:case 36298:case 36306:case 35682:return X_;case 35679:case 36299:case 36307:return q_;case 35680:case 36300:case 36308:case 36293:return Q_;case 36289:case 36303:case 36311:case 36292:return Y_}}var Vh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=C_(e.type)}},Gh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Z_(e.type)}},Hh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Bh=/(\w+)(\])?(\[|\.)?/g;function yd(i,t){i.seq.push(t),i.map[t.id]=t}function J_(i,t,e){let n=i.name,s=n.length;for(Bh.lastIndex=0;;){let r=Bh.exec(n),a=Bh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){yd(e,c===void 0?new Vh(o,i,t):new Gh(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new Hh(o),yd(e,f)),e=f}}}var fr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);J_(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Md(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var K_=37297,$_=0;function j_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Sd=new $t;function t1(i){_e._getMatrix(Sd,_e.workingColorSpace,i);let t=`mat3( ${Sd.elements.map(e=>e.toFixed(4))} )`;switch(_e.getTransfer(i)){case Br:return[t,"LinearTransferOETF"];case Re:return[t,"sRGBTransferOETF"];default:return Zt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function bd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+j_(i.getShaderSource(t),o)}else return r}function e1(i,t){let e=t1(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var n1={[lh]:"Linear",[ch]:"Reinhard",[hh]:"Cineon",[uh]:"ACESFilmic",[dh]:"AgX",[ga]:"Neutral",[fh]:"Custom"};function i1(i,t){let e=n1[t];return e===void 0?(Zt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ql=new B;function s1(){_e.getLuminanceCoefficients(ql);let i=ql.x.toFixed(4),t=ql.y.toFixed(4),e=ql.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function r1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Aa).join(`
`)}function a1(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function o1(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Aa(i){return i!==""}function wd(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Td(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var l1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wh(i){return i.replace(l1,c1)}function c1(i,t){let e=ce[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Wh(e)}var h1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ad(i){return i.replace(h1,u1)}function u1(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ed(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var f1={[Ss]:"SHADOWMAP_TYPE_PCF",[lr]:"SHADOWMAP_TYPE_VSM"};function d1(i){return f1[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var p1={[ns]:"ENVMAP_MODE_REFRACTION"};function m1(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":p1[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var g1={[oh]:"ENVMAP_BLENDING_MULTIPLY",[Vf]:"ENVMAP_BLENDING_MIX",[Gf]:"ENVMAP_BLENDING_ADD"};function x1(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":g1[i.combine]||"ENVMAP_BLENDING_NONE"}function _1(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=d1(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=m1(e),f=x1(e),d=r1(e),u=a1(r),m=s.createProgram(),_,g,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Aa).join(`
`),_.length>0&&(_+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Aa).join(`
`),g.length>0&&(g+=`
`)):(_=[Ed(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Aa).join(`
`),g=[Ed(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==gi?"#define TONE_MAPPING":"",e.toneMapping!==gi?ce.tonemapping_pars_fragment:"",e.toneMapping!==gi?i1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ce.colorspace_pars_fragment,e1("linearToOutputTexel",e.outputColorSpace),s1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Aa).join(`
`)),a=Wh(a),a=wd(a,e),a=Td(a,e),o=Wh(o),o=wd(o,e),o=Td(o,e),a=Ad(a),o=Ad(o),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,g=["#define varying in",e.glslVersion===Th?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Th?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=x+_+a,E=x+g+o,T=Md(s,s.VERTEX_SHADER,M),A=Md(s,s.FRAGMENT_SHADER,E);s.attachShader(m,T),s.attachShader(m,A),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function w(R){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(m)||"",N=s.getShaderInfoLog(T)||"",L=s.getShaderInfoLog(A)||"",O=P.trim(),z=N.trim(),Q=L.trim(),G=!0,Y=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,T,A);else{let W=bd(s,T,"vertex"),tt=bd(s,A,"fragment");Yt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+O+`
`+W+`
`+tt)}else O!==""?Zt("WebGLProgram: Program Info Log:",O):(z===""||Q==="")&&(Y=!1);Y&&(R.diagnostics={runnable:G,programLog:O,vertexShader:{log:z,prefix:_},fragmentShader:{log:Q,prefix:g}})}s.deleteShader(T),s.deleteShader(A),p=new fr(s,m),v=o1(s,m)}let p;this.getUniforms=function(){return p===void 0&&w(this),p};let v;this.getAttributes=function(){return v===void 0&&w(this),v};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(m,K_)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=$_++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=T,this.fragmentShader=A,this}var v1=0,Xh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new qh(t),e.set(t,n)),n}},qh=class{constructor(t){this.id=v1++,this.code=t,this.usedTimes=0}};function y1(i){return i===is||i===ba||i===wa}function M1(i,t,e,n,s,r){let a=new er,o=new Xh,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(p){return l.add(p),p===0?"uv":`uv${p}`}function m(p,v,I,R,P,N){let L=R.fog,O=P.geometry,z=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?R.environment:null,Q=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,G=t.get(p.envMap||z,Q),Y=d[p.type],W=n.precision;p.precision!==null&&(W=n.getMaxPrecision(p.precision),W!==p.precision&&Zt("WebGLProgram.getParameters:",p.precision,"not supported, using",W,"instead."));let tt=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,gt=tt!==void 0?tt.length:0,Pt=0;O.morphAttributes.position!==void 0&&(Pt=1),O.morphAttributes.normal!==void 0&&(Pt=2),O.morphAttributes.color!==void 0&&(Pt=3);let te,Z,St,Lt;if(Y){let Tt=vi[Y];te=Tt.vertexShader,Z=Tt.fragmentShader}else{te=p.vertexShader,Z=p.fragmentShader;let Tt=o.getVertexShaderStage(p),le=o.getFragmentShaderStage(p);o.update(p,Tt,le),St=Tt.id,Lt=le.id}let Wt=i.getRenderTarget(),bt=i.state.buffers.depth.getReversed(),Xt=P.isInstancedMesh===!0,Fe=P.isBatchedMesh===!0,qt=!!p.map,ue=!!p.matcap,ye=!!G,et=ye&&G.isPMREMTexture===!0,dt=!!p.aoMap,lt=!!p.lightMap,It=!!p.bumpMap&&p.wireframe===!1,yt=!!p.normalMap,ie=!!p.displacementMap,zt=!!p.emissiveMap,fe=!!p.metalnessMap,ge=!!p.roughnessMap,Se=p.anisotropy>0,F=p.clearcoat>0,Ze=p.diffuseRoughness>0,de=p.dispersion>0,Ie=p.retroreflectivity>0,ut=p.iridescence>0,We=p.sheen>0,Qt=p.transmission>0,jt=Se&&!!p.anisotropyMap,C=F&&!!p.clearcoatMap,S=F&&!!p.clearcoatNormalMap,k=F&&!!p.clearcoatRoughnessMap,nt=Ze&&!!p.diffuseRoughnessMap,$=ut&&!!p.iridescenceMap,ft=ut&&!!p.iridescenceThicknessMap,xt=We&&!!p.sheenColorMap,J=We&&!!p.sheenRoughnessMap,K=!!p.specularMap,pt=!!p.specularColorMap,Dt=!!p.specularIntensityMap,D=Qt&&!!p.transmissionMap,q=Qt&&!!p.thicknessMap,it=!!p.gradientMap,at=!!p.alphaMap,Mt=p.alphaTest>0,wt=!!p.alphaHash,Jt=!!p.extensions,st=gi;p.toneMapped&&(Wt===null||Wt.isXRRenderTarget===!0)&&(st=i.toneMapping);let ae=et?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,Bt={shaderID:Y,shaderType:p.type,shaderName:p.name,vertexShader:te,fragmentShader:Z,defines:p.defines,customVertexShaderID:St,customFragmentShaderID:Lt,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:W,batching:Fe,batchingColor:Fe&&P._colorsTexture!==null,instancing:Xt,instancingColor:Xt&&P.instanceColor!==null,instancingMorph:Xt&&P.morphTexture!==null,outputColorSpace:Wt===null?i.outputColorSpace:Wt.isXRRenderTarget===!0?Wt.texture.colorSpace:_e.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:qt,matcap:ue,envMap:ye,envMapMode:ye&&G.mapping,envMapPMREM:et,envMapMaxLod:et?ae.length-1:null,envMapSize:et?ae[0].width:null,aoMap:dt,lightMap:lt,bumpMap:It,normalMap:yt,displacementMap:ie,emissiveMap:zt,normalMapObjectSpace:yt&&p.normalMapType===Xf,normalMapTangentSpace:yt&&p.normalMapType===Gl,packedNormalMap:yt&&p.normalMapType===Gl&&y1(p.normalMap.format),metalnessMap:fe,roughnessMap:ge,anisotropy:Se,anisotropyMap:jt,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:k,diffuseRoughness:Ze,diffuseRoughnessMap:nt,dispersion:de,retroreflection:Ie,iridescence:ut,iridescenceMap:$,iridescenceThicknessMap:ft,sheen:We,sheenColorMap:xt,sheenRoughnessMap:J,specularMap:K,specularColorMap:pt,specularIntensityMap:Dt,transmission:Qt,transmissionMap:D,thicknessMap:q,gradientMap:it,opaque:p.transparent===!1&&p.blending===cr&&p.alphaToCoverage===!1,alphaMap:at,alphaTest:Mt,alphaHash:wt,combine:p.combine,mapUv:qt&&u(p.map.channel),aoMapUv:dt&&u(p.aoMap.channel),lightMapUv:lt&&u(p.lightMap.channel),bumpMapUv:It&&u(p.bumpMap.channel),normalMapUv:yt&&u(p.normalMap.channel),displacementMapUv:ie&&u(p.displacementMap.channel),emissiveMapUv:zt&&u(p.emissiveMap.channel),metalnessMapUv:fe&&u(p.metalnessMap.channel),roughnessMapUv:ge&&u(p.roughnessMap.channel),anisotropyMapUv:jt&&u(p.anisotropyMap.channel),clearcoatMapUv:C&&u(p.clearcoatMap.channel),clearcoatNormalMapUv:S&&u(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&u(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:nt&&u(p.diffuseRoughnessMap.channel),iridescenceMapUv:$&&u(p.iridescenceMap.channel),iridescenceThicknessMapUv:ft&&u(p.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&u(p.sheenColorMap.channel),sheenRoughnessMapUv:J&&u(p.sheenRoughnessMap.channel),specularMapUv:K&&u(p.specularMap.channel),specularColorMapUv:pt&&u(p.specularColorMap.channel),specularIntensityMapUv:Dt&&u(p.specularIntensityMap.channel),transmissionMapUv:D&&u(p.transmissionMap.channel),thicknessMapUv:q&&u(p.thicknessMap.channel),alphaMapUv:at&&u(p.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(yt||Se),vertexNormals:!!O.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!O.attributes.uv&&(qt||at),fog:!!L,useFog:p.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||O.attributes.normal===void 0&&yt===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:bt,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:gt,morphTextureStride:Pt,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(Tt=>Tt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:st,decodeVideoTexture:qt&&p.map.isVideoTexture===!0&&_e.getTransfer(p.map.colorSpace)===Re,decodeVideoTextureEmissive:zt&&p.emissiveMap.isVideoTexture===!0&&_e.getTransfer(p.emissiveMap.colorSpace)===Re,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===mi,flipSided:p.side===an,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Jt&&p.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Jt&&p.extensions.multiDraw===!0||Fe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Bt.vertexUv1s=l.has(1),Bt.vertexUv2s=l.has(2),Bt.vertexUv3s=l.has(3),l.clear(),Bt}function _(p){let v=[];if(p.shaderID?v.push(p.shaderID):(v.push(p.customVertexShaderID),v.push(p.customFragmentShaderID)),p.defines!==void 0)for(let I in p.defines)v.push(I),v.push(p.defines[I]);return p.isRawShaderMaterial===!1&&(g(v,p),x(v,p)),v.push(p.customProgramCacheKey),v.join()}function g(p,v){p.push(v.precision),p.push(v.outputColorSpace),p.push(v.envMapMode),p.push(v.envMapPMREM),p.push(v.envMapMaxLod),p.push(v.envMapSize),p.push(v.mapUv),p.push(v.alphaMapUv),p.push(v.lightMapUv),p.push(v.aoMapUv),p.push(v.bumpMapUv),p.push(v.normalMapUv),p.push(v.displacementMapUv),p.push(v.emissiveMapUv),p.push(v.metalnessMapUv),p.push(v.roughnessMapUv),p.push(v.anisotropyMapUv),p.push(v.clearcoatMapUv),p.push(v.clearcoatNormalMapUv),p.push(v.clearcoatRoughnessMapUv),p.push(v.diffuseRoughnessMapUv),p.push(v.iridescenceMapUv),p.push(v.iridescenceThicknessMapUv),p.push(v.sheenColorMapUv),p.push(v.sheenRoughnessMapUv),p.push(v.specularMapUv),p.push(v.specularColorMapUv),p.push(v.specularIntensityMapUv),p.push(v.transmissionMapUv),p.push(v.thicknessMapUv),p.push(v.combine),p.push(v.fogExp2),p.push(v.sizeAttenuation),p.push(v.morphTargetsCount),p.push(v.numSunLights),p.push(v.numDirLights),p.push(v.numPointLights),p.push(v.numSpotLights),p.push(v.numSpotLightMaps),p.push(v.numHemiLights),p.push(v.numRectAreaLights),p.push(v.numSunLightShadows),p.push(v.numDirLightShadows),p.push(v.numPointLightShadows),p.push(v.numSpotLightShadows),p.push(v.numSpotLightShadowsWithMaps),p.push(v.numLightProbeGrids),p.push(v.shadowMapType),p.push(v.toneMapping),p.push(v.numClippingPlanes),p.push(v.numClipIntersection),p.push(v.depthPacking)}function x(p,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function M(p){let v=d[p.type],I;if(v){let R=vi[v];I=ld.clone(R.uniforms)}else I=p.uniforms;return I}function E(p,v){let I=h.get(v);return I!==void 0?++I.usedTimes:(I=new _1(i,v,p,s),c.push(I),h.set(v,I)),I}function T(p){if(--p.usedTimes===0){let v=c.indexOf(p);c[v]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function A(p){o.remove(p)}function w(){o.dispose()}return{getParameters:m,getProgramCacheKey:_,getUniforms:M,acquireProgram:E,releaseProgram:T,releaseShaderCache:A,programs:c,dispose:w}}function S1(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function b1(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Rd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Cd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function o(d,u,m,_,g,x){let M=i[t];return M===void 0?(M={id:d.id,object:d,geometry:u,material:m,materialVariant:a(d),groupOrder:_,renderOrder:d.renderOrder,z:g,group:x},i[t]=M):(M.id=d.id,M.object=d,M.geometry=u,M.material=m,M.materialVariant=a(d),M.groupOrder=_,M.renderOrder=d.renderOrder,M.z=g,M.group=x),t++,M}function l(d,u,m,_,g,x,M){M.reversedDepth===!0&&(g=-g);let E=o(d,u,m,_,g,x);m.transmission>0?n.push(E):m.transparent===!0?s.push(E):e.push(E)}function c(d,u,m,_,g,x){let M=o(d,u,m,_,g,x);m.transmission>0?n.unshift(M):m.transparent===!0?s.unshift(M):e.unshift(M)}function h(d,u){e.length>1&&e.sort(d||b1),n.length>1&&n.sort(u||Rd),s.length>1&&s.sort(u||Rd)}function f(){for(let d=t,u=i.length;d<u;d++){let m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:h}}function w1(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Cd,i.set(n,[a])):s>=r.length?(a=new Cd,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function T1(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new Vt};break;case"SpotLight":e={position:new B,direction:new B,color:new Vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new Vt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new Vt,groundColor:new Vt};break;case"RectAreaLight":e={color:new Vt,position:new B,halfWidth:new B,halfHeight:new B};break}return i[t.id]=e,e}}}function A1(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var E1=0;function R1(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function C1(i){let t=new T1,e=A1(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new Te,a=new Te;function o(c){let h=0,f=0,d=0,u=0,m=0,_=0,g=0,x=0,M=0,E=0,T=0,A=0,w=0,p=0,v=0,I=0;c.sort(R1);for(let P=0,N=c.length;P<N;P++){let L=c[P],O=L.color,z=L.intensity,Q=L.distance,G=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===is?G=L.shadow.map.texture:G=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=O.r*z,f+=O.g*z,d+=O.b*z;else if(L.isSunLight){let Y=t.get(L);if(Y.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[m]=tt,n.sunShadowMap[m]=G;let gt=W.getViewportCount();for(let Pt=0;Pt<gt;Pt++)n.sunShadowMatrix[_+Pt]=W.getMatrix(Pt),n.sunShadowCascade[_+Pt]=W._cascadeData[Pt];_+=gt,m++}n.sun[u]=Y,u++}else if(L.isDirectionalLight){let Y=t.get(L);if(Y.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,n.directionalShadow[g]=tt,n.directionalShadowMap[g]=G,n.directionalShadowMatrix[g]=L.shadow.matrix,A++}n.directional[g]=Y,g++}else if(L.isSpotLight){let Y=t.get(L);Y.position.setFromMatrixPosition(L.matrixWorld),Y.color.copy(O).multiplyScalar(z),Y.distance=Q,Y.coneCos=Math.cos(L.angle),Y.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),Y.decay=L.decay,n.spot[M]=Y;let W=L.shadow;if(L.map&&(n.spotLightMap[v]=L.map,v++,W.updateMatrices(L),L.castShadow&&I++),n.spotLightMatrix[M]=W.matrix,L.castShadow){let tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,n.spotShadow[M]=tt,n.spotShadowMap[M]=G,p++}M++}else if(L.isRectAreaLight){let Y=t.get(L);Y.color.copy(O).multiplyScalar(z),Y.halfWidth.set(L.width*.5,0,0),Y.halfHeight.set(0,L.height*.5,0),n.rectArea[E]=Y,E++}else if(L.isPointLight){let Y=t.get(L);if(Y.color.copy(L.color).multiplyScalar(L.intensity),Y.distance=L.distance,Y.decay=L.decay,L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,tt.shadowCameraNear=W.camera.near,tt.shadowCameraFar=W.camera.far,n.pointShadow[x]=tt,n.pointShadowMap[x]=G,n.pointShadowMatrix[x]=L.shadow.matrix,w++}n.point[x]=Y,x++}else if(L.isHemisphereLight){let Y=t.get(L);Y.skyColor.copy(L.color).multiplyScalar(z),Y.groundColor.copy(L.groundColor).multiplyScalar(z),n.hemi[T]=Y,T++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=d;let R=n.hash;(R.sunLength!==u||R.directionalLength!==g||R.pointLength!==x||R.spotLength!==M||R.rectAreaLength!==E||R.hemiLength!==T||R.numSunShadows!==m||R.numDirectionalShadows!==A||R.numPointShadows!==w||R.numSpotShadows!==p||R.numSpotMaps!==v)&&(n.sun.length=u,n.directional.length=g,n.spot.length=M,n.rectArea.length=E,n.point.length=x,n.hemi.length=T,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+v-I,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=I,R.sunLength=u,R.directionalLength=g,R.pointLength=x,R.spotLength=M,R.rectAreaLength=E,R.hemiLength=T,R.numSunShadows=m,R.numDirectionalShadows=A,R.numPointShadows=w,R.numSpotShadows=p,R.numSpotMaps=v,n.version=E1++)}function l(c,h){let f=0,d=0,u=0,m=0,_=0,g=0,x=h.matrixWorldInverse;for(let M=0,E=c.length;M<E;M++){let T=c[M];if(T.isSunLight){let A=n.sun[f];A.direction.setFromMatrixPosition(T.matrixWorld),A.direction.transformDirection(x),f++}else if(T.isDirectionalLight){let A=n.directional[d];A.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(x),d++}else if(T.isSpotLight){let A=n.spot[m];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(x),A.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(x),m++}else if(T.isRectAreaLight){let A=n.rectArea[_];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(x),a.identity(),r.copy(T.matrixWorld),r.premultiply(x),a.extractRotation(r),A.halfWidth.set(T.width*.5,0,0),A.halfHeight.set(0,T.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),_++}else if(T.isPointLight){let A=n.point[u];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(x),u++}else if(T.isHemisphereLight){let A=n.hemi[g];A.direction.setFromMatrixPosition(T.matrixWorld),A.direction.transformDirection(x),g++}}}return{setup:o,setupView:l,state:n}}function Pd(i){let t=new C1(i),e=[],n=[],s=[];function r(f){h.camera=f,e.length=0,n.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):e.push(f)}function o(f){n.push(f)}function l(){t.setup(e),s.sort((f,d)=>f.priority-d.priority||f.id-d.id)}function c(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function P1(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Pd(i),t.set(s,[o])):r>=a.length?(o=new Pd(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var I1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,L1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,D1=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],N1=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Id=new Te,Ta=new B,zh=new B;function U1(i,t,e){let n=new Ki,s=new ct,r=new ct,a=new Ue,o=new Go,l=new Ho,c={},h=e.maxTextureSize,f={[es]:an,[an]:es,[mi]:mi},d=new In({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:I1,fragmentShader:L1}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let m=new Cn;m.setAttribute("position",new Kn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new qe(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ss;let x=this.type;this.render=function(w,p,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===Sf&&(Zt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ss);let I=i.getRenderTarget(),R=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(bs),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let L=x!==this.type;L&&p.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(z=>z.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,z=w.length;O<z;O++){let Q=w[O],G=Q.shadow;if(G===void 0){Zt("WebGLShadowMap:",Q,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let Y=G.getFrameExtents();s.multiply(Y),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Y.x),s.x=r.x*Y.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Y.y),s.y=r.y*Y.y,G.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=W,G.map===null||L===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===lr){if(Q.isPointLight){Zt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Rn(s.x,s.y,{format:is,type:ti,minFilter:_n,magFilter:_n,generateMipmaps:!1}),G.map.texture.name=Q.name+".shadowMap",G.map.depthTexture=new Di(s.x,s.y,Dn),G.map.depthTexture.name=Q.name+".shadowMapDepth",G.map.depthTexture.format=fi,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=He,G.map.depthTexture.magFilter=He}else Q.isPointLight?(G.map=new Ea(s.x),G.map.depthTexture=new Zr(s.x,jn)):(G.map=new Rn(s.x,s.y),G.map.depthTexture=new Di(s.x,s.y,jn)),G.map.depthTexture.name=Q.name+".shadowMap",G.map.depthTexture.format=fi,this.type===Ss?(G.map.depthTexture.compareFunction=W?bh:Sh,G.map.depthTexture.minFilter=_n,G.map.depthTexture.magFilter=_n):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=He,G.map.depthTexture.magFilter=He);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let tt=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();Q.isPointLight!==!0&&G.updateMatrices(Q,v);let gt=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:v.layers;for(let Pt=0;Pt<tt;Pt++){let te=G.getCamera(Pt);if(Q.isPointLight){let Z=G.camera,St=G.matrix,Lt=Q.distance||Z.far;Lt!==Z.far&&(Z.far=Lt,Z.updateProjectionMatrix()),Ta.setFromMatrixPosition(Q.matrixWorld),Z.position.copy(Ta),zh.copy(Z.position),zh.add(D1[Pt]),Z.up.copy(N1[Pt]),Z.lookAt(zh),Z.updateMatrixWorld(),St.makeTranslation(-Ta.x,-Ta.y,-Ta.z),Id.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),G._frustum.setFromProjectionMatrix(Id,Z.coordinateSystem,Z.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,Pt),i.clear();else{Pt===0&&(i.setRenderTarget(G.map),i.clear());let Z=G.getViewport(Pt);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),N.viewport(a)}n=G.getFrustum(Pt),T(p,v,te,Q,gt,this.type)}G.isPointLightShadow!==!0&&this.type===lr&&M(G,v),G.needsUpdate=!1}x=this.type,g.needsUpdate=!1,i.setRenderTarget(I,R,P)};function M(w,p){let v=t.update(_);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,u.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),w.mapPass===null?w.mapPass=new Rn(s.x,s.y,{format:is,type:ti}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(p,null,v,d,_,null),u.uniforms.shadow_pass.value=w.mapPass.texture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(p,null,v,u,_,null)}function E(w,p,v,I){let R=null,P=v.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)R=P;else if(R=v.isPointLight===!0?l:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let N=R.uuid,L=p.uuid,O=c[N];O===void 0&&(O={},c[N]=O);let z=O[L];z===void 0&&(z=R.clone(),O[L]=z,p.addEventListener("dispose",A)),R=z}if(R.visible=p.visible,R.wireframe=p.wireframe,I===lr?R.side=p.shadowSide!==null?p.shadowSide:p.side:R.side=p.shadowSide!==null?p.shadowSide:f[p.side],R.alphaMap=p.alphaMap,R.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,R.map=p.map,R.clipShadows=p.clipShadows,R.clippingPlanes=p.clippingPlanes,R.clipIntersection=p.clipIntersection,R.displacementMap=p.displacementMap,R.displacementScale=p.displacementScale,R.displacementBias=p.displacementBias,R.wireframeLinewidth=p.wireframeLinewidth,R.linewidth=p.linewidth,v.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let N=i.properties.get(R);N.light=v}return R}function T(w,p,v,I,R,P){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&P===lr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,w.matrixWorld);let O=t.update(w),z=w.material;if(Array.isArray(z)){let Q=O.groups;for(let G=0,Y=Q.length;G<Y;G++){let W=Q[G],tt=z[W.materialIndex];if(tt&&tt.visible){let gt=E(w,tt,I,P);w.onBeforeShadow(i,w,p,v,O,gt,W),i.renderBufferDirect(v,null,O,gt,w,W),w.onAfterShadow(i,w,p,v,O,gt,W)}}}else if(z.visible){let Q=E(w,z,I,P);w.onBeforeShadow(i,w,p,v,O,Q,null),i.renderBufferDirect(v,null,O,Q,w,null),w.onAfterShadow(i,w,p,v,O,Q,null)}}let L=w.children;for(let O=0,z=L.length;O<z;O++)T(L[O],p,v,I,R,P)}function A(w){w.target.removeEventListener("dispose",A);for(let v in c){let I=c[v],R=w.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function F1(i,t){function e(){let D=!1,q=new Ue,it=null,at=new Ue(0,0,0,0);return{setMask:function(Mt){it!==Mt&&!D&&(i.colorMask(Mt,Mt,Mt,Mt),it=Mt)},setLocked:function(Mt){D=Mt},setClear:function(Mt,wt,Jt,st,ae){ae===!0&&(Mt*=st,wt*=st,Jt*=st),q.set(Mt,wt,Jt,st),at.equals(q)===!1&&(i.clearColor(Mt,wt,Jt,st),at.copy(q))},reset:function(){D=!1,it=null,at.set(-1,0,0,0)}}}function n(){let D=!1,q=!1,it=null,at=null,Mt=null;return{setReversed:function(wt){if(q!==wt){let Jt=t.get("EXT_clip_control");wt?Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.ZERO_TO_ONE_EXT):Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.NEGATIVE_ONE_TO_ONE_EXT),q=wt;let st=Mt;Mt=null,this.setClear(st)}},getReversed:function(){return q},setTest:function(wt){wt?bt(i.DEPTH_TEST):Xt(i.DEPTH_TEST)},setMask:function(wt){it!==wt&&!D&&(i.depthMask(wt),it=wt)},setFunc:function(wt){if(q&&(wt=nd[wt]),at!==wt){switch(wt){case yo:i.depthFunc(i.NEVER);break;case Mo:i.depthFunc(i.ALWAYS);break;case So:i.depthFunc(i.LESS);break;case Ks:i.depthFunc(i.LEQUAL);break;case bo:i.depthFunc(i.EQUAL);break;case wo:i.depthFunc(i.GEQUAL);break;case To:i.depthFunc(i.GREATER);break;case Ao:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}at=wt}},setLocked:function(wt){D=wt},setClear:function(wt){Mt!==wt&&(Mt=wt,q&&(wt=1-wt),i.clearDepth(wt))},reset:function(){D=!1,it=null,at=null,Mt=null,q=!1}}}function s(){let D=!1,q=null,it=null,at=null,Mt=null,wt=null,Jt=null,st=null,ae=null;return{setTest:function(Bt){D||(Bt?bt(i.STENCIL_TEST):Xt(i.STENCIL_TEST))},setMask:function(Bt){q!==Bt&&!D&&(i.stencilMask(Bt),q=Bt)},setFunc:function(Bt,Tt,le){(it!==Bt||at!==Tt||Mt!==le)&&(i.stencilFunc(Bt,Tt,le),it=Bt,at=Tt,Mt=le)},setOp:function(Bt,Tt,le){(wt!==Bt||Jt!==Tt||st!==le)&&(i.stencilOp(Bt,Tt,le),wt=Bt,Jt=Tt,st=le)},setLocked:function(Bt){D=Bt},setClear:function(Bt){ae!==Bt&&(i.clearStencil(Bt),ae=Bt)},reset:function(){D=!1,q=null,it=null,at=null,Mt=null,wt=null,Jt=null,st=null,ae=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},f={},d={},u=new WeakMap,m=[],_=null,g=!1,x=null,M=null,E=null,T=null,A=null,w=null,p=null,v=new Vt(0,0,0),I=0,R=!1,P=null,N=null,L=null,O=null,z=null,Q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,Y=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=Y>=1):W.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=Y>=2);let tt=null,gt={},Pt=i.getParameter(i.SCISSOR_BOX),te=i.getParameter(i.VIEWPORT),Z=new Ue().fromArray(Pt),St=new Ue().fromArray(te);function Lt(D,q,it,at){let Mt=new Uint8Array(4),wt=i.createTexture();i.bindTexture(D,wt),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Jt=0;Jt<it;Jt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(q,0,i.RGBA,1,1,at,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(q+Jt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return wt}let Wt={};Wt[i.TEXTURE_2D]=Lt(i.TEXTURE_2D,i.TEXTURE_2D,1),Wt[i.TEXTURE_CUBE_MAP]=Lt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Wt[i.TEXTURE_2D_ARRAY]=Lt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Wt[i.TEXTURE_3D]=Lt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),bt(i.DEPTH_TEST),a.setFunc(Ks),yt(!1),ie(nh),bt(i.CULL_FACE),lt(bs);function bt(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function Xt(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function Fe(D,q){return D===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===q&&d[i.READ_FRAMEBUFFER]===q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,q),d[i.DRAW_FRAMEBUFFER]=q,d[i.READ_FRAMEBUFFER]=q,!0):d[D]===q?!1:(i.bindFramebuffer(D,q),d[D]=q,!0)}function qt(D){return D===i.FRAMEBUFFER&&(D=i.DRAW_FRAMEBUFFER),d[D]||null}function ue(D,q){let it=m,at=!1;if(D){it=u.get(q),it===void 0&&(it=[],u.set(q,it));let Mt=D.textures;if(it.length!==Mt.length||it[0]!==i.COLOR_ATTACHMENT0){for(let wt=0,Jt=Mt.length;wt<Jt;wt++)it[wt]=i.COLOR_ATTACHMENT0+wt;it.length=Mt.length,at=!0}}else it[0]!==i.BACK&&(it[0]=i.BACK,at=!0);at&&i.drawBuffers(it)}function ye(D){return _!==D?(i.useProgram(D),_=D,!0):!1}let et={[ws]:i.FUNC_ADD,[wf]:i.FUNC_SUBTRACT,[Tf]:i.FUNC_REVERSE_SUBTRACT};et[Af]=i.MIN,et[Ef]=i.MAX;let dt={[Rf]:i.ZERO,[Cf]:i.ONE,[Pf]:i.SRC_COLOR,[rh]:i.SRC_ALPHA,[Ff]:i.SRC_ALPHA_SATURATE,[Nf]:i.DST_COLOR,[Lf]:i.DST_ALPHA,[If]:i.ONE_MINUS_SRC_COLOR,[ah]:i.ONE_MINUS_SRC_ALPHA,[Uf]:i.ONE_MINUS_DST_COLOR,[Df]:i.ONE_MINUS_DST_ALPHA,[Of]:i.CONSTANT_COLOR,[Bf]:i.ONE_MINUS_CONSTANT_COLOR,[zf]:i.CONSTANT_ALPHA,[kf]:i.ONE_MINUS_CONSTANT_ALPHA};function lt(D,q,it,at,Mt,wt,Jt,st,ae,Bt){if(D===bs){g===!0&&(Xt(i.BLEND),g=!1);return}if(g===!1&&(bt(i.BLEND),g=!0),D!==bf){if(D!==x||Bt!==R){if((M!==ws||A!==ws)&&(i.blendEquation(i.FUNC_ADD),M=ws,A=ws),Bt)switch(D){case cr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ma:i.blendFunc(i.ONE,i.ONE);break;case ih:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Yt("WebGLState: Invalid blending: ",D);break}else switch(D){case cr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ma:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ih:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case sh:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",D);break}E=null,T=null,w=null,p=null,v.set(0,0,0),I=0,x=D,R=Bt}return}Mt=Mt||q,wt=wt||it,Jt=Jt||at,(q!==M||Mt!==A)&&(i.blendEquationSeparate(et[q],et[Mt]),M=q,A=Mt),(it!==E||at!==T||wt!==w||Jt!==p)&&(i.blendFuncSeparate(dt[it],dt[at],dt[wt],dt[Jt]),E=it,T=at,w=wt,p=Jt),(st.equals(v)===!1||ae!==I)&&(i.blendColor(st.r,st.g,st.b,ae),v.copy(st),I=ae),x=D,R=!1}function It(D,q){D.side===mi?Xt(i.CULL_FACE):bt(i.CULL_FACE);let it=D.side===an;q&&(it=!it),yt(it),D.blending===cr&&D.transparent===!1?lt(bs):lt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let at=D.stencilWrite;o.setTest(at),at&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),fe(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?bt(i.SAMPLE_ALPHA_TO_COVERAGE):Xt(i.SAMPLE_ALPHA_TO_COVERAGE)}function yt(D){P!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),P=D)}function ie(D){D!==yf?(bt(i.CULL_FACE),D!==N&&(D===nh?i.cullFace(i.BACK):D===Mf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Xt(i.CULL_FACE),N=D}function zt(D){D!==L&&(G&&i.lineWidth(D),L=D)}function fe(D,q,it){D?(bt(i.POLYGON_OFFSET_FILL),(O!==q||z!==it)&&(O=q,z=it,a.getReversed()&&(q=-q,it=-it),i.polygonOffset(q,it))):Xt(i.POLYGON_OFFSET_FILL)}function ge(D){D?bt(i.SCISSOR_TEST):Xt(i.SCISSOR_TEST)}function Se(D){D===void 0&&(D=i.TEXTURE0+Q-1),tt!==D&&(i.activeTexture(D),tt=D)}function F(D,q,it){it===void 0&&(tt===null?it=i.TEXTURE0+Q-1:it=tt);let at=gt[it];at===void 0&&(at={type:void 0,texture:void 0},gt[it]=at),(at.type!==D||at.texture!==q)&&(tt!==it&&(i.activeTexture(it),tt=it),i.bindTexture(D,q||Wt[D]),at.type=D,at.texture=q)}function Ze(){let D=gt[tt];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function de(){try{i.compressedTexImage2D(...arguments)}catch(D){Yt("WebGLState:",D)}}function Ie(){try{i.compressedTexImage3D(...arguments)}catch(D){Yt("WebGLState:",D)}}function ut(){try{i.texSubImage2D(...arguments)}catch(D){Yt("WebGLState:",D)}}function We(){try{i.texSubImage3D(...arguments)}catch(D){Yt("WebGLState:",D)}}function Qt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){Yt("WebGLState:",D)}}function jt(){try{i.compressedTexSubImage3D(...arguments)}catch(D){Yt("WebGLState:",D)}}function C(){try{i.texStorage2D(...arguments)}catch(D){Yt("WebGLState:",D)}}function S(){try{i.texStorage3D(...arguments)}catch(D){Yt("WebGLState:",D)}}function k(){try{i.texImage2D(...arguments)}catch(D){Yt("WebGLState:",D)}}function nt(){try{i.texImage3D(...arguments)}catch(D){Yt("WebGLState:",D)}}function $(D){return f[D]!==void 0?f[D]:i.getParameter(D)}function ft(D,q){f[D]!==q&&(i.pixelStorei(D,q),f[D]=q)}function xt(D){Z.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Z.copy(D))}function J(D){St.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),St.copy(D))}function K(D,q){let it=c.get(q);it===void 0&&(it=new WeakMap,c.set(q,it));let at=it.get(D);at===void 0&&(at=i.getUniformBlockIndex(q,D.name),i.uniformBlockBinding(q,at,at),it.set(D,at))}function pt(D,q,it){let Mt=c.get(q).get(D);l[Mt]!==it&&(i.bindBufferBase(i.UNIFORM_BUFFER,Mt,it),l[Mt]=it)}function Dt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},tt=null,gt={},d={},l={},u=new WeakMap,m=[],_=null,g=!1,x=null,M=null,E=null,T=null,A=null,w=null,p=null,v=new Vt(0,0,0),I=0,R=!1,P=null,N=null,L=null,O=null,z=null,Z.set(0,0,i.canvas.width,i.canvas.height),St.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:bt,disable:Xt,bindFramebuffer:Fe,getBoundFramebuffer:qt,drawBuffers:ue,useProgram:ye,setBlending:lt,setMaterial:It,setFlipSided:yt,setCullFace:ie,setLineWidth:zt,setPolygonOffset:fe,setScissorTest:ge,activeTexture:Se,bindTexture:F,unbindTexture:Ze,compressedTexImage2D:de,compressedTexImage3D:Ie,texImage2D:k,texImage3D:nt,pixelStorei:ft,getParameter:$,updateUBOMapping:K,uniformBlockBinding:pt,texStorage2D:C,texStorage3D:S,texSubImage2D:ut,texSubImage3D:We,compressedTexSubImage2D:Qt,compressedTexSubImage3D:jt,scissor:xt,viewport:J,reset:Dt}}function O1(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ct,h=new WeakMap,f=new Set,d,u=new WeakMap,m=new Set,_=new FinalizationRegistry(C=>m.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(C,S){return g?new OffscreenCanvas(C,S):zr("canvas")}function M(C,S,k){let nt=1,$=jt(C);if(($.width>k||$.height>k)&&(nt=k/Math.max($.width,$.height)),nt<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ft=Math.floor(nt*$.width),xt=Math.floor(nt*$.height);d===void 0&&(d=x(ft,xt));let J=S?x(ft,xt):d;return J.width=ft,J.height=xt,J.getContext("2d").drawImage(C,0,0,ft,xt),Zt("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+ft+"x"+xt+")."),J}else return"data"in C&&Zt("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),C;return C}function E(C){return C.type===Dn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function T(C){i.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(C,S,k,nt,$,ft=!1){if(C!==null){if(i[C]!==void 0)return i[C];Zt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let xt;nt&&(xt=t.get("EXT_texture_norm16"),xt||Zt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=S;if(S===i.RED&&(k===i.FLOAT&&(J=i.R32F),k===i.HALF_FLOAT&&(J=i.R16F),k===i.UNSIGNED_BYTE&&(J=i.R8),k===i.UNSIGNED_SHORT&&xt&&(J=xt.R16_EXT),k===i.SHORT&&xt&&(J=xt.R16_SNORM_EXT)),S===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(J=i.R8UI),k===i.UNSIGNED_SHORT&&(J=i.R16UI),k===i.UNSIGNED_INT&&(J=i.R32UI),k===i.BYTE&&(J=i.R8I),k===i.SHORT&&(J=i.R16I),k===i.INT&&(J=i.R32I)),S===i.RG&&(k===i.FLOAT&&(J=i.RG32F),k===i.HALF_FLOAT&&(J=i.RG16F),k===i.UNSIGNED_BYTE&&(J=i.RG8),k===i.UNSIGNED_SHORT&&xt&&(J=xt.RG16_EXT),k===i.SHORT&&xt&&(J=xt.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(J=i.RG8UI),k===i.UNSIGNED_SHORT&&(J=i.RG16UI),k===i.UNSIGNED_INT&&(J=i.RG32UI),k===i.BYTE&&(J=i.RG8I),k===i.SHORT&&(J=i.RG16I),k===i.INT&&(J=i.RG32I)),S===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(J=i.RGB8UI),k===i.UNSIGNED_SHORT&&(J=i.RGB16UI),k===i.UNSIGNED_INT&&(J=i.RGB32UI),k===i.BYTE&&(J=i.RGB8I),k===i.SHORT&&(J=i.RGB16I),k===i.INT&&(J=i.RGB32I)),S===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),k===i.UNSIGNED_INT&&(J=i.RGBA32UI),k===i.BYTE&&(J=i.RGBA8I),k===i.SHORT&&(J=i.RGBA16I),k===i.INT&&(J=i.RGBA32I)),S===i.RGB&&(k===i.UNSIGNED_SHORT&&xt&&(J=xt.RGB16_EXT),k===i.SHORT&&xt&&(J=xt.RGB16_SNORM_EXT),k===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),S===i.RGBA){let K=ft?Br:_e.getTransfer($);k===i.FLOAT&&(J=i.RGBA32F),k===i.HALF_FLOAT&&(J=i.RGBA16F),k===i.UNSIGNED_BYTE&&(J=K===Re?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT&&xt&&(J=xt.RGBA16_EXT),k===i.SHORT&&xt&&(J=xt.RGBA16_SNORM_EXT),k===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function p(C,S){let k;return C?S===null||S===jn||S===As?k=i.DEPTH24_STENCIL8:S===Dn?k=i.DEPTH32F_STENCIL8:S===hr&&(k=i.DEPTH24_STENCIL8,Zt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===jn||S===As?k=i.DEPTH_COMPONENT24:S===Dn?k=i.DEPTH_COMPONENT32F:S===hr&&(k=i.DEPTH_COMPONENT16),k}function v(C,S){return E(C)===!0||C.isFramebufferTexture&&C.minFilter!==He&&C.minFilter!==_n?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function I(C){let S=new WeakRef(C);n.get(C).__ref=S,m.add(S),_.register(C,S,S)}function R(C){let S=n.get(C).__ref;S!==void 0&&(m.delete(S),_.unregister(S))}function P(C){L(C.target)}function N(C){O(C.target)}function L(C){C.removeEventListener("dispose",P),R(C),Q(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&f.delete(C)}function O(C){C.removeEventListener("dispose",N),R(C),Y(C)}function z(){for(let C of m){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?O(S):L(S))}m.clear(),f.clear()}function Q(C){let S=n.get(C);if(S.__webglInit===void 0)return;let k=C.source,nt=u.get(k);if(nt){let $=nt[S.__cacheKey];$.usedTimes--,$.usedTimes===0&&G(C),Object.keys(nt).length===0&&u.delete(k)}n.remove(C)}function G(C){let S=n.get(C);i.deleteTexture(S.__webglTexture);let k=C.source,nt=u.get(k);delete nt[S.__cacheKey],a.memory.textures--}function Y(C){let S=n.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let k=C.depthTexture;if(k&&k.renderTarget===C&&L(k),C.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(S.__webglFramebuffer[$]))for(let ft=0;ft<S.__webglFramebuffer[$].length;ft++)i.deleteFramebuffer(S.__webglFramebuffer[$][ft]);else i.deleteFramebuffer(S.__webglFramebuffer[$]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[$])}else{if(Array.isArray(S.__webglFramebuffer))for(let $=0;$<S.__webglFramebuffer.length;$++)i.deleteFramebuffer(S.__webglFramebuffer[$]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let $=0;$<S.__webglColorRenderbuffer.length;$++)S.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[$]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let nt=C.textures;for(let $=0,ft=nt.length;$<ft;$++){let xt=n.get(nt[$]);xt.__webglTexture&&(i.deleteTexture(xt.__webglTexture),a.memory.textures--),n.remove(nt[$])}n.remove(C)}let W=0;function tt(){W=0}function gt(){return W}function Pt(C){W=C}function te(){let C=W;return C>=s.maxTextures&&Zt("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,C}function Z(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function St(C,S){let k=n.get(C);if(C.isVideoTexture&&We(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&k.__version!==C.version){let nt=C.image;if(nt===null)Zt("WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)Zt("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(k,C,S);return}}else C.isExternalTexture&&(k.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+S)}function Lt(C,S){let k=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&k.__version!==C.version){lt(k,C,S);return}else C.isExternalTexture&&(k.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+S)}function Wt(C,S){let k=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&k.__version!==C.version){lt(k,C,S);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+S)}function bt(C,S){let k=n.get(C);if(C.version>0&&k.__version!==C.version){It(k,C,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+S)}let Xt={[Eo]:i.REPEAT,[hi]:i.CLAMP_TO_EDGE,[Ro]:i.MIRRORED_REPEAT},Fe={[He]:i.NEAREST,[sl]:i.NEAREST_MIPMAP_NEAREST,[mh]:i.NEAREST_MIPMAP_LINEAR,[_n]:i.LINEAR,[Hf]:i.LINEAR_MIPMAP_NEAREST,[Ts]:i.LINEAR_MIPMAP_LINEAR},qt={[Qf]:i.NEVER,[wh]:i.ALWAYS,[Yf]:i.LESS,[Sh]:i.LEQUAL,[Zf]:i.EQUAL,[bh]:i.GEQUAL,[Jf]:i.GREATER,[Kf]:i.NOTEQUAL};function ue(C,S){let k=S.magFilter,nt=S.minFilter;if(S.type===Dn&&S.format!==fi&&S.format!==xi&&t.has("OES_texture_float_linear")===!1&&((k!==He||nt!==He&&nt!==sl)&&ui("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),k=He,nt=nt!==He&&nt!==_n&&S.mipmaps.length>0?sl:He),i.texParameteri(C,i.TEXTURE_WRAP_S,Xt[S.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,Xt[S.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,Xt[S.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,Fe[k]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,Fe[nt]),S.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,qt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===He||S.minFilter!==mh&&S.minFilter!==Ts||S.type===Dn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let $=t.get("EXT_texture_filter_anisotropic");i.texParameterf(C,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function ye(C,S){let k=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",P),I(S));let nt=S.source,$=u.get(nt);$===void 0&&($={},u.set(nt,$));let ft=Z(S);if(ft!==C.__cacheKey){$[ft]===void 0&&($[ft]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,k=!0),$[ft].usedTimes++;let xt=$[C.__cacheKey];xt!==void 0&&($[C.__cacheKey].usedTimes--,xt.usedTimes===0&&G(S)),C.__cacheKey=ft,C.__webglTexture=$[ft].texture}return k}function et(C,S,k){return Math.floor(Math.floor(C/k)/S)}function dt(C,S,k,nt){let ft=C.updateRanges;if(ft.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,k,nt,S.data);else{ft.sort((Dt,D)=>Dt.start-D.start);let xt=0;for(let Dt=1;Dt<ft.length;Dt++){let D=ft[xt],q=ft[Dt],it=D.start+D.count,at=et(q.start,S.width,4),Mt=et(D.start,S.width,4);q.start<=it+1&&at===Mt&&et(q.start+q.count-1,S.width,4)===at?D.count=Math.max(D.count,q.start+q.count-D.start):(++xt,ft[xt]=q)}ft.length=xt+1;let J=e.getParameter(i.UNPACK_ROW_LENGTH),K=e.getParameter(i.UNPACK_SKIP_PIXELS),pt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Dt=0,D=ft.length;Dt<D;Dt++){let q=ft[Dt],it=Math.floor(q.start/4),at=Math.ceil(q.count/4),Mt=it%S.width,wt=Math.floor(it/S.width),Jt=at,st=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(i.UNPACK_SKIP_ROWS,wt),e.texSubImage2D(i.TEXTURE_2D,0,Mt,wt,Jt,st,k,nt,S.data)}C.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,J),e.pixelStorei(i.UNPACK_SKIP_PIXELS,K),e.pixelStorei(i.UNPACK_SKIP_ROWS,pt)}}function lt(C,S,k){let nt=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(nt=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(nt=i.TEXTURE_3D);let $=ye(C,S),ft=S.source;e.bindTexture(nt,C.__webglTexture,i.TEXTURE0+k);let xt=n.get(ft);if(ft.version!==xt.__version||$===!0){if(e.activeTexture(i.TEXTURE0+k),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let st=_e.getPrimaries(_e.workingColorSpace),ae=S.colorSpace===Fi?null:_e.getPrimaries(S.colorSpace),Bt=S.colorSpace===Fi||st===ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt)}e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let K=M(S.image,!1,s.maxTextureSize);K=Qt(S,K);let pt=r.convert(S.format,S.colorSpace),Dt=r.convert(S.type),D=w(S.internalFormat,pt,Dt,S.normalized,S.colorSpace,S.isVideoTexture);ue(nt,S);let q,it=S.mipmaps,at=S.isVideoTexture!==!0,Mt=xt.__version===void 0||$===!0,wt=ft.dataReady,Jt=v(S,K);if(S.isDepthTexture)D=p(S.format===xi,S.type),Mt&&(at?e.texStorage2D(i.TEXTURE_2D,1,D,K.width,K.height):e.texImage2D(i.TEXTURE_2D,0,D,K.width,K.height,0,pt,Dt,null));else if(S.isDataTexture)if(it.length>0){at&&Mt&&e.texStorage2D(i.TEXTURE_2D,Jt,D,it[0].width,it[0].height);for(let st=0,ae=it.length;st<ae;st++)q=it[st],at?wt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,q.width,q.height,pt,Dt,q.data):e.texImage2D(i.TEXTURE_2D,st,D,q.width,q.height,0,pt,Dt,q.data);S.generateMipmaps=!1}else at?(Mt&&e.texStorage2D(i.TEXTURE_2D,Jt,D,K.width,K.height),wt&&dt(S,K,pt,Dt)):e.texImage2D(i.TEXTURE_2D,0,D,K.width,K.height,0,pt,Dt,K.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){at&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Jt,D,it[0].width,it[0].height,K.depth);for(let st=0,ae=it.length;st<ae;st++)if(q=it[st],S.format!==ei)if(pt!==null)if(at){if(wt)if(S.layerUpdates.size>0){let Bt=Lh(q.width,q.height,S.format,S.type);for(let Tt of S.layerUpdates){let le=q.data.subarray(Tt*Bt/q.data.BYTES_PER_ELEMENT,(Tt+1)*Bt/q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,Tt,q.width,q.height,1,pt,le)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,q.width,q.height,K.depth,pt,q.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,st,D,q.width,q.height,K.depth,0,q.data,0,0);else Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?wt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,q.width,q.height,K.depth,pt,Dt,q.data):e.texImage3D(i.TEXTURE_2D_ARRAY,st,D,q.width,q.height,K.depth,0,pt,Dt,q.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{at&&Mt&&e.texStorage2D(i.TEXTURE_2D,Jt,D,it[0].width,it[0].height);for(let st=0,ae=it.length;st<ae;st++)q=it[st],S.format!==ei?pt!==null?at?wt&&e.compressedTexSubImage2D(i.TEXTURE_2D,st,0,0,q.width,q.height,pt,q.data):e.compressedTexImage2D(i.TEXTURE_2D,st,D,q.width,q.height,0,q.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?wt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,q.width,q.height,pt,Dt,q.data):e.texImage2D(i.TEXTURE_2D,st,D,q.width,q.height,0,pt,Dt,q.data)}else if(S.isDataArrayTexture)if(at){if(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Jt,D,K.width,K.height,K.depth),wt)if(S.layerUpdates.size>0){let st=Lh(K.width,K.height,S.format,S.type);for(let ae of S.layerUpdates){let Bt=K.data.subarray(ae*st/K.data.BYTES_PER_ELEMENT,(ae+1)*st/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ae,K.width,K.height,1,pt,Dt,Bt)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,pt,Dt,K.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,D,K.width,K.height,K.depth,0,pt,Dt,K.data);else if(S.isData3DTexture)at?(Mt&&e.texStorage3D(i.TEXTURE_3D,Jt,D,K.width,K.height,K.depth),wt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,pt,Dt,K.data)):e.texImage3D(i.TEXTURE_3D,0,D,K.width,K.height,K.depth,0,pt,Dt,K.data);else if(S.isFramebufferTexture){if(Mt)if(at)e.texStorage2D(i.TEXTURE_2D,Jt,D,K.width,K.height);else{let st=K.width,ae=K.height;for(let Bt=0;Bt<Jt;Bt++)e.texImage2D(i.TEXTURE_2D,Bt,D,st,ae,0,pt,Dt,null),st>>=1,ae>>=1}}else if(S.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let st=i.canvas;if(st.getAttribute("content")!=="drawable"&&st.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==st){st.appendChild(K),f.add(S),st.onpaint=le=>{let Je=le.changedElements;for(let Wn of f)Je.includes(Wn.image)&&(Wn.needsUpdate=!0)},st.requestPaint();return}let ae;try{ae=st.getElementImageDefaultSize(K)}catch(le){if(le.name!=="InvalidStateError")throw le;st.requestPaint();return}let Bt=Math.ceil(ae.width),Tt=Math.ceil(ae.height);if(Bt===0||Tt===0)return;(Mt||C.__width!==Bt||C.__height!==Tt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Bt,Tt,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=Bt,C.__height=Tt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,K,{width:Bt,height:Tt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(it.length>0){if(at&&Mt){let st=jt(it[0]);e.texStorage2D(i.TEXTURE_2D,Jt,D,st.width,st.height)}for(let st=0,ae=it.length;st<ae;st++)q=it[st],at?wt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,pt,Dt,q):e.texImage2D(i.TEXTURE_2D,st,D,pt,Dt,q);S.generateMipmaps=!1}else if(at){if(Mt){let st=jt(K);e.texStorage2D(i.TEXTURE_2D,Jt,D,st.width,st.height)}wt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Dt,K)}else e.texImage2D(i.TEXTURE_2D,0,D,pt,Dt,K);E(S)&&S.mipmapsAutoUpdate===!0&&T(nt),xt.__version=ft.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function It(C,S,k){if(S.image.length!==6)return;let nt=ye(C,S),$=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+k);let ft=n.get($);if($.version!==ft.__version||nt===!0){e.activeTexture(i.TEXTURE0+k);let xt=_e.getPrimaries(_e.workingColorSpace),J=S.colorSpace===Fi?null:_e.getPrimaries(S.colorSpace),K=S.colorSpace===Fi||xt===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let pt=S.isCompressedTexture||S.image[0].isCompressedTexture,Dt=S.image[0]&&S.image[0].isDataTexture,D=[];for(let Tt=0;Tt<6;Tt++)!pt&&!Dt?D[Tt]=M(S.image[Tt],!0,s.maxCubemapSize):D[Tt]=Dt?S.image[Tt].image:S.image[Tt],D[Tt]=Qt(S,D[Tt]);let q=D[0],it=r.convert(S.format,S.colorSpace),at=r.convert(S.type),Mt=w(S.internalFormat,it,at,S.normalized,S.colorSpace),wt=S.isVideoTexture!==!0,Jt=ft.__version===void 0||nt===!0,st=$.dataReady,ae=v(S,q);ue(i.TEXTURE_CUBE_MAP,S);let Bt;if(S.isDepthTexture){if(Mt=p(S.format===xi,S.type),Jt)if(wt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Mt,q.width,q.height);else for(let Tt=0;Tt<6;Tt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,q.width,q.height,0,it,at,null)}else if(pt){wt&&Jt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ae,Mt,q.width,q.height);for(let Tt=0;Tt<6;Tt++){Bt=D[Tt].mipmaps;for(let le=0;le<Bt.length;le++){let Je=Bt[le];S.format!==ei?it!==null?wt?st&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le,0,0,Je.width,Je.height,it,Je.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le,Mt,Je.width,Je.height,0,Je.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):wt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le,0,0,Je.width,Je.height,it,at,Je.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le,Mt,Je.width,Je.height,0,it,at,Je.data)}}}else{if(Bt=S.mipmaps,wt&&Jt){Bt.length>0&&ae++;let Tt=jt(D[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ae,Mt,Tt.width,Tt.height)}for(let Tt=0;Tt<6;Tt++)if(Dt){wt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,D[Tt].width,D[Tt].height,it,at,D[Tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,D[Tt].width,D[Tt].height,0,it,at,D[Tt].data);for(let le=0;le<Bt.length;le++){let Wn=Bt[le].image[Tt].image;wt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le+1,0,0,Wn.width,Wn.height,it,at,Wn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le+1,Mt,Wn.width,Wn.height,0,it,at,Wn.data)}}else{wt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,it,at,D[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,it,at,D[Tt]);for(let le=0;le<Bt.length;le++){let Je=Bt[le];wt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le+1,0,0,it,at,Je.image[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,le+1,Mt,it,at,Je.image[Tt])}}}E(S)&&S.mipmapsAutoUpdate===!0&&T(i.TEXTURE_CUBE_MAP),ft.__version=$.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function yt(C,S,k,nt,$,ft){let xt=r.convert(k.format,k.colorSpace),J=r.convert(k.type),K=w(k.internalFormat,xt,J,k.normalized,k.colorSpace),pt=n.get(S),Dt=n.get(k);if(Dt.__renderTarget=S,!pt.__hasExternalTextures){let D=Math.max(1,S.width>>ft),q=Math.max(1,S.height>>ft);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,ft,K,D,q,S.depth,0,xt,J,null):e.texImage2D($,ft,K,D,q,0,xt,J,null)}e.bindFramebuffer(i.FRAMEBUFFER,C),ut(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,nt,$,Dt.__webglTexture,0,Ie(S)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,nt,$,Dt.__webglTexture,ft),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ie(C,S,k){if(i.bindRenderbuffer(i.RENDERBUFFER,C),S.depthBuffer){let nt=S.depthTexture,$=nt&&nt.isDepthTexture?nt.type:null,ft=p(S.stencilBuffer,$),xt=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ut(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ie(S),ft,S.width,S.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ie(S),ft,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ft,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,C)}else{let nt=S.textures;for(let $=0;$<nt.length;$++){let ft=nt[$],xt=r.convert(ft.format,ft.colorSpace),J=r.convert(ft.type),K=w(ft.internalFormat,xt,J,ft.normalized,ft.colorSpace);ut(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ie(S),K,S.width,S.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ie(S),K,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,K,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function zt(C,S,k){let nt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=n.get(S.depthTexture);$.__renderTarget=S;let ft=nt?S.depthTexture.image[0]:S.depthTexture.image;(!$.__webglTexture||ft.width!==S.width||ft.height!==S.height)&&(ft.width=S.width,ft.height=S.height,S.depthTexture.needsUpdate=!0),nt?bt(S.depthTexture,0):St(S.depthTexture,0);let xt=$.__webglTexture,J=Ie(S),K=nt?i.TEXTURE_CUBE_MAP_POSITIVE_X+k:i.TEXTURE_2D,pt=S.depthTexture.format===xi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===fi)ut(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,K,xt,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,pt,K,xt,0);else if(S.depthTexture.format===xi)ut(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,K,xt,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,pt,K,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function fe(C){let S=n.get(C),k=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let nt=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),nt){let $=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,nt.removeEventListener("dispose",$)};nt.addEventListener("dispose",$),S.__depthDisposeCallback=$}S.__boundDepthTexture=nt}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(k)for(let nt=0;nt<6;nt++)zt(S.__webglFramebuffer[nt],C,nt);else C.texture.mipmaps.length>0?zt(S.__webglFramebuffer[0],C,0):zt(S.__webglFramebuffer,C,0);else if(k){S.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[nt]),S.__webglDepthbuffer[nt]===void 0)S.__webglDepthbuffer[nt]=i.createRenderbuffer(),ie(S.__webglDepthbuffer[nt],C,!1);else{let $=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=S.__webglDepthbuffer[nt];i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,ft)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),ie(S.__webglDepthbuffer,C,!1);else{let $=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,ft)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ge(C,S,k){let nt=n.get(C);S!==void 0&&yt(nt.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&fe(C)}function Se(C){let S=C.texture,k=n.get(C),nt=n.get(S);C.addEventListener("dispose",N),I(C);let $=C.textures,ft=C.isWebGLCubeRenderTarget===!0,xt=$.length>1;if(xt||(nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture()),nt.__version=S.version,a.memory.textures++),ft){k.__webglFramebuffer=[];for(let J=0;J<6;J++)if(S.mipmaps.length>0){k.__webglFramebuffer[J]=[];for(let K=0;K<S.mipmaps.length;K++)k.__webglFramebuffer[J][K]=i.createFramebuffer()}else k.__webglFramebuffer[J]=i.createFramebuffer()}else{if(S.mipmaps.length>0){k.__webglFramebuffer=[];for(let J=0;J<S.mipmaps.length;J++)k.__webglFramebuffer[J]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(xt)for(let J=0,K=$.length;J<K;J++){let pt=n.get($[J]);pt.__webglTexture===void 0&&(pt.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&ut(C)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let J=0;J<$.length;J++){let K=$[J];k.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[J]);let pt=r.convert(K.format,K.colorSpace),Dt=r.convert(K.type),D=w(K.internalFormat,pt,Dt,K.normalized,K.colorSpace,C.isXRRenderTarget===!0),q=Ie(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,D,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,k.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),ie(k.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ft){e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),ue(i.TEXTURE_CUBE_MAP,S);for(let J=0;J<6;J++)if(S.mipmaps.length>0)for(let K=0;K<S.mipmaps.length;K++)yt(k.__webglFramebuffer[J][K],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,K);else yt(k.__webglFramebuffer[J],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);E(S)?T(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let J=0,K=$.length;J<K;J++){let pt=$[J],Dt=n.get(pt),D=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(D=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(D,Dt.__webglTexture),ue(D,pt),yt(k.__webglFramebuffer,C,pt,i.COLOR_ATTACHMENT0+J,D,0),E(pt)&&T(D)}e.unbindTexture()}else{let J=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(J,nt.__webglTexture),ue(J,S),S.mipmaps.length>0)for(let K=0;K<S.mipmaps.length;K++)yt(k.__webglFramebuffer[K],C,S,i.COLOR_ATTACHMENT0,J,K);else yt(k.__webglFramebuffer,C,S,i.COLOR_ATTACHMENT0,J,0);E(S)?T(J):S.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&fe(C)}function F(C){let S=C.textures;for(let k=0,nt=S.length;k<nt;k++){let $=S[k];if(E($)&&$.mipmapsAutoUpdate===!0){let ft=A(C),xt=n.get($).__webglTexture;e.bindTexture(ft,xt),T(ft),e.unbindTexture()}}}let Ze=[];function de(C){if(C.samples>0){if(ut(C)===!1){let S=C.textures,k=C.width,nt=C.height,$=i.COLOR_BUFFER_BIT,ft=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(C),J=S.length>1;if(J)for(let pt=0;pt<S.length;pt++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let pt=0;pt<S.length;pt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[pt]);let Dt=n.get(S[pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Dt,0)}i.blitFramebuffer(0,0,k,nt,0,0,k,nt,$,i.NEAREST),l===!0&&(Ze.length=0,Ze.push(i.COLOR_ATTACHMENT0+pt),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Ze.push(ft),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ze))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let pt=0;pt<S.length;pt++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,xt.__webglColorRenderbuffer[pt]);let Dt=n.get(S[pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,Dt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let S=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Ie(C){return Math.min(s.maxSamples,C.samples)}function ut(C){let S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function We(C){let S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Qt(C,S){let k=C.colorSpace,nt=C.format,$=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||k!==Or&&k!==Fi&&(_e.getTransfer(k)===Re?(nt!==ei||$!==Mn)&&Zt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",k)),S}function jt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=te,this.resetTextureUnits=tt,this.getTextureUnits=gt,this.setTextureUnits=Pt,this.setTexture2D=St,this.setTexture2DArray=Lt,this.setTexture3D=Wt,this.setTextureCube=bt,this.rebindTextures=ge,this.setupRenderTarget=Se,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=de,this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=ut,this.dispose=z}function B1(i,t){function e(n,s=Fi){let r,a=_e.getTransfer(s);if(n===Mn)return i.UNSIGNED_BYTE;if(n===al)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ol)return i.UNSIGNED_SHORT_5_5_5_1;if(n===_h)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===gh)return i.BYTE;if(n===xh)return i.SHORT;if(n===hr)return i.UNSIGNED_SHORT;if(n===rl)return i.INT;if(n===jn)return i.UNSIGNED_INT;if(n===Dn)return i.FLOAT;if(n===ti)return i.HALF_FLOAT;if(n===yh)return i.ALPHA;if(n===Mh)return i.RGB;if(n===ei)return i.RGBA;if(n===fi)return i.DEPTH_COMPONENT;if(n===xi)return i.DEPTH_STENCIL;if(n===ll)return i.RED;if(n===cl)return i.RED_INTEGER;if(n===is)return i.RG;if(n===hl)return i.RG_INTEGER;if(n===ul)return i.RGBA_INTEGER;if(n===va||n===ya||n===Ma||n===Sa)if(a===Re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===va)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===va)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Sa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fl||n===dl||n===pl||n===ml)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===dl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===pl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ml)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===gl||n===xl||n===_l||n===vl||n===yl||n===ba||n===Ml)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===gl||n===xl)return a===Re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_l)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===vl)return r.COMPRESSED_R11_EAC;if(n===yl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ba)return r.COMPRESSED_RG11_EAC;if(n===Ml)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Sl||n===bl||n===wl||n===Tl||n===Al||n===El||n===Rl||n===Cl||n===Pl||n===Il||n===Ll||n===Dl||n===Nl||n===Ul)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Sl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===bl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===wl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Tl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Al)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===El)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Rl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Cl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Pl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Il)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ll)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Dl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Nl)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ul)return a===Re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fl||n===Ol||n===Bl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Fl)return a===Re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ol)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Bl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zl||n===kl||n===wa||n===Vl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===zl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Vl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===As?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var z1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,k1=`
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

}`,Qh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Jr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new In({vertexShader:z1,fragmentShader:k1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new qe(new Ms(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Yh=class extends di{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,d=null,u=null,m=null,_=typeof XRWebGLBinding<"u",g=new Qh,x={},M=e.getContextAttributes(),E=null,T=null,A=[],w=[],p=new ct,v=null,I=null,R=new xn;R.viewport=new Ue;let P=new xn;P.viewport=new Ue;let N=[R,P],L=new el,O=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let St=A[Z];return St===void 0&&(St=new nr,A[Z]=St),St.getTargetRaySpace()},this.getControllerGrip=function(Z){let St=A[Z];return St===void 0&&(St=new nr,A[Z]=St),St.getGripSpace()},this.getHand=function(Z){let St=A[Z];return St===void 0&&(St=new nr,A[Z]=St),St.getHandSpace()};function Q(Z){let St=w.indexOf(Z.inputSource);if(St===-1)return;let Lt=A[St];Lt!==void 0&&(Lt.update(Z.inputSource,Z.frame,c||a),Lt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function G(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",Y);for(let Z=0;Z<A.length;Z++){let St=w[Z];St!==null&&(w[Z]=null,A[Z].disconnect(St))}O=null,z=null,g.reset();for(let Z in x)delete x[Z];if(t.setRenderTarget(E),u=null,d=null,f=null,s=null,T=null,te.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(p.width,p.height,!1),I!==null){let Z=I.camera;Z.fov=I.fov,Z.zoom=I.zoom,Z.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Zt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&Zt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(E=t.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",G),s.addEventListener("inputsourceschange",Y),M.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(p),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Lt=null,Wt=null,bt=null;M.depth&&(bt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Lt=M.stencil?xi:fi,Wt=M.stencil?As:jn);let Xt={colorFormat:e.RGBA8,depthFormat:bt,scaleFactor:r};f=this.getBinding(),d=f.createProjectionLayer(Xt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),T=new Rn(d.textureWidth,d.textureHeight,{format:ei,type:Mn,depthTexture:new Di(d.textureWidth,d.textureHeight,Wt,void 0,void 0,void 0,void 0,void 0,void 0,Lt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Lt={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,Lt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),T=new Rn(u.framebufferWidth,u.framebufferHeight,{format:ei,type:Mn,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),te.setContext(s),te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Y(Z){for(let St=0;St<Z.removed.length;St++){let Lt=Z.removed[St],Wt=w.indexOf(Lt);Wt>=0&&(w[Wt]=null,A[Wt].disconnect(Lt))}for(let St=0;St<Z.added.length;St++){let Lt=Z.added[St],Wt=w.indexOf(Lt);if(Wt===-1){for(let Xt=0;Xt<A.length;Xt++)if(Xt>=w.length){w.push(Lt),Wt=Xt;break}else if(w[Xt]===null){w[Xt]=Lt,Wt=Xt;break}if(Wt===-1)break}let bt=A[Wt];bt&&bt.connect(Lt)}}function W(Z,St){St===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(St.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let St=Z.near,Lt=Z.far;g.texture!==null&&(g.depthNear>0&&(St=g.depthNear),g.depthFar>0&&(Lt=g.depthFar)),L.near=P.near=R.near=St,L.far=P.far=R.far=Lt,(O!==L.near||z!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),O=L.near,z=L.far),L.layers.mask=Z.layers.mask|6,R.layers.mask=L.layers.mask&-5,P.layers.mask=L.layers.mask&-3;let Wt=Z.parent,bt=L.cameras;W(L,Wt);for(let Xt=0;Xt<bt.length;Xt++)W(bt[Xt],Wt);L.projectionMatrix.copy(R.projectionMatrix),L.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&Z.isPerspectiveCamera&&(I={camera:Z,fov:Z.fov,zoom:Z.zoom}),tt(Z,L,Wt)};function tt(Z,St,Lt){Lt===null?Z.matrix.copy(St.matrixWorld):(Z.matrix.copy(Lt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(St.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(St.projectionMatrix),Z.projectionMatrixInverse.copy(St.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Po*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&u===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Z)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(Z){return x[Z]};let gt=null;function Pt(Z,St){if(h=St.getViewerPose(c||a),m=St,h!==null){let Lt=h.views;u!==null&&(t.setRenderTargetFramebuffer(T,u.framebuffer),t.setRenderTarget(T));let Wt=!1;Lt.length!==L.cameras.length&&(L.cameras.length=0,Wt=!0);for(let qt=0;qt<Lt.length;qt++){let ue=Lt[qt],ye=null;if(u!==null)ye=u.getViewport(ue);else{let dt=f.getViewSubImage(d,ue);ye=dt.viewport,qt===0&&(t.setRenderTargetTextures(T,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(T))}let et=N[qt];et===void 0&&(et=new xn,et.layers.enable(qt),et.viewport=new Ue,N[qt]=et),et.matrix.fromArray(ue.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(ue.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(ye.x,ye.y,ye.width,ye.height),qt===0&&(L.matrix.copy(et.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Wt===!0&&L.cameras.push(et)}let bt=s.enabledFeatures;if(bt&&bt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){f=n.getBinding();let qt=f.getDepthInformation(Lt[0]);qt&&qt.isValid&&qt.texture&&g.init(qt,s.renderState)}if(bt&&bt.includes("camera-access")&&_){t.state.unbindTexture(),f=n.getBinding();for(let qt=0;qt<Lt.length;qt++){let ue=Lt[qt].camera;if(ue){let ye=x[ue];ye||(ye=new Jr,x[ue]=ye);let et=f.getCameraImage(ue);ye.sourceTexture=et}}}}for(let Lt=0;Lt<A.length;Lt++){let Wt=w[Lt],bt=A[Lt];Wt!==null&&bt!==void 0&&bt.update(Wt,St,c||a)}gt&&gt(Z,St),St.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:St}),m=null}let te=new Ld;te.setAnimationLoop(Pt),this.setAnimationLoop=function(Z){gt=Z},this.dispose=function(){}}},V1=new Te,Gd=new $t;Gd.set(-1,0,0,0,1,0,0,0,1);function G1(i,t){function e(g,x){g.matrixAutoUpdate===!0&&g.updateMatrix(),x.value.copy(g.matrix)}function n(g,x){x.color.getRGB(g.fogColor.value,Ch(i)),x.isFog?(g.fogNear.value=x.near,g.fogFar.value=x.far):x.isFogExp2&&(g.fogDensity.value=x.density)}function s(g,x,M,E,T){x.isNodeMaterial?x.uniformsNeedUpdate=!1:x.isMeshBasicMaterial?r(g,x):x.isMeshLambertMaterial?(r(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshToonMaterial?(r(g,x),f(g,x)):x.isMeshPhongMaterial?(r(g,x),h(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshStandardMaterial?(r(g,x),d(g,x),x.isMeshPhysicalMaterial&&u(g,x,T)):x.isMeshMatcapMaterial?(r(g,x),m(g,x)):x.isMeshDepthMaterial?r(g,x):x.isMeshDistanceMaterial?(r(g,x),_(g,x)):x.isMeshNormalMaterial?r(g,x):x.isLineBasicMaterial?(a(g,x),x.isLineDashedMaterial&&o(g,x)):x.isPointsMaterial?l(g,x,M,E):x.isSpriteMaterial?c(g,x):x.isShadowMaterial?(g.color.value.copy(x.color),g.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function r(g,x){g.opacity.value=x.opacity,x.color&&g.diffuse.value.copy(x.color),x.emissive&&g.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(g.map.value=x.map,e(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.bumpMap&&(g.bumpMap.value=x.bumpMap,e(x.bumpMap,g.bumpMapTransform),g.bumpScale.value=x.bumpScale,x.side===an&&(g.bumpScale.value*=-1)),x.normalMap&&(g.normalMap.value=x.normalMap,e(x.normalMap,g.normalMapTransform),g.normalScale.value.copy(x.normalScale),x.side===an&&g.normalScale.value.negate()),x.displacementMap&&(g.displacementMap.value=x.displacementMap,e(x.displacementMap,g.displacementMapTransform),g.displacementScale.value=x.displacementScale,g.displacementBias.value=x.displacementBias),x.emissiveMap&&(g.emissiveMap.value=x.emissiveMap,e(x.emissiveMap,g.emissiveMapTransform)),x.specularMap&&(g.specularMap.value=x.specularMap,e(x.specularMap,g.specularMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest);let M=t.get(x),E=M.envMap,T=M.envMapRotation;E&&(g.envMap.value=E,g.envMapRotation.value.setFromMatrix4(V1.makeRotationFromEuler(T)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Gd),g.reflectivity.value=x.reflectivity,g.ior.value=x.ior,g.refractionRatio.value=x.refractionRatio),x.lightMap&&(g.lightMap.value=x.lightMap,g.lightMapIntensity.value=x.lightMapIntensity,e(x.lightMap,g.lightMapTransform)),x.aoMap&&(g.aoMap.value=x.aoMap,g.aoMapIntensity.value=x.aoMapIntensity,e(x.aoMap,g.aoMapTransform))}function a(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,x.map&&(g.map.value=x.map,e(x.map,g.mapTransform))}function o(g,x){g.dashSize.value=x.dashSize,g.totalSize.value=x.dashSize+x.gapSize,g.scale.value=x.scale}function l(g,x,M,E){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.size.value=x.size*M,g.scale.value=E*.5,x.map&&(g.map.value=x.map,e(x.map,g.uvTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function c(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.rotation.value=x.rotation,x.map&&(g.map.value=x.map,e(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function h(g,x){g.specular.value.copy(x.specular),g.shininess.value=Math.max(x.shininess,1e-4)}function f(g,x){x.gradientMap&&(g.gradientMap.value=x.gradientMap)}function d(g,x){g.metalness.value=x.metalness,x.metalnessMap&&(g.metalnessMap.value=x.metalnessMap,e(x.metalnessMap,g.metalnessMapTransform)),g.roughness.value=x.roughness,x.roughnessMap&&(g.roughnessMap.value=x.roughnessMap,e(x.roughnessMap,g.roughnessMapTransform)),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)}function u(g,x,M){g.ior.value=x.ior,x.diffuseRoughness>0&&(g.diffuseRoughness.value=x.diffuseRoughness,x.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=x.diffuseRoughnessMap,e(x.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),x.sheen>0&&(g.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),g.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(g.sheenColorMap.value=x.sheenColorMap,e(x.sheenColorMap,g.sheenColorMapTransform)),x.sheenRoughnessMap&&(g.sheenRoughnessMap.value=x.sheenRoughnessMap,e(x.sheenRoughnessMap,g.sheenRoughnessMapTransform))),x.clearcoat>0&&(g.clearcoat.value=x.clearcoat,g.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(g.clearcoatMap.value=x.clearcoatMap,e(x.clearcoatMap,g.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,e(x.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(g.clearcoatNormalMap.value=x.clearcoatNormalMap,e(x.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===an&&g.clearcoatNormalScale.value.negate())),x.dispersion>0&&(g.dispersion.value=x.dispersion),x.retroreflectivity>0&&(g.retroreflectivity.value=x.retroreflectivity),x.iridescence>0&&(g.iridescence.value=x.iridescence,g.iridescenceIOR.value=x.iridescenceIOR,g.iridescenceThicknessMinimum.value=x.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=x.iridescenceThicknessMaximum,x.iridescenceMap&&(g.iridescenceMap.value=x.iridescenceMap,e(x.iridescenceMap,g.iridescenceMapTransform)),x.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=x.iridescenceThicknessMap,e(x.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),x.transmission>0&&(g.transmission.value=x.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),x.transmissionMap&&(g.transmissionMap.value=x.transmissionMap,e(x.transmissionMap,g.transmissionMapTransform)),g.thickness.value=x.thickness,x.thicknessMap&&(g.thicknessMap.value=x.thicknessMap,e(x.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=x.attenuationDistance,g.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(g.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(g.anisotropyMap.value=x.anisotropyMap,e(x.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=x.specularIntensity,g.specularColor.value.copy(x.specularColor),x.specularColorMap&&(g.specularColorMap.value=x.specularColorMap,e(x.specularColorMap,g.specularColorMapTransform)),x.specularIntensityMap&&(g.specularIntensityMap.value=x.specularIntensityMap,e(x.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,x){x.matcap&&(g.matcap.value=x.matcap)}function _(g,x){let M=t.get(x).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function H1(i,t,e,n){let s={},r={};function a(M,E){let T=E.program;n.uniformBlockBinding(M,T,s[M.id])}function o(M,E){let T=s[M.id];T===void 0&&(m(M),T=l(M),s[M.id]=T,M.addEventListener("dispose",g));let A=E.program;n.updateUBOMapping(M,A);let w=t.render.frame;r[M.id]!==w&&(c(M),r[M.id]=w)}function l(M){let E=i.createBuffer(),T=M.__size,A=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,T,A),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function c(M){let E=s[M.id],T=M.uniforms,A=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let w=0,p=T.length;w<p;w++){let v=T[w];if(Array.isArray(v))for(let I=0,R=v.length;I<R;I++)h(v[I],w,I,A);else h(v,w,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,E,T,A){if(d(M,E,T,A)===!0){let w=M.__offset,p=M.value;if(Array.isArray(p)){let v=0;for(let I=0;I<p.length;I++){let R=p[I],P=_(R,!0);f(R,M.__data,v),v+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else f(p,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,M.__data)}}function f(M,E,T){typeof M=="number"||typeof M=="boolean"?E[T]=M:M.isMatrix3?(E[T]=M.elements[0],E[T+1]=M.elements[1],E[T+2]=M.elements[2],E[T+3]=0,E[T+4]=M.elements[3],E[T+5]=M.elements[4],E[T+6]=M.elements[5],E[T+7]=0,E[T+8]=M.elements[6],E[T+9]=M.elements[7],E[T+10]=M.elements[8],E[T+11]=0):ArrayBuffer.isView(M)?E.set(M.subarray(0,E.length-T),T):M.toArray(E,T)}function d(M,E,T,A){let w=M.value,p=E+"_"+T;if(Array.isArray(w)){A[p]===void 0&&(A[p]=[]);let v=A[p],I=!1;for(let R=0;R<w.length;R++)u(w[R],v,R)===!0&&(I=!0);return I}return u(w,A,p)}function u(M,E,T){if(E[T]===void 0)return typeof M=="number"||typeof M=="boolean"?E[T]=M:ArrayBuffer.isView(M)?E[T]=M.slice():E[T]=M.clone(),!0;{let A=E[T];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return E[T]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function m(M){let E=M.uniforms,T=0,A=16;for(let p=0,v=E.length;p<v;p++){let I=Array.isArray(E[p])?E[p]:[E[p]];for(let R=0,P=I.length;R<P;R++){let N=I[R],L=Array.isArray(N.value)?N.value:[N.value],O=Array.isArray(E[p])||Array.isArray(N.value),z=T;for(let G=0,Y=L.length;G<Y;G++){let W=L[G],tt=_(W,O),gt=T%A,Pt=gt%tt.boundary,te=gt+Pt;T+=Pt,te!==0&&A-te<tt.storage&&(T+=A-te),G===0&&(z=T),T+=tt.storage}let Q=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Q((T-z)/Float32Array.BYTES_PER_ELEMENT),N.__offset=z}}let w=T%A;return w>0&&(T+=A-w),M.__size=T,M.__cache={},this}function _(M,E){let T={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(T.boundary=4,T.storage=4):M.isVector2?(T.boundary=8,T.storage=8):M.isVector3||M.isColor?(T.boundary=16,T.storage=12):M.isVector4?(T.boundary=16,T.storage=16):M.isMatrix3?(T.boundary=16,T.storage=48):M.isMatrix4?(T.boundary=16,T.storage=64):M.isTexture?Zt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(T.boundary=16,T.storage=M.byteLength):Zt("WebGLRenderer: Unsupported uniform value type.",M),E===!0&&(T.boundary=16,T.storage=Math.ceil(T.storage/16)*16),T}function g(M){let E=M.target;E.removeEventListener("dispose",g),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function x(){for(let M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:x}}var W1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),_i=null;function X1(){return _i===null&&(_i=new qr(W1,16,16,is,ti),_i.name="DFG_LUT",_i.minFilter=_n,_i.magFilter=_n,_i.wrapS=hi,_i.wrapT=hi,_i.generateMipmaps=!1,_i.needsUpdate=!0),_i}var Zl=class{constructor(t={}){let{canvas:e=jf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1,outputBufferType:u=Mn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let _=u,g=new Set([ul,hl,cl]),x=new Set([Mn,jn,hr,As,al,ol]),M=new Uint32Array(4),E=new Int32Array(4),T={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,w=null,p=[],v=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=gi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,P=!1,N=null,L=null,O=null,z=null;this._outputColorSpace=gn;let Q=0,G=0,Y=null,W=-1,tt=null,gt=new Ue,Pt=new Ue,te=null,Z=new Vt(0),St=0,Lt=e.width,Wt=e.height,bt=1,Xt=null,Fe=null,qt=new Ue(0,0,Lt,Wt),ue=new Ue(0,0,Lt,Wt),ye=!1,et=new Ki,dt=new No,lt=!1,It=!1,yt=new Te,ie=new B,zt=new Ue,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function Se(){return Y===null?bt:1}let F=n;function Ze(b,U){return e.getContext(b,U)}let de,Ie,ut,We,Qt,jt,C,S,k,nt,$,ft,xt,J,K,pt,Dt,D,q,it,at,Mt,wt;try{let b={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ae,!1),e.addEventListener("webglcontextrestored",Bt,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),F===null){let U="webgl2";if(F=Ze(U,b),F===null)throw Ze(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Jt()}catch(b){throw e.removeEventListener("webglcontextlost",ae,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),Yt("WebGLRenderer: "+b.message),b}function Jt(){de=new n_(F),de.init(),at=new B1(F,de),Ie=new Xx(F,de,t,at),ut=new F1(F,de),Ie.reversedDepthBuffer&&d&&ut.buffers.depth.setReversed(!0),L=F.createFramebuffer(),O=F.createFramebuffer(),z=F.createFramebuffer(),We=new r_(F),Qt=new S1,jt=new O1(F,de,ut,Qt,Ie,at,We),C=new e_(R),S=new s0(F),Mt=new Hx(F,S),k=new i_(F,S,We,Mt),nt=new o_(F,k,S,Mt,We),D=new a_(F,Ie,jt),K=new qx(Qt),$=new M1(R,C,de,Ie,Mt,K),ft=new G1(R,Qt),xt=new w1,J=new P1(de),Dt=new Gx(R,C,ut,nt,m,l),pt=new U1(R,nt,Ie),wt=new H1(F,We,Ie,ut),q=new Wx(F,de,We),it=new s_(F,de,We),We.programs=$.programs,R.capabilities=Ie,R.extensions=de,R.properties=Qt,R.renderLists=xt,R.shadowMap=pt,R.state=ut,R.info=We}_!==Mn&&(I=new c_(_,e.width,e.height,o,s,r));let st=new Yh(R,F);this.xr=st,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let b=de.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=de.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return bt},this.setPixelRatio=function(b){b===void 0||b===bt||(bt=b,this.setSize(Lt,Wt,!1))},this.getSize=function(b){return b.set(Lt,Wt)},this.setSize=function(b,U,X=!0){if(st.isPresenting){Zt("WebGLRenderer: Can't change size while VR device is presenting.");return}Lt=b,Wt=U,e.width=Math.floor(b*bt),e.height=Math.floor(U*bt),X===!0&&(e.style.width=b+"px",e.style.height=U+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,b,U)},this.getDrawingBufferSize=function(b){return b.set(Lt*bt,Wt*bt).floor()},this.setDrawingBufferSize=function(b,U,X){Lt=b,Wt=U,bt=X,e.width=Math.floor(b*X),e.height=Math.floor(U*X),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,b,U)},this.setEffects=function(b){if(_===Mn){Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let U=0;U<b.length;U++)if(b[U].isOutputPass===!0){Zt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(gt)},this.getViewport=function(b){return b.copy(qt)},this.setViewport=function(b,U,X,V){b.isVector4?qt.set(b.x,b.y,b.z,b.w):qt.set(b,U,X,V),ut.viewport(gt.copy(qt).multiplyScalar(Se()).round())},this.getScissor=function(b){return b.copy(ue)},this.setScissor=function(b,U,X,V){b.isVector4?ue.set(b.x,b.y,b.z,b.w):ue.set(b,U,X,V),ut.scissor(Pt.copy(ue).multiplyScalar(Se()).round())},this.getScissorTest=function(){return ye},this.setScissorTest=function(b){ut.setScissorTest(ye=b)},this.setOpaqueSort=function(b){Xt=b},this.setTransparentSort=function(b){Fe=b},this.getClearColor=function(b){return b.copy(Dt.getClearColor())},this.setClearColor=function(){Dt.setClearColor(...arguments)},this.getClearAlpha=function(){return Dt.getClearAlpha()},this.setClearAlpha=function(){Dt.setClearAlpha(...arguments)},this.clear=function(b=!0,U=!0,X=!0){let V=0;if(b){let H=!1;if(Y!==null){let _t=Y.texture.format;H=g.has(_t)}if(H){let _t=Y.texture.type,Nt=x.has(_t),vt=Dt.getClearColor(),Rt=Dt.getClearAlpha(),Ht=vt.r,Kt=vt.g,xe=vt.b;Nt?(M[0]=Ht,M[1]=Kt,M[2]=xe,M[3]=Rt,F.clearBufferuiv(F.COLOR,0,M)):(E[0]=Ht,E[1]=Kt,E[2]=xe,E[3]=Rt,F.clearBufferiv(F.COLOR,0,E))}else V|=F.COLOR_BUFFER_BIT}U&&(V|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(V|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&F.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),N=b},this.dispose=function(){e.removeEventListener("webglcontextlost",ae,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),I!==null&&I.dispose(),Dt.dispose(),xt.dispose(),J.dispose(),jt.dispose(),Qt.dispose(),C.dispose(),nt.dispose(),k.dispose(),Mt.dispose(),wt.dispose(),$.dispose(),st.dispose(),st.removeEventListener("sessionstart",Au),st.removeEventListener("sessionend",Eu),us.stop()};function ae(b){b.preventDefault(),Ah("WebGLRenderer: Context Lost."),P=!0}function Bt(){Ah("WebGLRenderer: Context Restored."),P=!1;let b=We.autoReset,U=pt.enabled,X=pt.autoUpdate,V=pt.needsUpdate,H=pt.type;Jt(),We.autoReset=b,pt.enabled=U,pt.autoUpdate=X,pt.needsUpdate=V,pt.type=H}function Tt(b){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function le(b){let U=b.target;U.removeEventListener("dispose",le),Je(U)}function Je(b){Wn(b),Qt.remove(b)}function Wn(b){let U=Qt.get(b).programs;U!==void 0&&(U.forEach(function(X){$.releaseProgram(X)}),(b.isShaderMaterial||b.isNodeMaterial)&&$.releaseShaderCache(b))}this.renderBufferDirect=function(b,U,X,V,H,_t){U===null&&(U=fe);let Nt=H.isMesh&&H.matrixWorld.determinantAffine()<0,vt=Gp(b,U,X,V,H);ut.setMaterial(V,Nt);let Rt=X.index,Ht=1;if(V.wireframe===!0){if(Rt=k.getWireframeAttribute(X),Rt===void 0)return;Ht=2}let Kt=X.drawRange,xe=X.attributes.position,Ot=Kt.start*Ht,pe=(Kt.start+Kt.count)*Ht;_t!==null&&(Ot=Math.max(Ot,_t.start*Ht),pe=Math.min(pe,(_t.start+_t.count)*Ht)),Rt!==null?(Ot=Math.max(Ot,0),pe=Math.min(pe,Rt.count)):xe!=null&&(Ot=Math.max(Ot,0),pe=Math.min(pe,xe.count));let Xe=pe-Ot;if(Xe<0||Xe===1/0)return;Mt.setup(H,V,vt,X,Rt);let Ne,Le=q;if(Rt!==null&&(Ne=S.get(Rt),Le=it,Le.setIndex(Ne)),H.isMesh)V.wireframe===!0?(ut.setLineWidth(V.wireframeLinewidth*Se()),Le.setMode(F.LINES)):Le.setMode(F.TRIANGLES);else if(H.isLine){let cn=V.linewidth;cn===void 0&&(cn=1),ut.setLineWidth(cn*Se()),H.isLineSegments?Le.setMode(F.LINES):H.isLineLoop?Le.setMode(F.LINE_LOOP):Le.setMode(F.LINE_STRIP)}else H.isPoints?Le.setMode(F.POINTS):H.isSprite&&Le.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(de.get("WEBGL_multi_draw"))Le.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let cn=H._multiDrawStarts,Ut=H._multiDrawCounts,mn=H._multiDrawCount,be=Rt?S.get(Rt).bytesPerElement:1,fs=Qt.get(V).currentProgram.getUniforms();for(let hn=0;hn<mn;hn++)fs.setValue(F,"_gl_DrawID",hn),Le.render(cn[hn]/be,Ut[hn])}else if(H.isInstancedMesh)Le.renderInstances(Ot,Xe,H.count);else if(X.isInstancedBufferGeometry){let cn=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ut=Math.min(X.instanceCount,cn);Le.renderInstances(Ot,Xe,Ut)}else Le.render(Ot,Xe)};function Tu(b,U,X,V){N!==null&&b.isNodeMaterial&&N.setObject(V,b),lt===!0&&K.setState(b,X,!1),b.transparent===!0&&b.side===mi&&b.forceSinglePass===!1?(b.side=an,b.needsUpdate=!0,Ar(b,U,V),b.side=es,b.needsUpdate=!0,Ar(b,U,V),b.side=mi):Ar(b,U,V)}this.compile=function(b,U,X=null){X===null&&(X=b),N!==null&&N.renderStart(b,U,X),w=J.get(X),w.init(U),v.push(w),X.traverseVisible(function(H){H.isLight&&H.layers.test(U.layers)&&(w.pushLight(H),H.castShadow&&w.pushShadow(H))}),b!==X&&b.traverseVisible(function(H){H.isLight&&H.layers.test(U.layers)&&(w.pushLight(H),H.castShadow&&w.pushShadow(H))}),w.setupLights(),N!==null&&N.updateLights(w.state.lightsArray),It=this.localClippingEnabled,lt=K.init(this.clippingPlanes,It),lt===!0&&K.setGlobalState(this.clippingPlanes,U),N!==null&&pt.render(w.state.shadowsArray,X,U);let V=new Set;return b.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let _t=H.material;if(_t)if(Array.isArray(_t))for(let Nt=0;Nt<_t.length;Nt++){let vt=_t[Nt];Tu(vt,X,U,H),V.add(vt)}else Tu(_t,X,U,H),V.add(_t)}),w=v.pop(),N!==null&&N.renderEnd(),V},this.compileAsync=function(b,U,X=null){let V=this.compile(b,U,X);return new Promise(H=>{function _t(){if(V.forEach(function(Nt){let Rt=Qt.get(Nt).currentProgram;(Rt===void 0||Rt.isReady())&&V.delete(Nt)}),V.size===0){H(b);return}setTimeout(_t,10)}de.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let mc=null;function kp(b){mc&&mc(b)}function Au(){us.stop()}function Eu(){us.start()}let us=new Ld;us.setAnimationLoop(kp),typeof self<"u"&&us.setContext(self),this.setAnimationLoop=function(b){mc=b,st.setAnimationLoop(b),b===null?us.stop():us.start()},st.addEventListener("sessionstart",Au),st.addEventListener("sessionend",Eu),this.render=function(b,U){if(U!==void 0&&U.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;N!==null&&N.renderStart(b,U);let X=st.enabled===!0&&st.isPresenting===!0,V=I!==null&&(Y===null||X)&&I.begin(R,Y);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(U),U=st.getCamera()),b.isScene===!0&&b.onBeforeRender(R,b,U,Y),w=J.get(b,v.length),w.init(U),w.state.textureUnits=jt.getTextureUnits(),v.push(w),yt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?dt.setFromArrayCamera(U):et.setFromProjectionMatrix(yt,Bn,U.reversedDepth),It=this.localClippingEnabled,lt=K.init(this.clippingPlanes,It),A=xt.get(b,p.length),A.init(),p.push(A),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let Nt=R.xr.getDepthSensingMesh();Nt!==null&&gc(Nt,U,-1/0,R.sortObjects)}gc(b,U,0,R.sortObjects),A.finish(),N!==null&&N.updateLights(w.state.lightsArray),R.sortObjects===!0&&A.sort(Xt,Fe),ge=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,ge&&Dt.addToRenderList(A,b),this.info.autoReset===!0&&this.info.reset(),lt===!0&&K.beginShadows();let H=w.state.shadowsArray;if(pt.render(H,b,U),lt===!0&&K.endShadows(),(V&&I.hasRenderPass())===!1){let Nt=A.opaque,vt=A.transmissive;if(w.setupLights(),U.isArrayCamera){let Rt=U.cameras;if(vt.length>0)for(let Ht=0,Kt=Rt.length;Ht<Kt;Ht++){let xe=Rt[Ht];Cu(Nt,vt,b,xe)}ge&&Dt.render(b);for(let Ht=0,Kt=Rt.length;Ht<Kt;Ht++){let xe=Rt[Ht];Ru(A,b,xe,xe.viewport)}}else vt.length>0&&Cu(Nt,vt,b,U),ge&&Dt.render(b),Ru(A,b,U)}Y!==null&&G===0&&(jt.updateMultisampleRenderTarget(Y),jt.updateRenderTargetMipmap(Y)),V&&I.end(R),b.isScene===!0&&b.onAfterRender(R,b,U),Mt.resetDefaultState(),W=-1,tt=null,v.pop(),v.length>0?(w=v[v.length-1],jt.setTextureUnits(w.state.textureUnits),lt===!0&&K.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,p.pop(),p.length>0?A=p[p.length-1]:A=null,N!==null&&N.renderEnd()};function gc(b,U,X,V){if(b.visible===!1)return;if(b.layers.test(U.layers)){if(b.isGroup)X=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(U);else if(b.isLight)w.pushLight(b),b.castShadow&&w.pushShadow(b);else if(b.isSprite){let Nt=U.isArrayCamera?dt:et;if(!b.frustumCulled||b.intersectsFrustum(Nt)){V&&zt.setFromMatrixPosition(b.matrixWorld).applyMatrix4(yt);let vt=nt.update(b),Rt=b.material;Rt.visible&&A.push(b,vt,Rt,X,zt.z,null,U)}}else if(b.isMesh||b.isLine||b.isPoints){let Nt=U.isArrayCamera?dt:et;if(!b.frustumCulled||b.intersectsFrustum(Nt)){let vt=nt.update(b),Rt=b.material;if(V&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),zt.copy(b.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),zt.copy(vt.boundingSphere.center)),zt.applyMatrix4(b.matrixWorld).applyMatrix4(yt)),Array.isArray(Rt)){let Ht=vt.groups;for(let Kt=0,xe=Ht.length;Kt<xe;Kt++){let Ot=Ht[Kt],pe=Rt[Ot.materialIndex];pe&&pe.visible&&A.push(b,vt,pe,X,zt.z,Ot,U)}}else Rt.visible&&A.push(b,vt,Rt,X,zt.z,null,U)}}}let _t=b.children;for(let Nt=0,vt=_t.length;Nt<vt;Nt++)gc(_t[Nt],U,X,V)}function Ru(b,U,X,V){let{opaque:H,transmissive:_t,transparent:Nt}=b;w.setupLightsView(X),lt===!0&&K.setGlobalState(R.clippingPlanes,X),V&&ut.viewport(gt.copy(V)),H.length>0&&Va(H,U,X),_t.length>0&&Va(_t,U,X),Nt.length>0&&Va(Nt,U,X),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Cu(b,U,X,V){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[V.id]===void 0){let Ot=de.has("EXT_color_buffer_half_float")||de.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[V.id]=new Rn(1,1,{generateMipmaps:!0,type:Ot?ti:Mn,minFilter:Ts,samples:Math.max(4,Ie.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:_e.workingColorSpace})}let _t=w.state.transmissionRenderTarget[V.id],Nt=V.viewport||gt;_t.setSize(Nt.z*R.transmissionResolutionScale,Nt.w*R.transmissionResolutionScale);let vt=R.getRenderTarget(),Rt=R.getActiveCubeFace(),Ht=R.getActiveMipmapLevel();R.setRenderTarget(_t),R.getClearColor(Z),St=R.getClearAlpha(),St<1&&R.setClearColor(16777215,.5),R.clear(),ge&&Dt.render(X);let Kt=R.toneMapping;R.toneMapping=gi;let xe=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),w.setupLightsView(V),lt===!0&&K.setGlobalState(R.clippingPlanes,V),Va(b,X,V),jt.updateMultisampleRenderTarget(_t),jt.updateRenderTargetMipmap(_t),de.has("WEBGL_multisampled_render_to_texture")===!1){let Ot=!1;for(let pe=0,Xe=U.length;pe<Xe;pe++){let Ne=U[pe],{object:Le,geometry:cn,material:Ut,group:mn}=Ne;if(Ut.side===mi&&Le.layers.test(V.layers)){let be=Ut.side;Ut.side=an,Ut.needsUpdate=!0,Pu(Le,X,V,cn,Ut,mn),Ut.side=be,Ut.needsUpdate=!0,Ot=!0}}Ot===!0&&(jt.updateMultisampleRenderTarget(_t),jt.updateRenderTargetMipmap(_t))}R.setRenderTarget(vt,Rt,Ht),R.setClearColor(Z,St),xe!==void 0&&(V.viewport=xe),R.toneMapping=Kt}function Va(b,U,X){let V=U.isScene===!0?U.overrideMaterial:null;for(let H=0,_t=b.length;H<_t;H++){let Nt=b[H],{object:vt,geometry:Rt,group:Ht}=Nt,Kt=Nt.material;Kt.allowOverride===!0&&V!==null&&(Kt=V),vt.layers.test(X.layers)&&Pu(vt,U,X,Rt,Kt,Ht)}}function Pu(b,U,X,V,H,_t){N!==null&&H.isNodeMaterial&&N.setObject(b,H),b.onBeforeRender(R,U,X,V,H,_t),b.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),H.onBeforeRender(R,U,X,V,b,_t),H.transparent===!0&&H.side===mi&&H.forceSinglePass===!1?(H.side=an,H.needsUpdate=!0,R.renderBufferDirect(X,U,V,H,b,_t),H.side=es,H.needsUpdate=!0,R.renderBufferDirect(X,U,V,H,b,_t),H.side=mi):R.renderBufferDirect(X,U,V,H,b,_t),b.onAfterRender(R,U,X,V,H,_t)}function Iu(b){let U=0;for(let X of b)X.texture!==null&&U++;return U}function Ar(b,U,X){U.isScene!==!0&&(U=fe);let V=Qt.get(b),H=w.state.lights,_t=w.state.shadowsArray,Nt=H.state.version,vt=$.getParameters(b,H.state,_t,U,X,w.state.lightProbeGridArray),Rt=$.getProgramCacheKey(vt),Ht=V.programs;V.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?U.environment:null,V.fog=U.fog;let Kt=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;V.envMap=C.get(b.envMap||V.environment,Kt),V.envMapRotation=V.environment!==null&&b.envMap===null?U.environmentRotation:b.envMapRotation,Ht===void 0&&(b.addEventListener("dispose",le),Ht=new Map,V.programs=Ht,V.programVariants=new Map);let xe=Ht.get(Rt);if(xe!==void 0){if(V.currentProgram===xe&&V.lightsStateVersion===Nt)return Du(b,vt),xe}else vt.uniforms=$.getUniforms(b),N!==null&&b.isNodeMaterial&&N.build(b,X,vt),b.onBeforeCompile(vt,R),xe=$.acquireProgram(vt,Rt),Ht.set(Rt,xe),V.uniforms=vt.uniforms;let Ot=V.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Ot.clippingPlanes=K.uniform),Du(b,vt),V.needsLights=Wp(b),V.lightsStateVersion=Nt,V.needsLights&&(Ot.ambientLightColor.value=H.state.ambient,Ot.sunLights.value=H.state.sun,Ot.sunLightShadows.value=H.state.sunShadow,Ot.directionalLights.value=H.state.directional,Ot.directionalLightShadows.value=H.state.directionalShadow,Ot.spotLights.value=H.state.spot,Ot.spotLightShadows.value=H.state.spotShadow,Ot.rectAreaLights.value=H.state.rectArea,Ot.ltc_1.value=H.state.rectAreaLTC1,Ot.ltc_2.value=H.state.rectAreaLTC2,Ot.pointLights.value=H.state.point,Ot.pointLightShadows.value=H.state.pointShadow,Ot.hemisphereLights.value=H.state.hemi,Ot.sunShadowMatrix.value=H.state.sunShadowMatrix,Ot.sunShadowCascade.value=H.state.sunShadowCascade,Ot.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ot.spotLightMatrix.value=H.state.spotLightMatrix,Ot.spotLightMap.value=H.state.spotLightMap,Ot.pointShadowMatrix.value=H.state.pointShadowMatrix),V.numLightProbeGrids=Iu(w.state.lightProbeGridArray),V.currentProgram=xe,V.uniformsList=null,xe}function Vp(b,U,X,V,H){let _t=Qt.get(b),Nt=_t.currentProgram.id+","+V+","+H,vt=_t.programVariants.get(Nt);return vt===void 0?(vt=Ar(b,U,X),_t.programVariants.set(Nt,vt)):(_t.currentProgram=vt,_t.uniformsList=null,_t.outputColorSpace=V,_t.toneMapping=H),vt}function Lu(b){if(b.uniformsList===null){let U=b.currentProgram.getUniforms();b.uniformsList=fr.seqWithValue(U.seq,b.uniforms)}return b.uniformsList}function Du(b,U){let X=Qt.get(b);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function Gp(b,U,X,V,H){U.isScene!==!0&&(U=fe),jt.resetTextureUnits();let _t=U.fog,Nt=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?U.environment:null,vt=Y===null?R.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:_e.workingColorSpace,Rt=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Ht=C.get(V.envMap||Nt,Rt),Kt=V.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,xe=!!X.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ot=!!X.morphAttributes.position,pe=!!X.morphAttributes.normal,Xe=!!X.morphAttributes.color,Ne=gi;V.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(Ne=R.toneMapping);let Le=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,cn=Le!==void 0?Le.length:0,Ut=Qt.get(V),mn=w.state.lights;if(lt===!0&&(It===!0||b!==tt)){let Oe=b===tt&&V.id===W;K.setState(V,b,Oe)}let be=!1,fs=!1;V.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==mn.state.version||H.isBatchedMesh&&Ut.batching===!1||!H.isBatchedMesh&&Ut.batching===!0||H.isBatchedMesh&&Ut.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Ut.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Ut.instancing===!1||!H.isInstancedMesh&&Ut.instancing===!0||H.isSkinnedMesh&&Ut.skinning===!1||!H.isSkinnedMesh&&Ut.skinning===!0||H.isInstancedMesh&&Ut.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ut.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ut.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ut.instancingMorph===!1&&H.morphTexture!==null||Ut.envMap!==Ht||V.fog===!0&&Ut.fog!==_t||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==K.numPlanes||Ut.numIntersection!==K.numIntersection)||Ut.vertexAlphas!==Kt||Ut.vertexTangents!==xe||Ut.morphTargets!==Ot||Ut.morphNormals!==pe||Ut.morphColors!==Xe||Ut.morphTargetsCount!==cn||Ut.numLightProbeGrids!==Iu(w.state.lightProbeGridArray)?be=!0:(Ut.outputColorSpace!==vt||Ut.toneMapping!==Ne)&&(fs=!0):(be=!0,Ut.__version=V.version);let hn=Ut.currentProgram;(be===!0||fs===!0)&&(hn=fs===!0?Vp(V,U,H,vt,Ne):Ar(V,U,H),N&&V.isNodeMaterial&&N.onUpdateProgram(V,hn,Ut));let Ga=!1,Hi=!1,ds=!1,Me=hn.getUniforms(),rn=Ut.uniforms;if(ut.useProgram(hn.program)&&(Ga=!0,Hi=!0,ds=!0),V.id!==W&&(W=V.id,Hi=!0),Ga||tt!==b){ut.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),Me.setValue(F,"projectionMatrix",b.projectionMatrix),Me.setValue(F,"viewMatrix",b.matrixWorldInverse);let je=Me.map.cameraPosition;je!==void 0&&je.setValue(F,ie.setFromMatrixPosition(b.matrixWorld)),Ie.logarithmicDepthBuffer&&Me.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&Me.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),tt!==b&&(tt=b,Hi=!0,ds=!0)}if(Ut.needsLights&&(mn.state.sunShadowMap.length>0&&Me.setValue(F,"sunShadowMap",mn.state.sunShadowMap,jt),mn.state.directionalShadowMap.length>0&&Me.setValue(F,"directionalShadowMap",mn.state.directionalShadowMap,jt),mn.state.spotShadowMap.length>0&&Me.setValue(F,"spotShadowMap",mn.state.spotShadowMap,jt),mn.state.pointShadowMap.length>0&&Me.setValue(F,"pointShadowMap",mn.state.pointShadowMap,jt)),H.isSkinnedMesh){Me.setOptional(F,H,"bindMatrix"),Me.setOptional(F,H,"bindMatrixInverse");let Oe=H.skeleton;Oe&&(Oe.boneTexture===null&&Oe.computeBoneTexture(),Me.setValue(F,"boneTexture",Oe.boneTexture,jt))}H.isBatchedMesh&&(Me.setOptional(F,H,"batchingTexture"),Me.setValue(F,"batchingTexture",H._matricesTexture,jt),Me.setOptional(F,H,"batchingIdTexture"),Me.setValue(F,"batchingIdTexture",H._indirectTexture,jt),Me.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&Me.setValue(F,"batchingColorTexture",H._colorsTexture,jt));let Xn=X.morphAttributes;if((Xn.position!==void 0||Xn.normal!==void 0||Xn.color!==void 0)&&D.update(H,X,hn),(Hi||Ut.receiveShadow!==H.receiveShadow)&&(Ut.receiveShadow=H.receiveShadow,Me.setValue(F,"receiveShadow",H.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&U.environment!==null&&(rn.envMapIntensity.value=U.environmentIntensity),rn.dfgLUT!==void 0&&(rn.dfgLUT.value=X1()),Hi){if(Me.setValue(F,"toneMappingExposure",R.toneMappingExposure),Ut.needsLights&&Hp(rn,ds),_t&&V.fog===!0&&ft.refreshFogUniforms(rn,_t),ft.refreshMaterialUniforms(rn,V,bt,Wt,w.state.transmissionRenderTarget[b.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){let Oe=T,je=0;for(let oi of w.state.lightProbeGridArray)oi.texture!==null&&(Oe.textures[je]=oi.texture,Oe.min[je]=oi.boundingBox.min,Oe.max[je]=oi.boundingBox.max,Oe.resolution[je]=oi.resolution,Oe.intensity[je]=oi.intensity,je++);for(let oi in Oe)Oe[oi].length=je;rn.probesSH.value=Oe.textures,rn.probesMin.value=Oe.min,rn.probesMax.value=Oe.max,rn.probesResolution.value=Oe.resolution,rn.probesIntensity.value=Oe.intensity}fr.upload(F,Lu(Ut),rn,jt)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(fr.upload(F,Lu(Ut),rn,jt),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&Me.setValue(F,"center",H.center),Me.setValue(F,"modelViewMatrix",H.modelViewMatrix),Me.setValue(F,"normalMatrix",H.normalMatrix),Me.setValue(F,"modelMatrix",H.matrixWorld),V.uniformsGroups!==void 0){let Oe=V.uniformsGroups;for(let je=0,oi=Oe.length;je<oi;je++){let Uu=Oe[je];wt.update(Uu,hn),wt.bind(Uu,hn)}}return hn}function Hp(b,U){b.ambientLightColor.needsUpdate=U,b.sunLights.needsUpdate=U,b.sunLightShadows.needsUpdate=U,b.directionalLights.needsUpdate=U,b.directionalLightShadows.needsUpdate=U,b.pointLights.needsUpdate=U,b.pointLightShadows.needsUpdate=U,b.spotLights.needsUpdate=U,b.spotLightShadows.needsUpdate=U,b.rectAreaLights.needsUpdate=U,b.hemisphereLights.needsUpdate=U}function Wp(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return Q},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(b,U,X){let V=Qt.get(b);V.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Qt.get(b.texture).__webglTexture=U,Qt.get(b.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:X,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,U){let X=Qt.get(b);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(b,U=0,X=0){Y=b,Q=U,G=X;let V=null,H=!1,_t=!1;if(b){let vt=Qt.get(b);if(vt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(F.FRAMEBUFFER,vt.__webglFramebuffer),gt.copy(b.viewport),Pt.copy(b.scissor),te=b.scissorTest,ut.viewport(gt),ut.scissor(Pt),ut.setScissorTest(te),W=-1;return}else if(vt.__webglFramebuffer===void 0)jt.setupRenderTarget(b);else if(vt.__hasExternalTextures)jt.rebindTextures(b,Qt.get(b.texture).__webglTexture,Qt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Kt=b.depthTexture;if(vt.__boundDepthTexture!==Kt){if(Kt!==null&&Qt.has(Kt)&&(b.width!==Kt.image.width||b.height!==Kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");jt.setupDepthRenderbuffer(b)}}let Rt=b.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(_t=!0);let Ht=Qt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ht[U])?V=Ht[U][X]:V=Ht[U],H=!0):b.samples>0&&jt.useMultisampledRTT(b)===!1?V=Qt.get(b).__webglMultisampledFramebuffer:Array.isArray(Ht)?V=Ht[X]:V=Ht,gt.copy(b.viewport),Pt.copy(b.scissor),te=b.scissorTest}else gt.copy(qt).multiplyScalar(bt).round(),Pt.copy(ue).multiplyScalar(bt).round(),te=ye;if(X!==0&&(V=L),ut.bindFramebuffer(F.FRAMEBUFFER,V)&&ut.drawBuffers(b,V),ut.viewport(gt),ut.scissor(Pt),ut.setScissorTest(te),H){let vt=Qt.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,vt.__webglTexture,X)}else if(_t){let vt=U;for(let Rt=0;Rt<b.textures.length;Rt++){let Ht=Qt.get(b.textures[Rt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Rt,Ht.__webglTexture,X,vt)}}else if(b!==null&&X!==0){let vt=Qt.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,vt.__webglTexture,X)}W=-1};function Nu(b){let U=Qt.get(b);return(U.__readFormat!==b.format||U.__readType!==b.type)&&(U.__readFormat=b.format,U.__readType=b.type,U.__formatReadable=Ie.textureFormatReadable(b.format),U.__typeReadable=Ie.textureTypeReadable(b.type)),U}this.readRenderTargetPixels=function(b,U,X,V,H,_t,Nt,vt=0){if(!(b&&b.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=Qt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Nt!==void 0&&(Rt=Rt[Nt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt){let Ht=ut.getBoundFramebuffer(F.READ_FRAMEBUFFER);ut.bindFramebuffer(F.READ_FRAMEBUFFER,Rt);try{let Kt=b.textures[vt],xe=Kt.format,Ot=Kt.type;b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let pe=Nu(Kt);if(pe.__formatReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(pe.__typeReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=b.width-V&&X>=0&&X<=b.height-H&&F.readPixels(U,X,V,H,at.convert(xe),at.convert(Ot),_t)}finally{ut.bindFramebuffer(F.READ_FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(b,U,X,V,H,_t,Nt,vt=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=Qt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Nt!==void 0&&(Rt=Rt[Nt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt)if(U>=0&&U<=b.width-V&&X>=0&&X<=b.height-H){let Ht=ut.getBoundFramebuffer(F.READ_FRAMEBUFFER);ut.bindFramebuffer(F.READ_FRAMEBUFFER,Rt);let Kt=b.textures[vt],xe=Kt.format,Ot=Kt.type;b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let pe=Nu(Kt);if(pe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(pe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xe=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Xe),F.bufferData(F.PIXEL_PACK_BUFFER,_t.byteLength,F.STREAM_READ),F.readPixels(U,X,V,H,at.convert(xe),at.convert(Ot),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ut.bindFramebuffer(F.READ_FRAMEBUFFER,Ht);let Ne=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await ed(F,Ne,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Xe),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,_t),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Xe),F.deleteSync(Ne),_t}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,U=null,X=0){let V=Math.pow(2,-X),H=Math.floor(b.image.width*V),_t=Math.floor(b.image.height*V),Nt=U!==null?U.x:0,vt=U!==null?U.y:0;jt.setTexture2D(b,0),ut.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,Nt,vt,H,_t),ut.unbindTexture()},this.copyTextureToTexture=function(b,U,X=null,V=null,H=0,_t=0){let Nt,vt,Rt,Ht,Kt,xe,Ot,pe,Xe,Ne=b.isCompressedTexture?b.mipmaps[_t]:b.image;if(X!==null)Nt=X.max.x-X.min.x,vt=X.max.y-X.min.y,Rt=X.isBox3?X.max.z-X.min.z:1,Ht=X.min.x,Kt=X.min.y,xe=X.isBox3?X.min.z:0;else{let Me=Math.pow(2,-H);Nt=Math.floor(b.width*Me),vt=Math.floor(b.height*Me),b.isDataArrayTexture?Rt=Ne.depth:b.isData3DTexture?Rt=Math.floor(Ne.depth*Me):Rt=1,Ht=0,Kt=0,xe=0}V!==null?(Ot=V.x,pe=V.y,Xe=V.z):(Ot=0,pe=0,Xe=0);let Le=at.convert(U.format),cn=at.convert(U.type),Ut;U.isData3DTexture?(jt.setTexture3D(U,0),Ut=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(jt.setTexture2DArray(U,0),Ut=F.TEXTURE_2D_ARRAY):(jt.setTexture2D(U,0),Ut=F.TEXTURE_2D),ut.activeTexture(F.TEXTURE0),ut.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),ut.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),ut.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);let mn=ut.getParameter(F.UNPACK_ROW_LENGTH),be=ut.getParameter(F.UNPACK_IMAGE_HEIGHT),fs=ut.getParameter(F.UNPACK_SKIP_PIXELS),hn=ut.getParameter(F.UNPACK_SKIP_ROWS),Ga=ut.getParameter(F.UNPACK_SKIP_IMAGES);ut.pixelStorei(F.UNPACK_ROW_LENGTH,Ne.width),ut.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ne.height),ut.pixelStorei(F.UNPACK_SKIP_PIXELS,Ht),ut.pixelStorei(F.UNPACK_SKIP_ROWS,Kt),ut.pixelStorei(F.UNPACK_SKIP_IMAGES,xe);let Hi=b.isDataArrayTexture||b.isData3DTexture,ds=U.isDataArrayTexture||U.isData3DTexture;if(b.isDepthTexture){let Me=Qt.get(b),rn=Qt.get(U),Xn=Qt.get(Me.__renderTarget),Oe=Qt.get(rn.__renderTarget);ut.bindFramebuffer(F.READ_FRAMEBUFFER,Xn.__webglFramebuffer),ut.bindFramebuffer(F.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer);for(let je=0;je<Rt;je++)Hi&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Qt.get(b).__webglTexture,H,xe+je),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Qt.get(U).__webglTexture,_t,Xe+je)),F.blitFramebuffer(Ht,Kt,Ht+Nt,Kt+vt,Ot,pe,Ot+Nt,pe+vt,F.DEPTH_BUFFER_BIT,F.NEAREST);ut.bindFramebuffer(F.READ_FRAMEBUFFER,null),ut.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||b.isRenderTargetTexture||Qt.has(b)){let Me=Qt.get(b),rn=Qt.get(U);ut.bindFramebuffer(F.READ_FRAMEBUFFER,O),ut.bindFramebuffer(F.DRAW_FRAMEBUFFER,z);for(let Xn=0;Xn<Rt;Xn++)Hi?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Me.__webglTexture,H,xe+Xn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Me.__webglTexture,H),ds?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,rn.__webglTexture,_t,Xe+Xn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,rn.__webglTexture,_t),H!==0?F.blitFramebuffer(Ht,Kt,Ht+Nt,Kt+vt,Ot,pe,Ot+Nt,pe+vt,F.COLOR_BUFFER_BIT,F.NEAREST):ds?F.copyTexSubImage3D(Ut,_t,Ot,pe,Xe+Xn,Ht,Kt,Nt,vt):F.copyTexSubImage2D(Ut,_t,Ot,pe,Ht,Kt,Nt,vt);ut.bindFramebuffer(F.READ_FRAMEBUFFER,null),ut.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else ds?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(Ut,_t,Ot,pe,Xe,Nt,vt,Rt,Le,cn,Ne.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(Ut,_t,Ot,pe,Xe,Ne.width,Ne.height,Rt,Le,Ne.data):F.texSubImage3D(Ut,_t,Ot,pe,Xe,Nt,vt,Rt,Le,cn,Ne):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,_t,Ot,pe,Nt,vt,Le,cn,Ne.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,_t,Ot,pe,Ne.width,Ne.height,Le,Ne.data):F.texSubImage2D(F.TEXTURE_2D,_t,Ot,pe,Nt,vt,Le,cn,Ne);ut.pixelStorei(F.UNPACK_ROW_LENGTH,mn),ut.pixelStorei(F.UNPACK_IMAGE_HEIGHT,be),ut.pixelStorei(F.UNPACK_SKIP_PIXELS,fs),ut.pixelStorei(F.UNPACK_SKIP_ROWS,hn),ut.pixelStorei(F.UNPACK_SKIP_IMAGES,Ga),_t===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&F.generateMipmap(Ut),ut.unbindTexture()},this.initRenderTarget=function(b){Qt.get(b).__webglFramebuffer===void 0&&jt.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?jt.setTextureCube(b,0):b.isData3DTexture?jt.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?jt.setTexture2DArray(b,0):jt.setTexture2D(b,0),ut.unbindTexture()},this.resetState=function(){Q=0,G=0,Y=null,ut.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=_e._getDrawingBufferColorSpace(t),e.unpackColorSpace=_e._getUnpackColorSpace()}};var mt=Math.PI*2,Ct=(i,t=0,e=1)=>i<t?t:i>e?e:i,Ft=(i,t,e)=>i+(t-i)*e,$e=(i,t,e)=>(e=Ct((e-i)/(t-i)),e*e*(3-2*e)),oe=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n)),j=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),Mi=i=>i[Math.random()*i.length|0];function vn(i){return()=>(i=i*16807%2147483647)/2147483647}var Hd=new Map;function $l(i){if(i&&i.length===3&&typeof i!="string")return i;let t=Hd.get(i);if(!t){let e=new Vt(i);t=[e.r,e.g,e.b],Hd.set(i,t)}return t}var ee=(i,t,e)=>(i=$l(i),t=$l(t),[Ft(i[0],t[0],e),Ft(i[1],t[1],e),Ft(i[2],t[2],e)]),Zh=new Te,Wd=new $t,yi=new B,q1=new zn,Q1=new $n,Y1=new B;function ln(i,t,e,n=!1,s=!1){let r=[],a=[],o=n?i:i+1,l=s?t:t+1;for(let c=0;c<l;c++)for(let h=0;h<o;h++){let f=e(h/i,c/t);r.push(f[0],f[1],f[2])}for(let c=0;c<t;c++)for(let h=0;h<i;h++){let f=(h+1)%o,d=(c+1)%l,u=c*o+h,m=c*o+f,_=d*o+f,g=d*o+h;a.push(u,m,g,m,_,g)}return Z1(r,a)}function Z1(i,t){let e=0,n=0,s=0,r=0,a=i.length/3;for(let c=0;c<i.length;c+=3)n+=i[c],s+=i[c+1],r+=i[c+2];n/=a,s/=a,r/=a;let o=new Float32Array(i.length);for(let c=0;c<t.length;c+=3){let h=t[c]*3,f=t[c+1]*3,d=t[c+2]*3,u=i[h]-n,m=i[h+1]-s,_=i[h+2]-r,g=i[f]-n,x=i[f+1]-s,M=i[f+2]-r,E=i[d]-n,T=i[d+1]-s,A=i[d+2]-r;e+=u*(x*A-M*T)-m*(g*A-M*E)+_*(g*T-x*E);let w=g-u,p=x-m,v=M-_,I=E-u,R=T-m,P=A-_,N=p*P-v*R,L=v*I-w*P,O=w*R-p*I;for(let z of[h,f,d])o[z]+=N,o[z+1]+=L,o[z+2]+=O}let l=e<0?-1:1;if(l<0)for(let c=0;c<t.length;c+=3){let h=t[c];t[c]=t[c+1],t[c+1]=h}for(let c=0;c<o.length;c+=3){let h=Math.hypot(o[c],o[c+1],o[c+2])||1;o[c]*=l/h,o[c+1]*=l/h,o[c+2]*=l/h}return{p:i,n:o,i:t}}function gr(i){let t=i.n.map(n=>-n),e=i.i.slice();for(let n=0;n<e.length;n+=3){let s=e[n];e[n]=e[n+1],e[n+1]=s}return{p:i.p,n:t,i:e}}var rt=(i,t=i,e=i,n=24,s=14)=>{let r=[],a=[],o=[];for(let l=0;l<=s;l++)for(let c=0;c<=n;c++){let h=l/s*Math.PI,f=c/n*mt,d=Math.sin(h)*Math.cos(f),u=Math.cos(h),m=Math.sin(h)*Math.sin(f);r.push(d*i,u*t,m*e);let _=Math.hypot(d/i,u/t,m/e);a.push(d/i/_,u/t/_,m/e/_)}for(let l=0;l<s;l++)for(let c=0;c<n;c++){let h=l*(n+1)+c,f=h+1,d=h+n+1,u=d+1;o.push(h,f,d,f,u,d)}return{p:r,n:a,i:o}};function ve(i,t=28,e=1,n){let s=i;if(e>1){s=[];let a=o=>i[Ct(o,0,i.length-1)];for(let o=0;o<i.length-1;o++)for(let l=0;l<e;l++){let c=l/e,h=a(o-1),f=a(o),d=a(o+1),u=a(o+2);s.push([0,1].map(m=>.5*(2*f[m]+(d[m]-h[m])*c+(2*h[m]-5*f[m]+4*d[m]-u[m])*c*c+(3*f[m]-h[m]-3*d[m]+u[m])*c*c*c)))}s.push(i[i.length-1])}let r=s.length-1;return ln(t,r,(a,o)=>{let[l,c]=s[Math.round(o*r)],h=a*mt;return n&&([l,c]=n(h,o,l,c)),l=Math.max(l,5e-4),[Math.sin(h)*l,c,Math.cos(h)*l]},!0)}var ss=(i,t,e=32,n=12,s=1,r)=>ln(e,n,(a,o)=>{let l=a*mt*s,c=o*mt,h=t;return r&&(h=r(l,c,t)),[Math.cos(l)*(i+h*Math.cos(c)),Math.sin(l)*(i+h*Math.cos(c)),h*Math.sin(c)]},s===1,!0);function se(i,t=20,e=.05,n=8){let s=typeof e=="function"?e:()=>e,r=[],a=[],o=[],l=[],c=3;for(let u=0;u<=t;u++)r.push(new B(...i(u/t)));for(let u=0;u<=t;u++)a.push(r[Math.min(t,u+1)].clone().sub(r[Math.max(0,u-1)]).normalize());let h=Math.abs(a[0].y)<.9?new B(0,1,0):new B(1,0,0);for(let u=0;u<=t;u++)h=h.clone().addScaledVector(a[u],-h.dot(a[u])).normalize(),o.push(h),l.push(a[u].clone().cross(h));let f=[];for(let u=c;u>=1;u--){let m=u/c*Math.PI/2;f.push([0,-Math.sin(m)*s(0),Math.cos(m)*s(0)])}for(let u=0;u<=t;u++)f.push([u,0,s(u/t)]);for(let u=1;u<=c;u++){let m=u/c*Math.PI/2;f.push([t,Math.sin(m)*s(1),Math.cos(m)*s(1)])}let d=f.length-1;return ln(n,d,(u,m)=>{let[_,g,x]=f[Math.round(m*d)],M=u*mt,E=Math.max(x,4e-4),T=Math.cos(M)*E,A=Math.sin(M)*E,w=r[_],p=a[_],v=o[_],I=l[_];return[w.x+p.x*g+v.x*T+I.x*A,w.y+p.y*g+v.y*T+I.y*A,w.z+p.z*g+v.z*T+I.z*A]},!0)}var xr=(i,t,e=12)=>se(n=>[0,-t*n,0],1,i,e);function ke(i,t,e,n=.1,s=3,r=1){let a=[],o=[],l=[],c=i/2-n,h=t/2-n,f=e/2-n,d=x=>{let M=[];for(let T=0;T<=s;T++)M.push([-x,-Math.cos(T/s*Math.PI/2)]);let E=Math.max(1,Math.round(x*2/r));for(let T=1;T<E;T++)M.push([Ft(-x,x,T/E),0]);for(let T=0;T<=s;T++)M.push([x,Math.sin(T/s*Math.PI/2)]);return M},u=d(c),m=d(h),_=d(f),g=(x,M,E)=>{let T=a.length/3,A=x.length;for(let w of M)for(let p of x){let[v,I]=E(p,w),R=Math.hypot(...I)||1;o.push(I[0]/R,I[1]/R,I[2]/R),a.push(v[0]+I[0]/R*n,v[1]+I[1]/R*n,v[2]+I[2]/R*n)}for(let w=0;w<M.length-1;w++)for(let p=0;p<A-1;p++){let v=T+w*A+p,I=v+1,R=v+A,P=R+1;l.push(v,I,R,I,P,R)}};for(let x of[1,-1])g(x>0?u:u.slice().reverse(),m,(M,E)=>[[M[0],E[0],x*f],[M[1],E[1],x]]),g(x>0?_.slice().reverse():_,m,(M,E)=>[[x*c,E[0],M[0]],[x,E[1],M[1]]]),g(u,x>0?_.slice().reverse():_,(M,E)=>[[M[0],x*h,E[0]],[M[1],x,E[1]]]);return{p:a,n:o,i:l}}function Oi(i,t,e=.04,n=10,s=3){let r=new sa(i,{depth:t,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelSegments:s,curveSegments:n}),a=Array.from(r.attributes.position.array),o=Array.from(r.attributes.normal.array);for(let c=2;c<a.length;c+=3)a[c]-=t/2;let l=[];for(let c=0;c<a.length/3;c++)l.push(c);return{p:a,n:o,i:l}}var J1=(i=1)=>{let t=new Vn;return t.moveTo(0,-.55*i),t.bezierCurveTo(-.95*i,.02*i,-.62*i,.72*i,0,.3*i),t.bezierCurveTo(.62*i,.72*i,.95*i,.02*i,0,-.55*i),t},K1=(i=1,t=.52,e=5)=>{let n=new Vn;for(let s=0;s<e*2;s++){let r=Math.PI/2+s*Math.PI/e,a=s%2?i*t:i;n[s?"lineTo":"moveTo"](Math.cos(r)*a,Math.sin(r)*a)}return n.closePath(),n},Sn=(i,t=.12)=>Oi(J1(i),i*t,i*.16,10,3),Bi=(i,t=.12,e=.55,n=5)=>Oi(K1(i*.84,e,n),i*t,i*.16,2,3),Et=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(t,e,n={}){let s=n.scale===void 0?[1,1,1]:typeof n.scale=="number"?[n.scale,n.scale,n.scale]:n.scale,r=n.rot||[0,0,0],a=n.at||[0,0,0];Zh.compose(yi.set(...a),q1.setFromEuler(Q1.set(r[0],r[1],r[2],"YXZ")),Y1.set(...s)),Wd.getNormalMatrix(Zh);let o=this.p.length/3,l=n.rough??.42,c=n.glow??0,h=typeof e=="function"?e:null,f=h?null:$l(e),d=s[0]*s[1]*s[2]<0;for(let u=0;u<t.p.length;u+=3){let m=t.p[u],_=t.p[u+1],g=t.p[u+2],x=h?$l(h(m,_,g,t.n[u],t.n[u+1],t.n[u+2])):f;yi.set(m,_,g).applyMatrix4(Zh),this.p.push(yi.x,yi.y,yi.z);let M=1;n.ao&&(M=Ft(n.ao[2],1,$e(n.ao[0],n.ao[1],yi.y))),yi.set(t.n[u],t.n[u+1],t.n[u+2]).applyMatrix3(Wd).normalize(),this.n.push(yi.x,yi.y,yi.z),this.c.push(x[0]*M,x[1]*M*(M<1?.97:1),x[2]*M),this.m.push(l,c)}for(let u=0;u<t.i.length;u+=3)d?this.i.push(o+t.i[u],o+t.i[u+2],o+t.i[u+1]):this.i.push(o+t.i[u],o+t.i[u+1],o+t.i[u+2]);return this}build(){let t=new Cn;return t.setAttribute("position",new ze(this.p,3)),t.setAttribute("normal",new ze(this.n,3)),t.setAttribute("color",new ze(this.c,3)),t.setAttribute("aM",new ze(this.m,2)),t.setIndex(this.i),t}mesh(t=Ce,e=!0,n=!0){let s=new qe(this.build(),t);return s.castShadow=e,s.receiveShadow=n,s}},jl={uRim:{value:.32},uLamp:{value:1}};function tc(i={}){let t=new aa({vertexColors:!0,roughness:1,metalness:0,...i});return t.onBeforeCompile=e=>{e.uniforms.uRim=jl.uRim,e.uniforms.uLamp=jl.uLamp,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aM;varying vec2 vM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vM=aM;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vM;uniform float uRim;uniform float uLamp;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=vM.x;").replace("#include <emissivemap_fragment>",`float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=diffuseColor.rgb*(fr*fr*fr*uRim+vM.y*uLamp);`)},t.customProgramCacheKey=()=>"candy",t}var Ra={c:{value:new Vt("#fff")},k:{value:0}};function Xd(){let i=tc(),t=i.onBeforeCompile;return i.onBeforeCompile=e=>{t(e),e.uniforms.uLand=Ra.c,e.uniforms.uLandK=Ra.k,e.fragmentShader=e.fragmentShader.replace("uniform float uLamp;","uniform float uLamp;uniform vec3 uLand;uniform float uLandK;").replace("#include <color_fragment>",`#include <color_fragment>
float ll=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,uLand*(.3+ll*1.15),uLandK);`)},i.customProgramCacheKey=()=>"land",i}var Ce=tc();var Ca={day:{land:"#ffffff",landK:0,top:"#2f9df0",mid:"#8fd6ff",low:"#ffeef6",sun:"#fff0d2",sunI:2.7,sky:"#bfe2ff",gnd:"#ffb9d0",hemiI:.62,env:.42,fog:"#cfeaff",lamp:.5,star:0,exp:.96},noon:{land:"#ffe0f0",landK:.06,top:"#4a9bff",mid:"#b6c8ff",low:"#ffdcee",sun:"#ffecc8",sunI:2.65,sky:"#cdd8ff",gnd:"#ffbcb6",hemiI:.64,env:.42,fog:"#dcdcff",lamp:.55,star:0,exp:.96},eve:{land:"#d596e6",landK:.86,top:"#5140bc",mid:"#c06ad4",low:"#ffb997",sun:"#ffcb94",sunI:2.3,sky:"#c39cff",gnd:"#ff8bb4",hemiI:.7,env:.38,fog:"#cf8bd4",lamp:.95,star:.55,exp:.98},night:{land:"#8464e0",landK:.92,top:"#1f1670",mid:"#6236ba",low:"#ff80b8",sun:"#ffd2b4",sunI:2,sky:"#a48cff",gnd:"#ff7fc0",hemiI:.75,env:.36,fog:"#9058c8",lamp:1.3,star:1,exp:1},dawn:{land:"#ffd9c0",landK:.14,top:"#6c97ff",mid:"#ffb6d2",low:"#ffeeb8",sun:"#ffdca0",sunI:2.6,sky:"#ffd3e4",gnd:"#ffb39c",hemiI:.64,env:.42,fog:"#ffcdd8",lamp:.7,star:0,exp:.97}};function qd(i,t){i.toneMapping=ga,i.toneMappingExposure=1,i.shadowMap.enabled=!0,i.shadowMap.type=Ss,i.outputColorSpace=gn;let e={t:{value:new Vt},m:{value:new Vt},l:{value:new Vt},s:{value:0},time:{value:0},sd:{value:[-.45,.32]}},n=new qe(new ar(180,32,24),new In({side:an,depthWrite:!1,fog:!1,uniforms:e,vertexShader:"varying vec3 d;void main(){d=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;}",fragmentShader:`varying vec3 d;uniform vec3 t,m,l;uniform float s,time;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(l,m,smoothstep(-.02,.2,y));c=mix(c,t,smoothstep(.16,.62,y));
        c+=vec3(1.,.93,.75)*pow(max(0.,dot(n,normalize(vec3(-.5,.34,-.8)))),26.)*.35;
        if(s>.01){vec2 g=vec2(atan(n.x,-n.z)*26.,y*34.),i=floor(g);float k=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6;float a=step(.72,k)*smoothstep(.13,.0,length(o))*(.6+.4*sin(time*2.+k*40.));c+=a*s*smoothstep(.12,.4,y)*vec3(1.,.95,.8);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));n.frustumCulled=!1,n.renderOrder=-10,t.add(n);let s=new vs,r=new qe(new ar(10,32,16),new In({side:an,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;float b(vec3 n,vec3 c,float a,float e){return smoothstep(a,e,dot(n,normalize(c)));}
      void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.95,.62,.68),vec3(.72,.86,1.),smoothstep(-.25,.35,n.y));c+=vec3(1.,.96,.88)*b(n,vec3(-.6,.9,.7),.9,.95)*7.;c+=vec3(1.,.9,.95)*b(n,vec3(.9,.5,.5),.94,.97)*3.;c+=vec3(.8,.9,1.)*b(n,vec3(0.,.3,-1.),.8,.95)*1.2;gl_FragColor=vec4(c,1.);}`}));s.add(r);let a=new dr(i);t.environment=a.fromScene(s,.03).texture,a.dispose();let o=new fa("#fff",2.5);o.position.set(-9,17,13),o.castShadow=!0;let l=o.shadow;l.mapSize.set(2048,2048),l.camera.left=-17,l.camera.right=13,l.camera.top=15,l.camera.bottom=-11,l.camera.near=1,l.camera.far=60,l.bias=-4e-4,l.normalBias=.035,l.radius=3.2;let c=new ca("#fff","#fff",1);t.add(o,o.target,c),t.fog=new Vr("#fff",34,230);let h={},f=m=>new Vt(m),d={};for(let m in Ca){h[m]={};for(let _ in Ca[m])h[m][_]=typeof Ca[m][_]=="string"?f(Ca[m][_]):Ca[m][_]}let u={sun:o,hemi:c,sky:n,u:e,from:"day",to:"day",k:1,apply(m,_,g){m=h[m],_=h[_];for(let x in m)d[x]=typeof m[x]=="number"?Ft(m[x],_[x],g):(d[x]||new Vt).copy(m[x]).lerp(_[x],g);e.t.value.copy(d.top),e.m.value.copy(d.mid),e.l.value.copy(d.low),e.s.value=d.star,o.color.copy(d.sun),o.intensity=d.sunI,c.color.copy(d.sky),c.groundColor.copy(d.gnd),c.intensity=d.hemiI,t.environmentIntensity=d.env,t.fog.color.copy(d.fog),jl.uLamp.value=d.lamp,Ra.c.value.copy(d.land),Ra.k.value=d.landK,i.toneMappingExposure=d.exp},go(m,_=4){u.to!==m&&(u.from=(u.k>=1,u.to),u.to=m,u.k=0,u.sp=1/_)},update(m){e.time.value+=m,u.k<1&&(u.k=Math.min(1,u.k+m*u.sp),u.apply(u.from,u.to,u.k*u.k*(3-2*u.k)))}};return u.apply("day","day",1),u}var Pa="#3b1622",$1="#ff7d9b";function j1(i){return(t,e,n=0)=>{let r=i(t,e),a=-(i(t+.01,e)-i(t-.01,e))/(2*.01),o=-(i(t,e+.01)-i(t,e-.01))/(2*.01),l=Math.hypot(a,o,1);return{at:[t+a/l*n,e+o/l*n,r+n/l],rot:[-Math.asin(o/l),Math.atan2(a,1),0]}}}function bn(i,t,{y:e,dx:n=.17,s=1,my:r=.13,cx:a=.3,cy:o=.09,big:l=1,lashes:c=!1}){let h=j1(t),f=new Et,d=new Et,u=new Et,m=new Et;for(let A of[-1,1]){let w=h(A*n,e,.004),p=w.rot,v=(R,P,N)=>[w.at[0]+R*Math.cos(p[1])+N*Math.sin(p[1]),w.at[1]+P-e,w.at[2]-R*Math.sin(p[1])+N*Math.cos(p[1])];if(f.add(rt(.062*s*l,.09*s*l,.032*s,18,12),(R,P)=>c?ee(Pa,"#c2566a",Ct(-P/(.09*s)*1.15-.05)):ee(Pa,"#8a3b3a",Ct(-P/(.09*s)*.9)),{at:v(0,0,0),rot:p,rough:.16}),f.add(rt(.024*s*l,.029*s*l,.012*s,10,8),"#ffffff",{at:v(.018*s,.036*s,.027*s),rot:p,glow:.9}),f.add(rt(.012*s*l,.013*s*l,.008*s,8,6),"#ffffff",{at:v(-.02*s,-.036*s,.027*s),rot:p,glow:.7}),c)for(let[R,P]of[[.55,.06],[1,.055]])f.add(se(N=>{let L=Math.PI/2-A*R,O=1+N*.55;return[Math.cos(L)*.068*s*O,Math.sin(L)*.098*s*O,.012]},3,N=>.011*s*(1-N*.8),6),Pa,{at:v(0,0,0),rot:p});d.add(se(R=>[(R-.5)*.15*s,(1-(2*R-1)**2)*.07*s-.02*s,.012],10,.017*s,6),Pa,{at:v(0,0,0),rot:p,rough:.3});let I=h(A*a,e-o*s,.002);i.add(rt(.072*s,.046*s,.012,16,8),$1,{at:I.at,rot:I.rot,rough:.9,glow:.16})}let _=h(0,e-r*s,.006);u.add(se(A=>{let w=(A-.5)*.15*s,p=-(1-(2*A-1)**2)*.045*s;return h(w,e-r*s+p,.008).at},12,.015*s,6),"#7a2438",{rough:.3});let g=(A,w,p,v)=>ln(18,4,(I,R)=>{let P=I*mt,N=Math.cos(P),L=Math.sin(P),O=L>0?L*w*.16:L*w;return[N*A*R,O*R,p+(1-R*R)*v]},!0);m.add(g(.082*s,.115*s,.004,.012),"#8f1f3c",{at:[_.at[0],_.at[1]+.03*s,_.at[2]],rot:_.rot,rough:.5}),m.add(rt(.048*s,.036*s,.012,12,8),"#ff7f98",{at:[_.at[0],_.at[1]-.042*s,_.at[2]+.012],rot:_.rot,rough:.5});let x=f.mesh(Ce,!1,!1),M=d.mesh(Ce,!1,!1),E=u.mesh(Ce,!1,!1),T=m.mesh(Ce,!1,!1);return x.position.y=e,M.position.y=e,M.visible=!1,T.visible=!1,{eyes:x,happy:M,smile:E,open:T}}var Jh=(i,t,e,n,s,r,a=r,o=0)=>{for(let l of[-1,1])i.add(ln(20,8,(c,h)=>{let f=c*mt,d=Math.sin(Math.min(1,h*1.08)*Math.PI*.86+.12)**.8;return[l*h*s,Math.sin(f)*s*.5*(.18+h*.82)*d,Math.cos(f)*s*.22*d]},!0),r,{at:[t,e,n],rot:[o,0,0],rough:.3});i.add(rt(s*.24,s*.26,s*.24,14,10),a,{at:[t,e,n+s*.06],rough:.22})},ec=(i,t,e=.085,n=.24,s)=>{let r=new Et().add(xr(e,n,12),i,{rough:.45}).add(rt(e*1.35,e*1.3,e*1.35,16,12),t||i,{at:[0,-n-e*.3,0],rough:.45});return s&&s(r),r.mesh()},tv=(i,t=1)=>new Et().add(rt(.145*t,.1*t,.19*t,18,12),i,{at:[0,-.03,.05],rough:.4,ao:[-.12,.05,.75]}).mesh(Ce,!0,!1);function Si(i){let t=new we,e=new we,n=i.face;t.add(e);let s=i.body.mesh();e.add(s,n.eyes,n.happy,n.smile,n.open);let r=new we;i.top&&(r.add(i.top.mesh()),r.position.set(...i.topAt||[0,0,0]),e.add(r));let[a,o,l]=i.sh,c=ec(i.ac,i.hc,i.ar,i.al,i.ax),h=ec(i.ac,i.hc,i.ar,i.al,i.ax);c.position.set(-a,o,l),h.position.set(a,o,l),e.add(c,h);let f=[];if(i.fx)for(let d of[-1,1]){let u=tv(i.fc,i.fr);u.position.set(d*i.fx,.13,.04),u.userData.x=d*i.fx,t.add(u),f.push(u)}return{root:t,sq:e,body:s,top:r,topY:i.topAt?i.topAt[1]:0,aL:c,aR:h,feet:f,...n,h:i.h,key:i.key,color:i.color,band:i.band,kind:i.kind,r:i.r||.62}}var Kh=(i,t,e,n,s,r=0)=>{let a=vn(s),o=[a()*mt,a()*mt],l=h=>(.5+.5*Math.sin(h*e+o[0]))*.75+(.5+.5*Math.sin(h*(e*2-3)+o[1]))*.25,c=i[i.length-2][1];return ve(i,t,1,(h,f,d,u)=>{let m=Ct((f-.55)/.45),_=l(h)**1.6*n*m;return[d+_*r+Math.sin(m*Math.PI)*.012,u-_]})},ev=(i,t,e,n,s,r=60)=>se(a=>{let o=a*s*mt,l=e*(1-a)**.85;return[Math.sin(o)*l,i+t*a**.92,Math.cos(o)*l]},r,a=>Ft(n,n*.22,a**1.1),10),ni={};ni.cake=()=>{let i=new Et,t="#ffd98c",e="#fff7ec";i.add(ke(1,.46,.84,.1),(r,a)=>ee("#f5bd63",t,Ct(a*3+.8)),{at:[0,.33,0],rough:.85}),i.add(ke(1.05,.13,.89,.06),e,{at:[0,.6,0],rough:.5});for(let[r,a,o]of[[-.34,.43,0],[0,.44,0],[.34,.43,0],[.51,.15,1.57],[.51,-.2,1.57],[-.51,.15,-1.57],[-.51,-.2,-1.57]])i.add(rt(.105,.075,.03,14,10),"#ff4d68",{at:[r,.6,a],rot:[0,o,0],rough:.25}),i.add(rt(.055,.034,.034,12,8),"#ffc2cb",{at:[r,.6,a],rot:[0,o,0],rough:.3});i.add(ke(1,.2,.84,.08),t,{at:[0,.74,0],rough:.85}),i.add(ke(1.1,.2,.94,.1),e,{at:[0,.92,0],rough:.45});let n=vn(5);for(let r=0;r<18;r++){let a=r/18*4,o=a|0,l=(a%1-.5)*.92,c=.08+n()*.14,h=.075+n()*.03,[f,d]=o===0?[l,.43]:o===1?[.51,-l*.8]:o===2?[-l,-.43]:[-.51,l*.8];i.add(se(u=>[0,-c*u,0],2,h,10),e,{at:[f,.88,d],rough:.45})}for(let r=0;r<10;r++){let a=r/10*mt;i.add(rt(.09,.075,.09,12,8),"#fffdf6",{at:[Math.sin(a)*.4,1.04,Math.cos(a)*.32],rough:.45})}let s=new Et;s.add(ve([[0,0],[.2,.01],[.19,.08],[.1,.14],[0,.16]],20,3,(r,a,o,l)=>[o*(1+.08*Math.sin(r*7+a*5)),l]),e,{rough:.45}),s.add(ve([[0,.06],[.11,.08],[.21,.22],[.225,.34],[.16,.44],[0,.47]],24,4),(r,a)=>ee("#ff6b6b","#e81f3f",Ct(1.6-a*3.4)),{rough:.22});for(let r=0;r<26;r++){let a=.14+r%5*.06,o=r*2.399,l=[.155,.2,.22,.222,.2][r%5];s.add(rt(.012,.02,.008,6,5),"#ffe08a",{at:[Math.sin(o)*l,a,Math.cos(o)*l],rot:[0,o,0]})}for(let r=0;r<6;r++)s.add(rt(.04,.015,.11,10,6),"#4fb558",{at:[Math.sin(r/6*mt)*.09,.465,Math.cos(r/6*mt)*.09],rot:[.35,r/6*mt,0],rough:.5});return s.add(xr(.016,.08,6),"#4fb558",{at:[0,.55,0]}),Si({key:"cake",band:"#ffbcd2",color:"#ffa9c4",kind:0,body:i,face:bn(i,()=>.42,{y:.4,dx:.18,s:1.1,my:.13,cx:.32}),top:s,topAt:[0,1,0],sh:[.5,.42,.12],ac:"#ffcf80",hc:"#fff3df",fx:.23,fc:"#ef5670",h:1.5})};ni.pudding=()=>{let i=new Et,t=n=>.565-(n-.16)*.21;i.add(ve([[0,.1],[.5,.1],[.555,.13],[.565,.2],[t(.5),.5],[t(.86),.86],[.36,.93],[0,.95]],36,3),(n,s)=>ee("#f7a92c","#ffe07a",Ct((s-.1)*1.5)),{rough:.2,glow:.05}),i.add(Kh([[0,1],[.2,1],[.33,.985],[.405,.94],[.44,.87],[.46,.8],[.43,.77]],60,6,.2,11,.21),"#8c3d12",{rough:.12});let e=new Et;return e.add(ve([[0,0],[.19,0],[.21,.05],[.14,.11],[.13,.13],[.06,.18],[0,.2]],28,3,(n,s,r,a)=>[r*(1+.1*Math.sin(n*8+s*6)),a]),"#fff8ee",{rough:.45}),e.add(rt(.115,.11,.115,20,14),"#e81f3f",{at:[0,.26,0],rough:.12}),e.add(se(n=>[n*.07,.36+n*.14,0],6,.012,6),"#6fae4a"),Si({key:"pudding",band:"#ffe14d",color:"#ffd93b",kind:1,body:i,face:bn(i,(n,s)=>Math.sqrt(Math.max(.01,t(s)**2-n*n)),{y:.5,dx:.18,s:1.1,cx:.31}),top:e,topAt:[0,.99,0],sh:[.5,.52,.08],ac:"#ffc94d",fx:.22,fc:"#ef9a28",h:1.35})};ni.donut=()=>{let i=new Et,t=.72,e=.355,n=.245;i.add(ss(e,n,44,18),(o,l,c)=>ee("#f0b566","#cf8238",Ct(-c*2.2+.35)),{at:[0,t,0],rough:.75}),i.add(ln(72,12,(o,l)=>{let c=o*mt,h=1.72+.22*Math.sin(c*7)+.12*Math.sin(c*11+1),f=Math.PI/2+Ft(-h,h,l),d=n+.028*Math.sin(l*Math.PI)**.35;return[Math.cos(c)*(e+d*Math.cos(f)),Math.sin(c)*(e+d*Math.cos(f)),d*Math.sin(f)]},!0),"#ff86bb",{at:[0,t,0],rough:.2});let s=vn(9),r=["#fff07a","#7fdcff","#ffffff","#a4f07c","#c9a2ff"];for(let o=0;o<44;o++){let l=s()*mt,c=Math.PI/2+(s()-.5)*2.2,h=Math.cos(l)*(e+.27*Math.cos(c)),f=Math.sin(l)*(e+.27*Math.cos(c));f<.02&&Math.abs(h)<.47&&f>-.42||i.add(se(d=>[(d-.5)*.075,0,0],1,.018,6),r[o%5],{at:[h,t+f,.272*Math.sin(c)],rot:[Math.cos(c)*-Math.sin(l),Math.cos(c)*Math.cos(l),s()*3],rough:.3})}return Si({key:"donut",band:"#ff72b8",color:"#ff5fb0",kind:2,body:i,face:bn(i,(o,l)=>{let c=Math.hypot(o,l-t)-e;return Math.sqrt(Math.max(.004,.273**2-c*c))},{y:.64,dx:.235,s:1.12,my:.2,cx:.4,cy:.1}),sh:[.56,.66,.02],ac:"#dc9a4e",fx:.2,fc:"#b86a30",h:1.35})};ni.ice=()=>{let i=new Et,t=a=>Ft(.23,.47,(a-.14)/.72);i.add(ve([[0,.1],[.19,.1],[.23,.14],[.47,.86]],28,3),(a,o)=>ee("#d98d3c","#f5bb6b",Ct(o*1.2)),{rough:.8});for(let a=0;a<9;a++)for(let o of[-1,1])i.add(se(l=>{let c=.15+l*.7,h=a/9*mt+o*l*1.3,f=t(c)+.004;return[Math.sin(h)*f,c,Math.cos(h)*f]},10,.014,4),"#c77a2e",{rough:.8});i.add(ve([[.4,.84],[.5,.86],[.53,.9],[.53,.97],[.5,1],[.4,1],[0,1]],28,2),"#f0b05c",{rough:.8});let e=new Et,n=(a,o)=>ee("#8fe0c4","#f2fff2",Ct(o*1.25));e.add(ve([[0,0],[.4,0],[.42,.1],[.3,.34],[.12,.56],[0,.62]],24,2),"#a9ecd3",{rough:.5}),e.add(ev(.1,.68,.32,.185,3.2,72),n,{rough:.4});let s=vn(4),r=["#6b3218","#ff6f91","#8a4424","#ffd23c"];for(let a=0;a<22;a++){let o=s()*.5,l=s()*mt,c=.5*(1-o*1.1)**.9;e.add(se(h=>[(h-.5)*.06,0,0],1,.016,6),r[a%4],{at:[Math.sin(l)*c,.12+o,Math.cos(l)*c],rot:[0,l,s()*3],rough:.3})}return Si({key:"ice",band:"#63dfb6",color:"#6fe0bd",kind:3,body:i,face:bn(i,(a,o)=>Math.sqrt(Math.max(.01,(t(o)+.02)**2-a*a)),{y:.64,dx:.15,s:1.02,cx:.27}),top:e,topAt:[0,1,0],sh:[.38,.62,.05],ac:"#eeb060",fx:.16,fc:"#c77a2e",h:1.85,r:.7})};ni.bear=()=>{let i=new Et,t="#f03a55",e="#ff8f9c",n={rough:.1,glow:.1};i.add(rt(.37,.36,.32,28,18),(r,a)=>ee("#d11f42",t,Ct(a*2+.8)),{at:[0,.44,0],...n}),i.add(rt(.24,.23,.08,20,12),e,{at:[0,.42,.27],...n}),i.add(rt(.47,.41,.39,32,20),t,{at:[0,.99,0],...n});for(let r of[-1,1])i.add(rt(.15,.15,.1,18,12),t,{at:[r*.33,1.32,-.02],...n}),i.add(rt(.09,.09,.05,14,10),e,{at:[r*.33,1.32,.06],...n});return i.add(rt(.17,.125,.1,20,12),"#ffc9cd",{at:[0,.88,.35],rough:.3}),i.add(rt(.055,.04,.035,14,10),Pa,{at:[0,.945,.445],rough:.15}),Si({key:"bear",band:"#ff3f5e",color:"#f0324f",kind:5,body:i,face:bn(i,(r,a)=>{let o=Math.sqrt(Math.max(.01,1-(r/.47)**2-((a-.99)/.41)**2))*.39,l=1-(r/.17)**2-((a-.88)/.125)**2;return Math.max(o,l>0?.35+Math.sqrt(l)*.1:0)},{y:1.06,dx:.19,s:1.12,my:.175,cx:.32,cy:.11}),sh:[.32,.58,.04],ac:t,ar:.1,al:.18,fx:.2,fc:"#dd2a48",fr:1.12,h:1.45})};ni.candy=()=>{let i=new Et,t="#a67cf0";i.add(rt(.47,.47,.44,64,36),(e,n,s)=>{let r=Math.hypot(e,n)/.47,a=Math.atan2(n,e)+r*2.6,o=Math.sin(a*5);return s>0&&r<.72?t:ee(t,"#fff4ff",Ct(o*5+.5)*Ct((r-.7)*12+(s<0?1:0)))},{at:[0,.62,0],rough:.14});for(let e of[-1,1]){let n=ln(40,8,(r,a)=>{let o=(r-.5)*2,l=.1+a*.4;return[e*(.4+a*.36-Math.abs(o)*a*.05),o*(.09+a*.33),Math.sin(r*mt*4)*.075*a+0*l]}),s=(r,a,o)=>ee(t,"#fff0ff",Ct(o*9+.5));i.add(n,s,{at:[0,.62,0],rough:.3}),i.add(gr(n),s,{at:[0,.62,0],rough:.3}),i.add(ss(.1,.035,16,8),"#ffd84d",{at:[e*.455,.62,0],rot:[0,Math.PI/2,0],rough:.25})}return Si({key:"candy",band:"#9a6cf2",color:"#9a6cf2",kind:4,body:i,face:bn(i,(e,n)=>Math.sqrt(Math.max(.01,1-(e/.47)**2-((n-.62)/.47)**2))*.44,{y:.66,dx:.17,s:1.12,cx:.3}),sh:[.36,.42,.16],ac:"#c3a4f7",ar:.08,al:.2,fx:.19,fc:"#7c50cf",h:1.2,r:.7})};ni.cotton=()=>{let i=new Et;i.add(se(s=>[0,s*.85,0],24,.062,12),(s,r)=>Math.sin(r*26+Math.atan2(s,.06)*1.2)>0?"#ff7fb0":"#fff6ea",{rough:.35}),i.add(rt(.11,.06,.11,16,10),"#ff7fb0",{at:[0,.05,0],rough:.35});let t=[[0,1.02,0,.4],[-.33,.9,0,.27],[.33,.9,0,.27],[0,.78,-.05,.3],[-.36,1.16,-.02,.25],[.36,1.16,-.02,.25],[-.18,1.36,-.03,.27],[.2,1.36,-.03,.26],[0,1.52,-.03,.2],[0,1.05,-.28,.34],[-.2,.78,.1,.2],[.2,.78,.1,.2]];for(let[s,r,a,o]of t)i.add(rt(o,o*.95,o,22,14),(l,c)=>ee(ee("#8ecbff","#d9a8ff",Ct((l+s)*1.1+.5)),"#ffb1da",Ct((c+r-.85)*1.5)),{at:[s,r,a],rough:.95,glow:.08});let e=[[-.4,1,1.1],[.36,1.3,1],[-.1,1.5,.8],[.4,.88,.8]];for(let[s,r,a]of e)i.add(se(o=>{let l=o*5;return[s+Math.cos(l)*.1*a*(1-o*.6),r+Math.sin(l)*.1*a*(1-o*.6),.26-Math.abs(s)*.25]},14,.02,6),"#ffffff",{rough:.9});let n=Si({key:"cotton",band:"#5fc0ff",color:"#66c4ff",kind:2,body:i,face:bn(i,(s,r)=>Math.sqrt(Math.max(.01,.4**2-s*s-(r-1.02)**2)),{y:1.06,dx:.16,s:1.12,cx:.28}),sh:[.42,.78,.12],ac:"#ffc6e4",ar:.075,al:.16,h:1.72});return n.pogo=!0,n};ni.cookie=()=>{let i=new Et,t="#c9803a",e={rough:.85},n=(o,l,c)=>ee("#dd9a50","#b06a28",Ct(-c*3+.3)),s={rough:.4};i.add(rt(.46,.43,.24,32,20),n,{at:[0,.98,0],...e}),i.add(rt(.34,.4,.22,28,18),n,{at:[0,.45,0],...e});let r=(o,l)=>Math.sqrt(Math.max(.002,1-(o/.46)**2-((l-.98)/.43)**2))*.24,a=(o,l)=>Math.sqrt(Math.max(.002,1-(o/.34)**2-((l-.45)/.4)**2))*.22;return i.add(se(o=>{let l=(o-.5)*.66,c=1.24-l*l*.55+Math.sin(o*mt*5)*.03;return[l,c,r(l,c)+.012]},50,.02,6),"#fffaf0",s),i.add(se(o=>{let l=(o-.5)*.5,c=.22+Math.sin(o*mt*4)*.025;return[l,c,a(l,c)+.012]},36,.018,6),"#fffaf0",s),i.add(rt(.05,.05,.03,14,8),"#5ccf7a",{at:[0,.42,.22],rough:.2}),i.add(rt(.05,.05,.03,14,8),"#ffd23c",{at:[0,.3,.2],rough:.2}),Jh(i,0,.6,.22,.2,"#ff4f7f","#ff9ab8"),Si({key:"cookie",band:"#ff8636",color:"#f08a2c",kind:6,body:i,face:bn(i,r,{y:1.02,dx:.17,s:1.12,cx:.3}),sh:[.29,.66,.02],ac:t,ar:.1,al:.2,ax:o=>o.add(ss(.1,.02,18,6),"#fffaf0",{at:[0,-.17,0],rot:[Math.PI/2,0,0],rough:.4}),fx:.17,fc:"#b06a28",fr:1.05,h:1.45})};ni.hotcake=()=>{let i=new Et;[[.13,0,0],[.4,.03,.01],[.67,-.02,-.01]].forEach(([e,n,s])=>i.add(ve([[0,0],[.48,0],[.56,.05],[.575,.12],[.56,.2],[.48,.25],[0,.255]],40,3),(r,a,o,l,c)=>ee("#ffdf9c","#cf7c30",Ct((Math.abs(c)-.45)*2.4)),{at:[n,e-.02,s],rough:.75})),i.add(Kh([[0,.945],[.2,.945],[.42,.94],[.52,.91],[.59,.84],[.605,.74],[.575,.71]],64,5,.2,8,0),"#b4560f",{rough:.08});let t=new Et;return t.add(ke(.32,.15,.32,.045),"#ffe97a",{at:[0,.08,0],rot:[0,.5,0],rough:.25,glow:.06}),t.add(rt(.24,.03,.22,20,8),"#ffeb9c",{at:[0,.01,0],rough:.15}),Si({key:"hotcake",band:"#ffb42e",color:"#ffb03a",kind:1,body:i,face:bn(i,(e,n)=>Math.sqrt(.595**2-e*e),{y:.5,dx:.19,s:1.12,cx:.34}),top:t,topAt:[0,.94,0],sh:[.54,.46,.1],ac:"#f0b45f",fx:.24,fc:"#c56f28",h:1.2})};ni.choco=()=>{let i=new Et,t="#6b3218",e="#8a4424";i.add(ke(.88,1.16,.32,.05),t,{at:[0,.69,0],rough:.25});for(let s=0;s<3;s++)for(let r of[-1,1])i.add(ke(.24,.28,.07,.03),e,{at:[(s-1)*.275,1.07,r*.165],rough:.2});i.add(ke(.95,.74,.4,.05),(s,r)=>r>.24?"#ffd84d":r>.18?"#fff6e6":"#ff6fa3",{at:[0,.47,0],rough:.35}),i.add(ke(.955,.5,.405,.05),"#ff6fa3",{at:[0,.35,0],rough:.35});for(let s=0;s<9;s++)for(let r of[-1,1])i.add(ve([[0,.12],[.055,0],[0,-.02]],4),"#ffe9a3",{at:[(s-4)*.104,.83,r*.17],rot:[0,Math.PI/4,0],scale:[1,1,.5],rough:.25});let n=new Et;return n.add(ke(.24,.2,.24,.04),e,{at:[0,.1,0],rough:.2}),n.add(Sn(.15,.3),"#ff6fa3",{at:[0,.1,.12],rough:.3}),Si({key:"choco",band:"#d94fb4",color:"#9b5633",kind:0,body:i,face:bn(i,()=>.2,{y:.46,dx:.17,s:1.12,cx:.31}),top:n,topAt:[0,1.26,0],sh:[.46,.5,.05],ac:"#ff9cc0",fx:.2,fc:"#6b3218",h:1.5})};var $h=["cake","pudding","bear","ice","donut","cotton","candy","cookie","hotcake","choco"],Qd=i=>ni[i]();function Yd(){let i=new we,t=new we;i.add(t);let e="#ffdcc4",n="#8a3f2c",s="#b45f3f",r="#ffc62e",a="#fff6ee",o=tc();o.color.set("#ff7fb3");let l=new Et;l.add(ve([[.17,1.04],[.2,.98],[.34,.84],[.5,.6],[.64,.36],[.7,.22],[.67,.19],[.5,.2]],96,3,(P,N,L,O)=>[L*(1+.045*Math.sin(P*20)*Ct(N*1.4)),O]),(P,N,L)=>ee("#ffc9dc","#ffffff",Ct(N*1.1)),{rough:.5,ao:[.15,.5,.82]}),l.add(ve([[.13,.98],[.19,1.02],[.2,1.12],[.21,1.2],[.13,1.25],[0,1.26]],28,3),"#ffffff",{rough:.5});let c=new Et;c.add(Kh([[.1,1.03],[.24,.98],[.36,.85],[.47,.7],[.54,.6],[.57,.55],[.53,.52]],72,8,.13,3,.35),a,{rough:.4});let h=vn(21),f=["#ffd23c","#7fdcff","#a4e07c","#c9a2ff","#ff6f91"];for(let P=0;P<30;P++){let N=h(),L=Ft(.9,.6,N),O=Ft(.33,.555,N),z=P*2.399;c.add(rt(.026,.026,.02,8,6),f[P%5],{at:[Math.sin(z)*O,L,Math.cos(z)*O],rough:.2})}c.add(ss(.185,.035,28,8),r,{at:[0,1.02,0],rot:[Math.PI/2,0,0],rough:.25}),Jh(c,0,1.04,.22,.17,"#fff3f7",r),c.add(xr(.07,.1,12),e,{at:[0,1.32,0],rough:.6});for(let P of[-1,1])l.add(rt(.125,.115,.12,18,12),"#ffffff",{at:[P*.225,1.14,0],rough:.5});let d=c.mesh(),u=l.mesh(o);t.add(d,u);let m=new we;m.position.set(0,1.3,0),t.add(m);let _=new Et,g=.38;_.add(rt(.44,.415,.405,36,24),(P,N)=>ee("#ffcfae",e,Ct(N*3+1)),{at:[0,g,0],rough:.6,glow:.13});let x=(P,N,L)=>ee(n,s,Ct(1-Math.abs(N-.2)*7)*Ct(L*2+.9));_.add(rt(.495,.485,.465,40,26),x,{at:[0,g+.055,-.115],rough:.32});let M=(P,N,L,O,z,Q=.03)=>{let G=(Y,W)=>Math.sqrt(Math.max(.01,1-(Y/.47)**2-((W-g)/.46)**2))*.43;_.add(se(Y=>{let W=Ft(P,L,Y**.85),tt=Ft(N,O,Y)+Math.sin(Y*Math.PI)*.045;return[W,tt,G(W,tt)+Q*(1-Y*.7)-.02]},14,Y=>z*(Y<.55?.62+.38*Math.sin(Y/.55*Math.PI/2):Math.cos((Y-.55)/.45*1.32)**.75),12),(Y,W)=>ee(n,s,Ct(1-Math.abs(W-g-.27)*9)),{rough:.3})};M(.1,.8,-.37,.42,.1,0),M(.12,.8,.39,.43,.1,0),M(.08,.8,-.24,.53,.12),M(.13,.8,.27,.54,.115),M(.09,.8,-.09,.575,.12,.045),M(.12,.8,.1,.59,.105,.035);for(let P of[-1,1])_.add(rt(.07,.08,.05,14,10),e,{at:[P*.435,g-.03,.02],rough:.6}),_.add(rt(.036,.036,.036,12,8),"#ff5f8f",{at:[P*.455,g-.125,.05],rough:.15});_.add(rt(.02,.016,.014,10,8),"#ffc4a4",{at:[0,g-.04,.405],rough:.6});let E=bn(_,(P,N)=>Math.sqrt(Math.max(.01,1-(P/.44)**2-((N-g)/.415)**2))*.405,{y:g+0,dx:.165,s:1.12,big:1.12,my:.145,cx:.275,cy:.1,lashes:!0});for(let P of[-1,1])_.add(se(N=>{let L=P*Ft(.1,.22,N),O=g+.155+Math.sin(N*Math.PI)*.018;return[L,O,Math.sqrt(Math.max(.01,1-(L/.44)**2-((O-g)/.415)**2))*.405+.006]},6,.009,5),"#7a3a28");_.add(ve([[.2,0],[.215,0],[.225,.09],[.21,.09],[.2,0]],32),r,{at:[0,g+.47,-.04],rough:.22,glow:.08});for(let P=0;P<7;P++){let N=P/7*mt,L=Math.sin(N)*.215,O=Math.cos(N)*.215-.04;_.add(ve([[0,.17],[.03,.1],[.062,0],[0,0]],10),r,{at:[L,g+.54,O],scale:[1,1,.5],rot:[0,N,0],rough:.22,glow:.08}),_.add(rt(.028,.028,.028,10,8),P%2?"#7fdcff":"#ff5f8f",{at:[L*1.02,g+.725,O*1],rough:.12})}_.add(rt(.045,.05,.03,14,10),"#ff3d74",{at:[0,g+.53,.185],rough:.1,glow:.1});let T=_.mesh();m.add(T,E.eyes,E.happy,E.smile,E.open);let A=[-1,1].map(P=>{let N=new Et;N.add(nv(.13,.78,.12,3.6),(O,z)=>ee(n,s,Ct(.5+.5*Math.sin(z*24))*.7),{rough:.3}),N.add(rt(.13,.12,.13,16,10),n,{at:[0,-.02,0],rough:.32}),Jh(N,P*.06,.08,.2,.22,"#ff6fa3",r);let L=N.mesh();return L.position.set(P*.5,g+.12,-.1),L.rotation.z=P*.22,L.userData.g=P,m.add(L),L}),w=ec(e,e,.062,.28),p=ec(e,e,.062,.28);w.position.set(-.27,1.12,.02),p.position.set(.27,1.12,.02),t.add(w,p);let v=new Et;v.add(se(P=>[0,P*.98-.14,0],20,.03,8),(P,N)=>Math.sin(N*34)>0?"#ff8fb8":"#fffaf2",{rough:.3}),v.add(Bi(.31,.28),r,{at:[0,1.06,0],rough:.2,glow:.45});for(let P of[-1,1])v.add(se(N=>[P*(N*.2+Math.sin(N*7)*.03),.82-N*.34,.02],8,.02,5),"#ff6fa3");let I=v.mesh();I.position.set(0,-.34,.04),p.add(I);let R=[-1,1].map(P=>{let N=new Et().add(rt(.095,.075,.15,16,10),"#ff5f8f",{at:[0,-.02,.04],rough:.2}).add(xr(.05,.16,10),"#fff3ea",{at:[0,.2,0]}).mesh(Ce,!0,!1);return N.position.set(P*.15,.1,0),N.userData.x=P*.15,i.add(N),N});return{root:i,sq:t,body:d,dress:u,dressMat:o,head:m,tails:A,aL:w,aR:p,wand:I,feet:R,...E,h:2.25,r:.85,key:"princess"}}var nv=(i,t,e,n)=>se(s=>{let r=s*n*mt,a=i*(1-s*.75);return[Math.sin(r)*a*.62,-.06-t*s,Math.cos(r)*a*.62]},64,s=>e*(1-s*.7)*Math.min(1,.75+s*4),10);function Zd(){let i=new we,t=new we;i.add(t);let e="#fff1f4",n=["#ff9ccb","#c3a0ff","#8fd6ff","#ffe08a"],s=new Et;s.add(rt(.34,.33,.52,30,20),(_,g)=>ee("#ffc9dc",e,Ct(g*2.4+.75)),{at:[0,.74,0],rough:.5}),s.add(se(_=>[0,.85+_*.42,.32+_*.2],8,_=>.21-_*.04,16),e,{rough:.5}),s.add(ss(.205,.038,30,10),"#ff5f8f",{at:[0,1.06,.42],rot:[-1.12,0,0],rough:.3}),s.add(rt(.065,.065,.065,14,10),"#ffc62e",{at:[0,.93,.63],rough:.18});for(let _ of[-1,1])s.add(Sn(.16,.2),"#ff8fb8",{at:[_*.3,.78,-.24],rot:[0,_*1.35,0],rough:.3});let r=s.mesh();t.add(r);let a=new we;a.position.set(0,1.3,.54),t.add(a);let o=new Et;o.add(rt(.31,.3,.31,30,20),e,{at:[0,.08,0],rough:.5}),o.add(rt(.2,.165,.19,24,16),"#ffc3d6",{at:[0,-.04,.24],rough:.5});for(let _ of[-1,1])o.add(rt(.02,.026,.014,8,6),"#d9698f",{at:[_*.07,0,.42]}),o.add(rt(.075,.14,.05,14,10),e,{at:[_*.18,.39,-.05],rot:[0,0,-_*.3],rough:.5}),o.add(rt(.045,.09,.03,12,8),"#ff9cc4",{at:[_*.18,.39,-.015],rot:[0,0,-_*.3],rough:.5});o.add(ve([[0,.42],[.035,.3],[.075,.02],[0,0]],24,6,(_,g,x,M)=>[x*(1+.16*Math.sin(_+M*42)),M]),(_,g)=>ee("#ff9ccb","#ffd84d",Ct(g*2.6)),{at:[0,.34,.12],rot:[.35,0,0],rough:.2,glow:.15}),[[0,.42,-.05,.13],[-.06,.34,.16,.1],[.09,.36,.12,.1],[0,.36,-.2,.15],[.03,.2,-.31,.16],[-.02,.02,-.34,.16],[.02,-.17,-.33,.15],[0,-.34,-.32,.13]].forEach(([_,g,x,M],E)=>o.add(rt(M,M,M,16,12),n[E%4],{at:[_,g,x],rough:.9,glow:.06}));let l=(_,g)=>Math.sqrt(Math.max(.01,1-(_/.31)**2-((g-.08)/.3)**2))*.31,c=bn(o,l,{y:.13,dx:.175,s:.95,big:1.15,my:.5,cx:.24,cy:.13,lashes:!0}),h=o.mesh();a.add(h,c.eyes,c.happy),c.smile.visible=!1;let f=new Et().add(se(_=>[(_-.5)*.11,-.115-(1-(2*_-1)**2)*.025,.405-Math.abs(_-.5)*.06],8,.011,6),"#b34a6c").mesh(Ce,!1,!1);a.add(f);let d=new Et;[[0,0,0,.11],[0,-.02,-.13,.13],[0,-.13,-.22,.14],[0,-.28,-.24,.13],[0,-.42,-.2,.1]].forEach(([_,g,x,M],E)=>d.add(rt(M,M,M,16,12),n[E%4],{at:[_,g,x],rough:.9,glow:.06}));let u=d.mesh();u.position.set(0,.95,-.46),t.add(u);let m=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([_,g])=>{let x=new Et().add(xr(.095,.36,12),e,{rough:.5}).add(ve([[0,-.5],[.115,-.5],[.12,-.44],[.1,-.35],[0,-.35]],16,2),"#ff8fb8",{rough:.3}).mesh();return x.position.set(_*.19,.5,g*.29),t.add(x),x});return{root:i,sq:t,body:r,head:a,tail:u,legs:m,eyes:c.eyes,happy:c.happy,smile:f,open:c.open,aL:null,aR:null,feet:[],h:1.9,r:.8,key:"pony"}}var Jd={パ:[100,"M75.2 -48.1Q77.4 -48.8 79.5 -47.7Q81.6 -46.6 82.4 -44.3Q88.3 -26.1 93.4 -4.6Q93.9 -2.4 92.7 -0.5Q91.4 1.5 89.1 2L82.9 3.3Q80.6 3.8 78.6 2.5Q76.6 1.2 76.1 -1.1Q71.7 -20.4 66.1 -39.5Q65.4 -41.7 66.5 -43.8Q67.6 -45.8 69.9 -46.5ZM8.7 -0.6Q6.6 -1.6 5.9 -3.8Q5.1 -5.9 6.2 -7.9Q19.9 -34.5 22.9 -65.9Q23.1 -68.2 24.9 -69.8Q26.7 -71.3 29 -71.2L34.7 -70.9Q37 -70.7 38.5 -69Q40.1 -67.3 40 -65Q37.3 -30.2 22 -0.7Q20.9 1.4 18.6 2.2Q16.3 2.9 14.1 1.9ZM78.3 -72.6Q76.4 -74.5 73.7 -74.5Q71 -74.5 69.1 -72.6Q67.2 -70.7 67.2 -68Q67.2 -65.3 69.1 -63.4Q71 -61.5 73.7 -61.5Q76.4 -61.5 78.3 -63.4Q80.2 -65.3 80.2 -68Q80.2 -70.7 78.3 -72.6ZM84.3 -57.4Q79.9 -53 73.7 -53Q67.5 -53 63.1 -57.4Q58.7 -61.8 58.7 -68Q58.7 -74.2 63.1 -78.6Q67.5 -83 73.7 -83Q79.9 -83 84.3 -78.6Q88.7 -74.2 88.7 -68Q88.7 -61.8 84.3 -57.4Z"],し:[100,"M48.2 5.8Q36.3 5.8 29.8 2.3Q23.2 -1.2 20.2 -9.7Q17.2 -18.1 17.2 -33.5Q17.2 -53.8 18.2 -72.2Q18.4 -74.6 20.1 -76.2Q21.8 -77.8 24.2 -77.7L29.5 -77.6Q31.8 -77.5 33.4 -75.8Q34.9 -74.1 34.8 -71.8Q33.7 -52.2 33.7 -33.5Q33.7 -19 36.9 -14.2Q40 -9.5 48.2 -9.5Q56.1 -9.5 62.6 -14.8Q69.1 -20.1 74.6 -31.9Q75.6 -34.1 77.8 -35Q79.9 -35.9 82.1 -35.1L86 -33.6Q88.3 -32.8 89.2 -30.7Q90.2 -28.5 89.2 -26.3Q75.4 5.8 48.2 5.8Z"],ー:[100,"M14 -27.9Q11.7 -27.9 10 -29.6Q8.3 -31.3 8.3 -33.6V-38.4Q8.3 -40.7 10 -42.4Q11.7 -44.1 14 -44.1H86Q88.3 -44.1 90 -42.4Q91.7 -40.7 91.7 -38.4V-33.6Q91.7 -31.3 90 -29.6Q88.3 -27.9 86 -27.9Z"],お:[100,"M33.2 -28.9Q22 -25.1 22 -17.7Q22 -14.6 24.6 -12Q27.1 -9.4 30 -9.4Q32.4 -9.4 33.2 -10.3Q34 -11.2 34 -14.2V-28.3Q34 -29.1 33.2 -28.9ZM31.7 4.5Q21.2 4.5 14 -1.9Q6.7 -8.2 6.7 -17.7Q6.7 -26.4 13.6 -33.4Q20.5 -40.4 33.2 -43.7Q34 -43.9 34 -44.8V-55.5Q34 -56.3 33.1 -56.3H17Q14.7 -56.3 13 -58Q11.3 -59.7 11.3 -62V-63.5Q11.3 -65.8 13 -67.5Q14.7 -69.2 17 -69.2H33.1Q34 -69.2 34 -70V-75.2Q34 -77.5 35.7 -79.2Q37.4 -80.8 39.7 -80.8H43.7Q46 -80.8 47.7 -79.2Q49.3 -77.5 49.3 -75.2V-70Q49.3 -69.2 50.2 -69.2H64.2Q66.5 -69.2 68.2 -67.5Q69.8 -65.8 69.8 -63.5V-62Q69.8 -59.7 68.2 -58Q66.5 -56.3 64.2 -56.3H50.2Q49.3 -56.3 49.3 -55.5V-46.9Q49.3 -46.1 50.2 -46.1Q50.8 -46.1 52 -46.2Q53.2 -46.2 53.8 -46.2Q68.5 -46.2 77.7 -39.1Q86.8 -32 86.8 -21.8Q86.8 -0.2 63.5 4.8Q61.2 5.3 59.2 4Q57.3 2.6 56.7 0.2L56 -2.5Q55.5 -4.7 56.7 -6.6Q57.9 -8.5 60.1 -9.1Q71.1 -11.9 71.1 -21Q71.1 -25.4 66.3 -28.6Q61.5 -31.7 53.8 -31.7Q53.1 -31.7 51.9 -31.7Q50.7 -31.6 50.1 -31.6Q49.3 -31.6 49.3 -30.7V-13.2Q49.3 -3 45.5 0.8Q41.7 4.5 31.7 4.5ZM86.2 -68.4Q92.6 -58.8 95.2 -54.5Q96.4 -52.5 95.8 -50.2Q95.2 -47.9 93.2 -46.8L91.9 -46.1Q89.8 -45 87.6 -45.6Q85.3 -46.2 84.1 -48.2Q80.2 -54.5 75.6 -61.5Q74.3 -63.4 74.8 -65.7Q75.2 -68 77.1 -69.3L78.3 -70Q80.2 -71.3 82.6 -70.8Q84.9 -70.3 86.2 -68.4Z"],の:[100,"M42.7 -59.3Q32.5 -56.6 26.8 -49Q21 -41.5 21 -30.8Q21 -24.1 23.6 -18.7Q26.3 -13.2 28.5 -13.2Q29.6 -13.2 30.9 -14.6Q32.2 -15.9 33.8 -19.2Q35.4 -22.6 37 -27.7Q38.6 -32.7 40.3 -40.7Q42 -48.7 43.4 -58.7Q43.5 -59 43.2 -59.2Q43 -59.4 42.7 -59.3ZM28.5 2.2Q20 2.2 12.8 -7.4Q5.7 -17 5.7 -30.8Q5.7 -50.5 19 -62.9Q32.3 -75.2 54 -75.2Q71.5 -75.2 82.9 -64.2Q94.3 -53.1 94.3 -36Q94.3 -20 86.9 -9.7Q79.5 0.6 66.7 3.5Q64.3 4 62.2 2.6Q60.2 1.2 59.7 -1.2L58.9 -4.6Q58.4 -6.8 59.7 -8.8Q61 -10.7 63.2 -11.4Q79 -16.5 79 -36Q79 -45.1 73.9 -51.5Q68.8 -58 60.4 -60Q59.7 -60.1 59.5 -59.2Q56.9 -40.8 53.7 -28.5Q50.4 -16.1 46.4 -9.6Q42.4 -3 38.2 -0.4Q34 2.2 28.5 2.2Z"],ド:[100,"M57.4 -72.4Q59.5 -73.5 61.8 -72.8Q64.1 -72.1 65.2 -70Q67.1 -66.7 69.2 -62.4Q70.3 -60.3 69.5 -58.1Q68.8 -55.9 66.7 -54.9L65.7 -54.4Q63.6 -53.3 61.4 -54.1Q59.1 -54.8 58 -56.9Q57.4 -58.2 56 -60.7Q54.6 -63.2 54 -64.4Q52.9 -66.4 53.6 -68.7Q54.2 -70.9 56.3 -71.9ZM82.7 -74Q85.5 -68.8 86.9 -66.1Q88 -64 87.2 -61.8Q86.5 -59.6 84.4 -58.6L83.1 -57.9Q81 -56.9 78.8 -57.7Q76.5 -58.4 75.4 -60.5L71.2 -68.3Q70.1 -70.3 70.8 -72.5Q71.5 -74.7 73.6 -75.8L74.9 -76.4Q77 -77.5 79.3 -76.8Q81.6 -76.1 82.7 -74ZM25 6.7Q22.7 6.7 21 5Q19.3 3.3 19.3 1V-71Q19.3 -73.3 21 -75Q22.7 -76.7 25 -76.7H30.7Q33 -76.7 34.7 -75Q36.3 -73.3 36.3 -71V-50Q36.3 -49.1 37.2 -48.9Q60.7 -43.1 84.7 -34.7Q86.9 -34 88 -31.9Q89.1 -29.7 88.3 -27.4L86.7 -22.9Q85.9 -20.7 83.9 -19.7Q81.9 -18.7 79.7 -19.4Q59.2 -26.7 37.1 -32.4Q36.3 -32.6 36.3 -31.7V1Q36.3 3.3 34.7 5Q33 6.7 30.7 6.7Z"],く:[100,"M31.9 -17.6Q19.6 -26.2 16.8 -29.3Q14 -32.4 14 -38Q14 -43.9 17 -47.1Q19.9 -50.3 32 -58Q47.9 -68.1 61.7 -78.1Q63.7 -79.5 66.1 -79.2Q68.4 -78.9 69.8 -77L72.6 -73.4Q74 -71.5 73.6 -69.2Q73.2 -67 71.3 -65.6Q56 -54.7 42.1 -46Q36.2 -42.3 34.5 -40.9Q32.7 -39.4 32.7 -38Q32.7 -36.7 34.2 -35.3Q35.7 -33.9 41.4 -30.1Q58.5 -18.4 74.6 -5.8Q76.4 -4.4 76.6 -2.1Q76.7 0.2 75.2 1.9L72.3 5.2Q70.7 7 68.3 7.2Q66 7.5 64.1 6Q49.7 -5.1 31.9 -17.6Z"],か:[100,"M12.1 -49.3Q9.8 -49.3 8.2 -51Q6.5 -52.7 6.5 -55V-57.3Q6.5 -59.6 8.2 -61.3Q9.8 -63 12.1 -63H22.7Q23.5 -63 23.7 -63.9Q24 -65.2 26.1 -76.9Q26.5 -79.3 28.4 -80.8Q30.3 -82.3 32.7 -82.1L35.6 -81.9Q37.9 -81.7 39.4 -79.9Q40.9 -78.1 40.5 -75.9Q39.9 -71.8 38.5 -63.8Q38.3 -63 39.2 -63H44Q51 -63 54.2 -63Q57.3 -62.9 60.8 -61.6Q64.2 -60.2 65.1 -59.1Q66 -57.9 67.1 -53.4Q68.1 -48.9 68.1 -45Q68.1 -41 68.1 -31.8Q68.1 5.3 50 5.3Q43.8 5.3 33.9 2.7Q31.6 2.1 30.5 0Q29.3 -2.1 29.9 -4.5L30.6 -7.3Q31.2 -9.5 33.2 -10.6Q35.2 -11.7 37.5 -11.1Q44.3 -9.3 46.6 -9.3Q47.4 -9.3 48.2 -10.1Q48.9 -10.8 49.6 -12.7Q50.3 -14.5 50.8 -17.2Q51.3 -20 51.7 -24.4Q52 -28.8 52 -34.3Q52 -45.5 51 -47.4Q50.1 -49.3 44.6 -49.3H36.4Q35.5 -49.3 35.3 -48.5Q29.4 -23 20.5 0.9Q19.7 3.1 17.6 4.2Q15.4 5.2 13.1 4.4L10.4 3.6Q8.2 2.9 7.2 0.8Q6.2 -1.4 7 -3.6Q15.2 -26.5 20.4 -48.6Q20.6 -49.3 19.7 -49.3ZM82.4 -21.4Q77 -41.5 70.1 -60.5Q69.4 -62.6 70.5 -64.6Q71.5 -66.6 73.7 -67.2L77.5 -68.3Q79.8 -68.9 82 -67.8Q84.1 -66.7 84.9 -64.4Q91.8 -44.9 97.2 -25Q97.8 -22.8 96.6 -20.8Q95.4 -18.7 93.1 -18.2L89.3 -17.3Q87 -16.8 85 -18Q83 -19.2 82.4 -21.4Z"],に:[100,"M82.4 -70.6Q84.7 -70.6 86.4 -68.9Q88.1 -67.2 88.1 -64.9V-62.2Q88.1 -59.9 86.4 -58.2Q84.7 -56.5 82.4 -56.5H50.5Q48.2 -56.5 46.5 -58.2Q44.8 -59.9 44.8 -62.2V-64.9Q44.8 -67.2 46.5 -68.9Q48.2 -70.6 50.5 -70.6ZM21.1 5.1Q18.7 5.4 16.7 4Q14.7 2.6 14.2 0.2Q10.5 -16.8 10.5 -36Q10.5 -55.2 14.2 -72.2Q14.7 -74.6 16.7 -76Q18.7 -77.4 21.1 -77.1L25.8 -76.6Q28 -76.4 29.3 -74.6Q30.6 -72.7 30.1 -70.4Q26.7 -54.4 26.7 -36Q26.7 -17.6 30.1 -1.6Q30.6 0.7 29.3 2.6Q28 4.4 25.8 4.6ZM66.8 1.9Q52.4 1.9 44.3 -3.7Q36.2 -9.3 36.2 -18.8Q36.2 -22.4 38.5 -27.2Q40.8 -32.1 44.8 -36.8Q46.3 -38.6 48.8 -38.7Q51.2 -38.8 53.1 -37.3L55.4 -35.6Q57.2 -34.2 57.4 -31.9Q57.5 -29.6 56.1 -27.8Q52 -22.6 52 -19.8Q52 -16.1 55.5 -14.4Q59 -12.6 66.8 -12.6Q74.4 -12.6 83.2 -14.1Q85.5 -14.5 87.4 -13.2Q89.3 -11.9 89.7 -9.6L90.1 -6.7Q90.5 -4.3 89.2 -2.3Q87.8 -0.3 85.5 0.1Q76.4 1.9 66.8 1.9Z"],レ:[100,"M21.9 4.5Q19.5 4.6 17.9 2.9Q16.2 1.2 16.2 -1.2V-70.7Q16.2 -73 17.9 -74.7Q19.5 -76.3 21.8 -76.3H27.9Q30.2 -76.3 31.9 -74.7Q33.6 -73 33.6 -70.7V-12.5Q33.6 -12.2 33.9 -11.9Q34.1 -11.6 34.4 -11.7Q50.4 -13.8 60.2 -21.6Q69.9 -29.4 76.3 -45Q77.2 -47.2 79.2 -48.1Q81.3 -48.9 83.5 -48.1L87.9 -46.4Q90.1 -45.5 91.1 -43.4Q92 -41.2 91.1 -39Q81.6 -16.1 65.4 -6.1Q49.2 4 21.9 4.5Z"]};var ii=["#ff4d6d","#ffcf2e","#4fc3f5","#7ed957","#a97bf5","#ff5fa2","#ff9b3d"],nc=["#ff9fbb","#ffe58a","#9be0ff","#b4ea9c","#cdb0ff","#ff86b4","#ffc07f"],jh=["#f23d63","#ffb81f","#2f9fe0","#54b948","#8450e0","#e83e8c","#f57c1f"],Gn="#fff7ec",rs="#ffc62e";function Kd(){let i=[],t;t=new Et,t.add(ve([[0,-.19],[.07,-.15],[.15,0],[.16,.07],[.1,.14],[0,.15]],14,2),(e,n)=>ee("#f0203f","#ff7a7a",Ct(n*3+.3)),{rough:.2});for(let e=0;e<5;e++)t.add(rt(.03,.012,.07,6,4),"#58bd5c",{at:[Math.sin(e*1.257)*.055,.15,Math.cos(e*1.257)*.055],rot:[.4,e*1.257,0]});for(let e=0;e<9;e++)t.add(rt(.01,.016,.008,5,4),"#ffe08a",{at:[Math.sin(e*2.4)*(.12+e%3*.018),-.05+e%3*.05,Math.cos(e*2.4)*(.12+e%3*.018)]});i.push(t),t=new Et,t.add(Bi(.21,.55,.58),ii[1],{rough:.25,glow:.1}),i.push(t),t=new Et,t.add(rt(.165,.165,.165,20,14),(e,n,s)=>{let r=Math.atan2(n,e)+Math.hypot(e,n)*9;return ee("#3fb8f0","#ffffff",Ct(Math.sin(r*3)*3))},{rough:.12}),i.push(t),t=new Et,t.add(ve([[0,-.15],[.16,-.15],[.175,-.1],[.12,.1],[.07,.16],[0,.17]],18,3),(e,n)=>ee("#58c03e","#c2f59a",Ct(n*3+.5)),{rough:.5,glow:.1}),i.push(t),t=new Et,t.add(rt(.14,.13,.13,18,12),ii[4],{rough:.14});for(let e of[-1,1]){let n=ln(16,2,(s,r)=>{let a=(s-.5)*2;return[e*(.11+r*.15),a*(.03+r*.12),Math.sin(s*mt*2.5)*.03*r]});t.add(n,"#e4d2ff",{rough:.3}).add(gr(n),"#d2b8ff",{rough:.3})}return i.push(t),t=new Et,t.add(Sn(.33,.3),ii[5],{rough:.15,glow:.06}),i.push(t),t=new Et,t.add(rt(.165,.16,.165,18,12),(e,n,s)=>ee("#ff8a1f","#ffc45a",Ct(n*3+.5)),{rough:.3}),t.add(rt(.05,.012,.1,8,4),"#58bd5c",{at:[.03,.165,.04],rot:[.2,.7,0]}),i.push(t),i.map(e=>e.build())}var $d=[0,1].map(i=>()=>{let t=new Et,e="#ffffff",n={rough:.2,glow:.25},s=r=>{t.add(rt(.15,.11,.09,14,10),e,{at:[r,-.22,0],rot:[0,0,.35],...n}),t.add(se(a=>[r+.125,-.2+a*.5,0],1,.032,7),e,n)};return s(i?-.2:0),i?(s(.2),t.add(ke(.47,.1,.07,.03,2),e,{at:[.125,.3,0],...n})):t.add(se(r=>[.125+Math.sin(r*2.2)*.16,.3-r*.24,0],8,r=>.05*(1-r*.7),7),e,n),t.build()});function jd(i=1.1,t=1.95){let e=new Et;e.add(ke(i,.2,t,.085,3),"#ffffff",{rough:.75,ao:[-.12,.06,.78]});for(let n=0;n<9;n++){let s=-.36+n%3*.36,r=-.62+(n/3|0)*.62;e.add(rt(.04,.012,.04,8,4),"#e6c9ad",{at:[s,.1,r],rough:.9})}return e.build()}function tp(i=Ce){let t=new Et;return t.add(ln(1,40,(n,s)=>{let r=Ft(12,-120,s*s*.7+s*.3);return[(n-.5)*260,0,r]}),(n,s,r)=>ee(ee("#7cc97a","#93d488",$e(8,-8,r)),"#c3e6a4",$e(-8,-60,r)),{rough:.95}),t.mesh(i,!1,!0)}var ep=(i,t)=>{let e=new Et;e.add(se(n=>[Math.sin(n*2)*.03,n*.36,0],3,.022,5),"#4fae5e");for(let n of[-1,1])e.add(rt(.1,.02,.05,8,4),"#5cc06a",{at:[n*.1,.12,0],rot:[0,0,n*.5]});for(let n=0;n<6;n++){let s=n/6*mt;e.add(rt(.085,.1,.03,8,6),i,{at:[Math.sin(s)*.115,.44+Math.cos(s)*.115,.02],rot:[0,0,-s],rough:.5,glow:.05})}return e.add(rt(.07,.07,.045,10,6),t,{at:[0,.44,.05],rough:.5,glow:.1}),e.build()},np=()=>new Et().add(se(i=>[(i-.5)*.2,0,0],1,.045,7),"#ffffff",{rough:.4}).build(),iv=(i,t,e,n=1)=>{let s=ii[t];t===5?i.add(Sn(.34*n,.3),s,{at:e,rough:.18}):t===1?i.add(Bi(.22*n,.5,.58),s,{at:e,rough:.25}):i.add(rt(.17*n,.17*n,.17*n,16,10),s,{at:e,rough:.15})};function ic(i,t,e){let n=new Et,s=vn(e),r=vn(e+7);n.add(se(o=>[Math.sin(o*2)*.08,o*1.7,0],8,o=>.2-o*.06,14),(o,l)=>ee("#a8622f","#c98447",Ct(l*.6)),{rough:.6}),n.add(se(o=>{let l=.2-o*.055,c=o*15;return[Math.sin(o*2)*.08+Math.sin(c)*l,o*1.7,Math.cos(c)*l]},40,.035,6),"#fff2e2",{rough:.4});let a=[[0,2.5,0,.85],[-.72,2.2,.05,.62],[.72,2.2,.05,.62],[-.35,3,0,.62],[.4,2.95,0,.58],[0,2.05,.35,.55],[0,2.4,-.5,.7]];for(let[o,l,c,h]of a)n.add(rt(h,h*.94,h,22,14),(f,d)=>ee(t,i,Ct((d+l-1.7)*.75)),{at:[o,l,c],rough:.92,glow:.04});for(let o=0;o<9;o++){let l=a[o%6],c=(s()-.5)*2.2,h=(s()-.3)*1.4;iv(n,r()*7|0,[l[0]+Math.sin(c)*Math.cos(h)*l[3]*.98,l[1]+Math.sin(h)*l[3]*.93,l[2]+Math.cos(c)*Math.cos(h)*l[3]*.98],.95)}return n.mesh()}function Ia(i,t,e=2){let n=new Et,s=e+.75;n.add(se(a=>[0,a*e,0],1,.075,10),"#fffaf2",{rough:.4}),n.add(rt(.95,.95,.27,40,24),(a,o)=>ee(i,"#ffffff",Ct(o*.12)),{at:[0,s,0],rough:.12});for(let a of[1,-1])n.add(se(o=>{let l=.86*(1-o)**.8,c=o*3.1*mt*a;return[Math.cos(c)*l,Math.sin(c)*l,a*.27*Math.sqrt(Math.max(0,1-(l/.95)**2))]},90,o=>Ft(.075,.05,o),8),t,{at:[0,s,0],rough:.12});let r=e-.12;for(let a of[-1,1])n.add(rt(.2,.11,.07,14,8),i,{at:[a*.2,r,.08],rot:[0,0,a*.3],rough:.3});return n.add(rt(.07,.07,.07,10,8),rs,{at:[0,r,.12],rough:.2}),n.mesh()}function tu(i="#ff5f7f"){let t=new Et,e=n=>{if(n<.68)return[0,n/.68*2.2,0];let s=(n-.68)/.32*Math.PI*1.08;return[.42-Math.cos(s)*.42,2.2+Math.sin(s)*.42,0]};t.add(se(e,40,.14,14),"#fffaf4",{rough:.16});for(let n of[0,Math.PI])t.add(se(s=>{let r=e(s),a=s*34+n,o=s<.68?0:(s-.68)/.32*Math.PI*1.08,l=[Math.cos(o),-Math.sin(o)],c=Math.cos(a)*.118;return[r[0]-l[0]*c,r[1]-l[1]*c,Math.sin(a)*.118]},150,.052,6),i,{rough:.16});return t.mesh()}function sc(i){let t=new Et,e=vn(i);return[[-.62,0,.46],[.6,.1,.5],[0,.28,.62],[0,-.45,.5]].forEach(([n,s,r],a)=>{let o=nc[e()*7|0];t.add(ve([[0,0],[r*1.02,0],[r*1.08,r*.25],[r*.8,r*1.2],[r*.45,r*1.55],[0,r*1.62]],24,3),(l,c)=>ee(o,"#ffffff",Ct(c/r*.35)),{at:[n,0,s],rough:.6,glow:.08});for(let l=0;l<14;l++){let c=e()*r*1.2,h=e()*mt,f=r*(1.09-c/r*.3);t.add(rt(.03,.03,.03,5,4),"#ffffff",{at:[n+Math.sin(h)*f,c,s+Math.cos(h)*f],rough:.3})}}),t.mesh()}function eu(i,t,e){let n=new Et;n.add(ve([[0,5.2],[1.5,5],[2.9,3.9],[3.7,2.2],[4.1,.6],[4.3,0]],48,4,(r,a,o,l)=>[o*(1+.025*Math.sin(r*9+l)),l]),(r,a)=>ee(t,i,Ct(a/5)),{rough:.8}),n.add(ve([[0,5.32],[1.55,5.12],[2.75,4.25],[3.2,3.5],[3.1,3.42]],72,4,(r,a,o,l)=>{let c=Ct((a-.4)/.6),h=(.5+.5*Math.sin(r*5))*.6+(.5+.5*Math.sin(r*8+1))*.5;return[o+c*h*.42,l-c*h*1.25]}),e,{rough:.12}),n.add(rt(.62,.6,.62,24,16),"#f0304c",{at:[0,5.75,0],rough:.12});let s=vn(3);for(let r=0;r<40;r++){let a=s()*mt,o=3.3+s()*1.7,l=Ft(3.32,1.75,(o-3.3)/1.75);n.add(se(c=>[(c-.5)*.32,0,0],1,.07,5),ii[r%7],{at:[Math.sin(a)*l,o,Math.cos(a)*l],rot:[0,a,s()*3],rough:.3})}return n.mesh(Ce,!1,!1)}function La(i,t,e,n,s,r=Ce){let a=new Et;if(a.add(rt(e,n,e*.6,48,24),(o,l)=>ee(t,i,Ct(l/n)),{rough:.95}),s){let o=vn(s);for(let l=0;l<34;l++){let c=o()*Math.PI,h=.15+o()*1.1,f=[Math.cos(c)*Math.cos(h),Math.sin(h),Math.sin(c)*Math.cos(h)];a.add(rt(.45,.3,.45,10,6),sv(o,["#ffffff","#ffd3e4","#ffe9a8","#d8ccff"]),{at:[f[0]*e,f[1]*n,f[2]*e*.6],rough:.8})}}return a.mesh(r,!1,!1)}var sv=(i,t)=>t[i()*t.length|0];function nu(i,t="#ffffff"){let e=new Et,n=vn(i);return[[-1.5,0,.75],[-.6,.35,1],[.5,.5,1.1],[1.5,.1,.85],[0,-.15,1],[2.2,-.15,.5],[-2.2,-.15,.5]].forEach(([s,r,a])=>e.add(rt(a,a*.85,a*.8,20,14),(o,l)=>ee("#efeaff",t,Ct((l+r)*.9+.7)),{at:[s,r,n()*.5],rough:1,glow:.3})),e.mesh(Ce,!1,!1)}function ip(i){let t=20.5-i*.84;return new Et().add(ln(8,90,(e,n)=>{let s=Math.PI*(1-n),r=e*mt;return[Math.cos(s)*(t+.43*Math.cos(r)),Math.sin(s)*(t+.43*Math.cos(r)),.43*Math.sin(r)]},!0),"#ffffff").build()}function sp(){let i=new we,t=new we;i.add(t);let e=new Et,n=3.2,s=m=>{let _=Math.cos(m),g=Math.sin(m);return[Math.sign(_)*Math.abs(_)**(2/n),Math.sign(g)*Math.abs(g)**(2/n)]},r=(m,_,g,x,M,E)=>ln(72,10,(T,A)=>{let[w,p]=s(T*mt),v=Ft(g,x,A),I=E?1+.012*Math.sin(T*mt*26):1;return[w*(.98*v+M)*I,Ft(m,_,A),p*(.62*v+M)*I]},!0);e.add(r(.42,1.02,.78,1,0,1),(m,_)=>ee("#e0a152","#ffd890",Ct((_-.4)*1.7)),{rough:.7}),e.add(gr(r(.46,1.02,.74,.95,0)),"#ffe3b0",{rough:.8}),e.add(ln(40,3,(m,_)=>{let[g,x]=s(m*mt);return[g*.9*_,.84,x*.56*_]},!0),"#e8b46c",{rough:.8}),e.add(gr(ln(40,3,(m,_)=>{let[g,x]=s(m*mt);return[g*.77*_,.42,x*.48*_]},!0)),"#c98a3f");for(let m=0;m<3;m++)e.add(se(_=>{let[g,x]=s(_*mt),M=Ft(.8,.97,m/2.6);return[g*(.985*M+.012),.5+m*.16,x*(.63*M+.012)]},72,.014,4),"#c98a3f",{rough:.8});let a=m=>(.5+.5*Math.sin(m*9))*.7+(.5+.5*Math.sin(m*13+2))*.3;e.add(ln(110,10,(m,_)=>{let g=m*mt,[x,M]=s(g),E=_*Math.PI*1.25-.5,T=Ct((_-.6)/.4)*a(g)*.24;return[x*(.965+Math.sin(E)*.075),1.03+Math.cos(E)*.07-T,M*(.605+Math.sin(E)*.075)]},!0),"#ff8fc0",{rough:.2});for(let m of[-1,1])e.add(Sn(.34,.2),"#ff5f8f",{at:[0,.68,m*.6],rot:[0,m>0?0:Math.PI,0],rough:.2});e.add(se(m=>[.95+m*.75,.62+Math.sin(m*Math.PI)*-.1+m*.16,0],10,.035,8),"#ff5f8f",{rough:.3}),e.add(se(m=>[-.55+m*1.1,.34,0],1,.05,8),"#c98a3f");let o=e.mesh();t.add(o);let l=new Et;l.add(ve([[0,.09],[.24,.09],[.32,.06],[.34,0],[.32,-.06],[.24,-.09],[0,-.09]],28,2),"#d8944a",{rot:[Math.PI/2,0,0],rough:.85}),l.add(ve([[0,.12],[.2,.12],[.25,.08],[.25,-.08],[.2,-.12],[0,-.12]],24,2),"#ffb3d1",{rot:[Math.PI/2,0,0],rough:.25});for(let m=0;m<6;m++)for(let _ of[-1,1])l.add(rt(.03,.03,.02,8,6),"#ffffff",{at:[Math.sin(m*1.047)*.15,Math.cos(m*1.047)*.15,_*.125],rough:.3});l.add(rt(.065,.065,.16,12,8),rs,{rough:.2});let c=l.build(),h=[[-.58,.6],[.58,.6],[-.58,-.6],[.58,-.6]].map(([m,_])=>{let g=new qe(c,Ce);return g.castShadow=!0,g.position.set(m,.34,_*.98),i.add(g),g}),f=vn(17),d=[],u=.93;for(let[m,_,g,x]of[[5,3,.3,.3],[6,3,.29,.31],[5,3,.3,.29],[4,3,.3,.27],[4,2,.27,.26],[3,2,.25,.24],[2,2,.22,.2],[1,1,0,0]]){let M=[];for(let E=0;E<m;E++)for(let T=0;T<_;T++)M.push([(E-(m-1)/2)*g+(f()-.5)*.07,u+f()*.04-Math.abs(E-(m-1)/2)*.035,(T-(_-1)/2)*x+(f()-.5)*.06,f()*mt,f()*mt]);M.sort(()=>f()-.5),d.push(...M),u+=.185}return{root:i,sq:t,body:o,wheels:h,slots:d,key:"wagon",r:1,h:1.5}}var rv={cookie:["#eeb56b","#d58d43","#7a4022","#5c2c14"],straw:["#ffe3ec","#f3bfd0","#c74a72","#9a2f56"],choco:["#a8683f","#83492a","#4e2613","#371809"],cream:["#fff0d2","#ecd09c","#c98a4a","#9c6330"]};function rp(i="cookie"){let[t,e,n,s]=rv[i],r=new we,a=new Et,o=new Et,l=new Et,c=(A,w)=>ee(e,t,Ct(w*.22+.25)),h={rough:.82},f=(A,w,p,v=1,I=0)=>{let R=new Vn;R.moveTo(-.34*v,-.5*v),R.lineTo(-.34*v,.22*v),R.absarc(0,.22*v,.34*v,Math.PI,0,!0),R.lineTo(.34*v,-.5*v),R.closePath(),l.add(Oi(R,.1,.1*v,10),Gn,{at:[A,w,p],rot:[0,I,0],rough:.5});let P=Math.sin(I),N=Math.cos(I);l.add(Oi(R,.06,.01,10,1),"#ffd95e",{at:[A+P*.16,w,p+N*.16],rot:[0,I,0],scale:.86,glow:.75,rough:.3}),l.add(ke(.06*v,1*v,.06,.02,1),Gn,{at:[A+P*.2,w,p+N*.2],rot:[0,I,0]}),l.add(ke(.6*v,.06*v,.06,.02,1),Gn,{at:[A+P*.2,w+.05*v,p+N*.2],rot:[0,I,0]})},d=(A,w,p,v,I,R)=>{let P=[A,0,w];a.add(ln(46,Math.round(v/.3),(O,z)=>{let Q=O*mt,G=z*v,Y=p*(1.06-.06*$e(0,v*.25,G));return[Math.sin(Q)*Y,G,Math.cos(Q)*Y]},!0),c,{at:P,...h});for(let O=0;O<14;O++){let z=O/14*mt;l.add(rt(p*.27,.24,p*.27,14,10),Gn,{at:[A+Math.sin(z)*p*1.03,v-.02,w+Math.cos(z)*p*1.03],rough:.45})}o.add(ve([[p*1.24,v+.12],[p*1.1,v+.5],[p*.72,v+I*.42],[p*.34,v+I*.74],[.06,v+I],[0,v+I]],40,5),(O,z)=>ee(s,n,Ct((z-v)/I+.15)),{at:P,rough:.3});let N=vn(R),L=[N()*6,N()*6];l.add(ve([[0,v+I+.04],[.12,v+I-.06],[p*.4,v+I*.72],[p*.62,v+I*.53],[p*.66,v+I*.5],[p*.58,v+I*.5]],56,3,(O,z,Q,G)=>{let Y=Ct((z-.4)/.5),W=((.5+.5*Math.sin(O*5+L[0]))*.65+(.5+.5*Math.sin(O*7+L[1]))*.35)*Y*I*.2;return[Q+.035+W*p/I*.62,G-W]}),Gn,{at:P,rough:.4}),l.add(ve([[p*1.27,v+.16],[p*1.3,v+.06],[p*1.05,v]],36,1),Gn,{at:P,rough:.5}),l.add(Bi(.42,.4),rs,{at:[A,v+I+.34,w],rough:.2,glow:.3})};d(-5.7,-.6,1.15,5.7,3.1,3),d(5.7,-.6,1.15,5.7,3.1,4),d(-3.2,-2.1,1.3,8,3.6,5),d(3.2,-2.1,1.3,8,3.6,6),d(0,-2.6,1.75,9.9,4.4,7);for(let A of[-1,1])a.add(ke(3.7,4.1,2.4,.2,3,.3),c,{at:[A*3.55,2.02,-1],...h});a.add(ke(4,4.4,1,.1,2,.4),c,{at:[0,2.2,-2.2],...h});for(let A=0;A<9;A++)for(let w of[-1,1])l.add(rt(.27,.25,.3,14,10),Gn,{at:[w*(2.35+A*.36),4.12,.12],rough:.45});for(let A of[-1,1]){for(let w=0;w<2;w++)l.add(se(p=>[A*(2.6+w*1.05+p*1),3.55-Math.sin(p*Math.PI)*.32,.24],16,.07,7),Gn,{rough:.4});for(let w=0;w<7;w++)l.add(ve([[0,.34],[.12,.3],[.21,.05],[.2,0]],14,3),ii[(w+(A>0?3:0))%7],{at:[A*(2.5+w*.43),0,.55],rough:.3,glow:.08})}let u=new Vn;u.moveTo(-2.15,0),u.lineTo(-2.15,3),u.absarc(0,3,2.15,Math.PI,0,!0),u.lineTo(2.15,0),u.closePath();let m=new Ni;m.moveTo(-1.45,0),m.lineTo(-1.45,2.75),m.absarc(0,2.75,1.45,Math.PI,0,!0),m.lineTo(1.45,0),m.closePath(),u.holes.push(m),a.add(Oi(u,1.9,.06,28,2),c,{at:[0,0,.75],...h});for(let A=0;A<=16;A++){let w=Math.PI-A/16*Math.PI;l.add(rt(.2,.2,.18,14,10),Gn,{at:[Math.cos(w)*2.18,3+Math.sin(w)*2.18,1.72],rough:.45})}for(let A=0;A<7;A++)for(let w of[-1,1])l.add(rt(.2,.2,.18,14,10),Gn,{at:[w*2.18,2.62-A*.42,1.72],rough:.45});l.add(Sn(1.05,.22),"#ff5f8f",{at:[0,4.98,1.85],rough:.16,glow:.1}),f(-3.05,2.15,.24,1),f(-4.35,2.15,.24,1),f(3.05,2.15,.24,1),f(4.35,2.15,.24,1);for(let A of[-1,1])f(A*5.7,4.3,.62,.9,0),f(A*3.2,5.6,-.74,1.05,0),f(A*3.2,7.1,-.74,.7,0);f(0,7.1,-.78,1.35,0),l.add(Bi(.5,.3),rs,{at:[0,8.9,-.72],rough:.2,glow:.3});let _=new Et;_.add(ke(3.3,4.6,.1,.03,1),(A,w)=>Math.sin(A*9)>0?"#ffd6e6":"#ffeaf2",{at:[0,2.2,-.55],glow:.55});for(let A of[-1,1])_.add(ke(.1,4.4,2.2,.03,1),"#ffc9dd",{at:[A*1.5,2.1,.5],glow:.35});_.add(ke(3,.06,2.6,.02,1),"#ff7fae",{at:[0,.05,.7],glow:.2});for(let A=0;A<5;A++)_.add(Sn(.32,.2),ii[[5,1,2,3,4][A]],{at:[(A-2)*.5,3.25-Math.cos((A-2)*.55)*.28,-.42],glow:.4});_.add(ss(.42,.05,24,6),rs,{at:[0,3.15,.5],rot:[Math.PI/2,0,0],glow:.5});for(let A=0;A<7;A++){let w=A/7*mt;_.add(rt(.075,.11,.075,8,6),"#fff6c8",{at:[Math.sin(w)*.42,3.28,.5+Math.cos(w)*.42],glow:1.4})}_.add(se(A=>[0,3.15+A*.9,.5],1,.025,5),rs);let g=[-1,1].map(A=>{let w=new Vn;w.moveTo(0,.02),w.lineTo(0,2.75);let p=12;for(let P=0;P<=p;P++){let N=P/p*Math.PI/2;w.lineTo(1.4-Math.cos(N)*1.4,2.75+Math.sin(N)*1.4)}w.lineTo(1.4,.02),w.closePath();let v=new Et;v.add(Oi(w,.12,.03,6,2),(P,N)=>ee("#6d351b","#a05a30",Ct(N*.3)),{rough:.3});for(let P=0;P<2;P++)for(let N=0;N<3;N++)v.add(ke(.52,.68,.06,.05,2),"#b06a3c",{at:[.4+P*.62,.55+N*.85,.09],rough:.28});v.add(Sn(.62,.22),"#ff5f8f",{at:[.72,1.75,.17],rough:.15,glow:.12}),v.add(rt(.1,.1,.1,14,10),rs,{at:[1.2,1.25,.16],rough:.15,glow:.15});let I=v.mesh(),R=new we;return I.scale.x=1,A>0&&(I.scale.x=-1),R.position.set(A*1.42,0,1.5),R.add(I),R}),x=a.mesh(),M=o.mesh(),E=l.mesh(),T=_.mesh(Ce,!1,!1);r.add(x,M,E,T,...g);for(let A of[x,M])A.userData.base=A.geometry.attributes.color.array.slice();return{root:r,wall:x,roof:M,trim:E,room:T,doors:g,h:14.5}}function ap(){let i=new Et;i.add(ve([[0,.1],[8.6,.1],[9.3,.1],[9.6,.06],[9.7,-.1]],72,1),(t,e,n)=>{let s=Math.hypot(t,n),r=Math.atan2(t,n);return s>8.6?"#fff4ea":s>6.3?Math.sin(r*18)>0?"#ffc0d8":"#ffd6e4":s>5.9?"#fff4ea":"#ffd0e0"},{rough:.55}),i.add(ve([[0,.115],[5.9,.115]],72,1),"#ffe0ea",{rough:.55}),i.add(Sn(4.6,.01),"#ffb2cf",{at:[0,.1,.3],rot:[-Math.PI/2,0,0],scale:[1,1,.035],rough:.55});for(let t=0;t<40;t++){let e=t/40*mt;i.add(rt(.22,.17,.22,12,8),t%2?"#fff7ee":ii[t/2%7|0],{at:[Math.sin(e)*9.15,.12,Math.cos(e)*9.15],rough:.3})}return i.add(ke(3,.06,6.5,.03,2),"#ff86ae",{at:[0,.13,-4.6],rough:.7}),i.mesh(Ce,!1,!0)}function op(i,t){let e=new we,n=new Et,s=[1.28,1,.74,.5],r=.62,a=.12,o=[];n.add(ve([[0,.12],[1.42,.12],[1.5,.06],[1.42,0]],48,1),"#fff6dd",{rough:.3});for(let h=0;h<24;h++){let f=h/24*mt;n.add(rt(.07,.07,.07,8,6),rs,{at:[Math.sin(f)*1.44,.06,Math.cos(f)*1.44],rough:.2,glow:.2})}for(let h=0;h<i;h++){let f=s[h],d=nc[t[h%t.length]],u=jh[t[h%t.length]];n.add(ve([[f,0],[f,r-.1],[f-.1,r],[0,r]],48,2),(g,x)=>ee(d,"#ffffff",Ct(x*.35)),{at:[0,a,0],rough:.45}),n.add(ve([[0,r+.03],[f*.8,r+.03],[f+.02,r-.02],[f+.05,r-.14],[f+0,r-.18]],72,2,(g,x,M,E)=>{let T=Ct((x-.55)/.45),A=(.5+.5*Math.sin(g*11+h))*.2*T;return[M,E-A]}),Gn,{at:[0,a,0],rough:.4});let m=Math.round(f*13);for(let g=0;g<m;g++){let x=g/m*mt;n.add(rt(.1,.09,.1,10,8),Gn,{at:[Math.sin(x)*(f+.02),a+.05,Math.cos(x)*(f+.02)],rough:.45})}let _=Math.round(f*8);for(let g=0;g<_;g++){let x=(g+.5*(h%2))/_*mt,M=[Math.sin(x)*(f+.03),a+.28,Math.cos(x)*(f+.03)];g%2?n.add(Sn(.24,.25),u,{at:M,rot:[0,x,0],rough:.2}):n.add(rt(.085,.085,.06,12,8),ii[t[(h+g)%t.length]],{at:M,rot:[0,x,0],rough:.15})}a+=r,o.push(a)}let l=n.mesh();e.add(l);let c=[-1,0,1].map(h=>{let f=new Et,d=.5;f.add(se(g=>[0,g*d,0],14,.055,10),(g,x)=>Math.sin(x*30+Math.atan2(g,.05))>0?["#7fd0ff","#ff8fc0","#ffd84d"][h+1]:"#ffffff",{rough:.3}),f.add(se(g=>[0,d+g*.07,0],1,.012,5),"#5a2a1a");let u=f.mesh(),m=new Et().add(ve([[0,0],[.06,.05],[.07,.12],[.03,.24],[0,.3]],12,3),(g,x)=>ee("#ff8a1f","#fff3a0",Ct(1-x*3)),{glow:2.2}).mesh(Ce,!1,!1);m.position.y=d+.05,u.add(m);let _=i>1?s[i-1]*.55:.6;return u.position.set(h*_,a-.02,h===0?-.08:.1),e.add(u),{m:u,f:m,lit:!0,r:.3}});return{root:e,body:l,candles:c,top:a,tops:o,Rr:s,h:a+.8}}function lp(){let i=new we,t=new we;i.add(t);let e=new Et;e.add(rt(1,1,.8,36,24),(s,r)=>ee("#ffb02e","#ffe36b",Ct(r*.6+.6)),{rough:.35,glow:.45});for(let s=0;s<14;s++){let r=s/14*mt,a=s%2?.52:.36;e.add(ve([[0,a],[.09,a*.72],[.2,0],[0,-.1]],14,3),s%2?"#ffcf3a":"#ff9f3a",{at:[Math.sin(r)*1.06,Math.cos(r)*1.06,-.1],rot:[0,0,-r],rough:.35,glow:.4})}let n=bn(e,(s,r)=>Math.sqrt(Math.max(.01,1-s*s-r*r))*.8,{y:.12,dx:.34,s:2.3,my:.15,cx:.62,cy:.1});return t.add(e.mesh(Ce,!1,!1),n.eyes,n.happy,n.smile,n.open),{root:i,sq:t,...n,feet:[],aL:null,aR:null,r:1.5,h:1,key:"sun"}}function cp(){let i=new Et,t="#ffffff",e={rough:.5,glow:.3};return i.add(rt(.3,.27,.17,20,14),t,{at:[0,-.52,0],...e}),i.add(se(s=>[-.1,-.42+s*.42,.02],3,.095,12),t,e),i.add(rt(.1,.13,.13,12,8),t,{at:[.05,-.36,.08],...e}),i.add(rt(.1,.13,.13,12,8),t,{at:[.18,-.4,.07],...e}),i.add(se(s=>[-.24-Math.sin(s*1.4)*.1,-.58+s*.2,.06],4,.085,10),t,e),i.add(se(s=>[Math.cos(s*mt)*.21,-.83,Math.sin(s*mt)*.13],24,.06,8),"#ff8fb8",{rough:.3,glow:.2}),i.mesh(Ce,!1,!1)}function av(i){let t=new pa,e=i.match(/[A-Za-z]|-?[\d.]+/g),n=0,s="",r=0,a=0,o=()=>+e[n++];for(;n<e.length;)if(/[A-Za-z]/.test(e[n])&&(s=e[n++]),s==="M")r=o(),a=o(),t.moveTo(r,-a),s="L";else if(s==="L")r=o(),a=o(),t.lineTo(r,-a);else if(s==="H")r=o(),t.lineTo(r,-a);else if(s==="V")a=o(),t.lineTo(r,-a);else if(s==="Q"){let l=o(),c=o();r=o(),a=o(),t.quadraticCurveTo(l,-c,r,-a)}else if(s==="C"){let l=o(),c=o(),h=o(),f=o();r=o(),a=o(),t.bezierCurveTo(l,-c,h,-f,r,-a)}else(s==="Z"||s==="z")&&t.currentPath&&t.currentPath.closePath();return t}function hp(){let i="おかしのくにのパレード",t=["#ff4f86","#ff8f2e","#ffc21a","#4fbf5f","#3ba4ea","#9a6cf0"],e=[],n=0,s=.0108;[...i].forEach((r,a)=>{let[o,l]=Jd[r],c=av(l),h=c.toShapes(!0);(!h.length||h.some(m=>m.holes.length>2))&&(h=c.toShapes(!1));let f=new Et;for(let m of h)f.add(Oi(m,6,7.5,5,2),"#fffaf4",{at:[-o/2,38,-7],rough:.4,glow:.12}),f.add(Oi(m,12,2.6,5,2),(_,g)=>ee(t[a%6],"#ffffff",Ct((g-10)/260)),{at:[-o/2,38,5],rough:.14,glow:.1});let d=f.mesh(Ce,!1,!1);d.scale.setScalar(s);let u={m:d,x:n+o/2*s,w:o*s,r:.5};n+=o*s*1.015,e.push(u)});for(let r of e)r.x-=n/2;return e}var lv=118,wn=60/lv,iu=i=>440*2**((i-69)/12),up=[[36,[60,64,67]],[41,[60,65,69]],[43,[59,62,67]],[36,[60,64,67]],[45,[60,64,69]],[41,[60,65,69]],[43,[59,65,67]],[36,[60,64,67]]],cv=[[0,67,.5],[.5,72,.5],[1,72,.5],[1.5,74,.5],[2,76,1],[3,79,1],[4,77,.5],[4.5,76,.5],[5,77,.5],[5.5,79,.5],[6,81,2],[8,79,.5],[8.5,77,.5],[9,74,.5],[9.5,77,.5],[10,79,1],[11,74,1],[12,76,.5],[12.5,74,.5],[13,72,.5],[13.5,74,.5],[14,76,2],[16,81,1],[17,76,.5],[17.5,77,.5],[18,76,.5],[18.5,74,.5],[19,72,1],[20,77,1],[21,81,.5],[21.5,79,.5],[22,77,.5],[22.5,76,.5],[23,74,1],[24,74,.5],[24.5,76,.5],[25,77,.5],[25.5,79,.5],[26,81,.5],[26.5,79,.5],[27,77,.5],[27.5,74,.5],[28,72,1],[29,76,.5],[29.5,79,.5],[30,84,2]],su={cake:["bell",[[0,3],[.5,4]]],pudding:["boing",[[0,1]]],bear:["tuba",[[0,0],[.5,2]]],ice:["flute",[[0,3,.3],[.33,4,.3],[.66,5,.5]]],donut:["marimba",[[0,4],[.33,3],[.66,2]]],cotton:["ooh",[[0,3,.9]]],candy:["glock",[[0,3],[.25,4],[.5,5],[.75,4]]],cookie:["xylo",[[0,3],[.25,3],[.5,4]]],hotcake:["uke",[[0,1],[.5,1]]],choco:["reed",[[0,2,.4],[.5,4,.45]]]},rc=class{constructor(){this.ctx=null,this.beat=0,this.pf=0,this.next=0,this.line=[],this.level=0,this.party=0,this.on=!1,this.onSing=null,this.combo=0,this.comboT=0,this.log=null}unlock(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e;try{e=new t({latencyHint:"interactive"})}catch{return}this.build(e)}if(this.ctx.state!=="running"){let t=this.ctx.resume();t&&t.catch(()=>{})}if(!this.primed){this.primed=!0;let t=this.ctx.createBufferSource();t.buffer=this.ctx.createBuffer(1,1,this.ctx.sampleRate),t.connect(this.ctx.destination),t.start(0)}}build(t){this.ctx=t;let e=g=>{let x=t.createGain();return x.gain.value=g,x},n=t.sampleRate,s=t.createDynamicsCompressor();s.threshold.value=-16,s.knee.value=14,s.ratio.value=5,s.attack.value=.004,s.release.value=.16,this.master=e(.92),s.connect(this.master),this.master.connect(t.destination),this.music=e(.7),this.fx=e(.85),this.music.connect(s),this.fx.connect(s);let r=n*1.5|0,a=t.createBuffer(2,r,n);for(let g=0;g<2;g++){let x=a.getChannelData(g),M=0;for(let E=0;E<r;E++){let T=E/r;M+=(Math.random()*2-1-M)*(.65-T*.5),x[E]=M*(1-T)**3.2*(E<n*.008?0:1)}}let o=t.createConvolver();o.buffer=a,this.rev=e(.5),this.rev.connect(o),o.connect(s);let l=e(.2),c=e(.3);this.music.connect(l),this.fx.connect(c),l.connect(this.rev),c.connect(this.rev);let h=t.createBuffer(1,n*1.2|0,n),f=h.getChannelData(0);for(let g=0;g<f.length;g++)f[g]=Math.random()*2-1;this.noiseB=h;let d=t.createBuffer(1,n*1.1|0,n),u=d.getChannelData(0),m=Math.round(n/261.63),_=new Float32Array(m);for(let g=0;g<m;g++)_[g]=Math.random()*2-1;for(let g=0;g<3;g++)for(let x=0;x<m;x++)_[x]=(_[x]+_[(x+1)%m])/2;for(let g=0,x=0;g<u.length;g++){u[g]=_[x]*1.6;let M=(x+1)%m;_[x]=(_[x]+_[M])*.4985,x=M}this.pluckB=d,this.pluckF=n/m,this.sync()}sync(){this.t0=this.ctx.currentTime,this.b0=this.beat,this.next=Math.ceil(this.beat*4+.5)}at(t){return this.t0+(t-this.b0)*wn}get running(){return this.ctx&&this.ctx.state==="running"}update(t){if(this.beat+=t/wn,this.running){let e=this.ctx;if(e.currentTime!==this.lastT?(this.lastT=e.currentTime,this.still=0):this.still=(this.still||0)+t,this.still<.25){let s=this.b0+(e.currentTime-this.t0)/wn,r=s-this.beat;Math.abs(r)>.5?this.sync():this.beat+=r*Math.min(1,t*5)}let n=0;for(;this.at(this.next/4)<e.currentTime+.16&&n++<24;){let s=this.at(this.next/4);s>e.currentTime-.03&&this.step(this.next,Math.max(s,e.currentTime)),this.next++}}}env(t,e,n,s,r){let a=this.ctx.createGain();return a.gain.setValueAtTime(1e-4,t),a.gain.linearRampToValueAtTime(n,t+e),a.gain.exponentialRampToValueAtTime(8e-4,t+e+s),a.connect(r),a}osc(t,e,n,s,r,a,o){let l=this.ctx.createOscillator();return l.type=t,l.frequency.setValueAtTime(e,n),a&&l.frequency.exponentialRampToValueAtTime(a,n+(o||s)),l.connect(r),l.start(n),l.stop(n+s+.05),l}filt(t,e,n,s){let r=this.ctx.createBiquadFilter();return r.type=t,r.frequency.value=e,r.Q.value=n,r.connect(s),r}noise(t,e,n,s,r,a,o=this.music,l){let c=this.ctx.createBufferSource();c.buffer=this.noiseB;let h=this.env(t,.002,n,e,o),f=this.filt(s,r,a,h);return l&&(f.frequency.setValueAtTime(r,t),f.frequency.exponentialRampToValueAtTime(l,t+e)),c.connect(f),c.start(t,Math.random()*.2,e+.1),c}note(t,e,n,s=1,r=.5,a=this.music){let o=iu(e),l=this.ctx,c=a,h;switch(t){case"bell":h=this.env(n,.002,.2*s,1.1,c),this.osc("sine",o,n,1.1,h),h=this.env(n,.002,.07*s,.5,c),this.osc("sine",o*3.01,n,.5,h);break;case"glock":h=this.env(n,.001,.13*s,.7,c),this.osc("sine",o*2,n,.7,h),h=this.env(n,.001,.05*s,.22,c),this.osc("sine",o*5.4,n,.22,h);break;case"marimba":h=this.env(n,.002,.34*s,.34,c),this.osc("sine",o,n,.34,h),h=this.env(n,.001,.1*s,.07,c),this.osc("sine",o*3.93,n,.07,h);break;case"xylo":h=this.env(n,.001,.2*s,.17,c),this.osc("triangle",o,n,.17,h),h=this.env(n,.001,.12*s,.05,c),this.osc("sine",o*3,n,.05,h);break;case"boing":{h=this.env(n,.006,.3*s,.42,c);let f=this.osc("triangle",o*.7,n,.42,h,o*1.02,.07),d=l.createOscillator(),u=l.createGain();d.frequency.value=13,u.gain.setValueAtTime(o*.13,n),u.gain.exponentialRampToValueAtTime(1,n+.4),d.connect(u),u.connect(f.frequency),d.start(n),d.stop(n+.45);break}case"tuba":{h=this.env(n,.012,.34*s,.3,c);let f=this.filt("lowpass",620,1,h);this.osc("sawtooth",o/2,n,.3,f),this.osc("sine",o/2,n,.3,h);break}case"flute":{let f=Math.max(.12,r*wn);h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.17*s,n+.035),h.gain.setValueAtTime(.17*s,n+f*.7),h.gain.exponentialRampToValueAtTime(8e-4,n+f+.09),h.connect(c),this.osc("sine",o,n,f+.08,h);let d=l.createGain();d.gain.value=.22,d.connect(h),this.osc("triangle",o*2,n,f+.08,d);break}case"ooh":{let f=r*wn;for(let d of[0,-5]){h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.13*s,n+.07),h.gain.setValueAtTime(.12*s,n+f*.6),h.gain.exponentialRampToValueAtTime(8e-4,n+f+.15),h.connect(c);let u=this.filt("bandpass",520,3,h),m=this.filt("bandpass",1050,5,h),_=iu(e+(d?-5:0));for(let g of[.997,1.004])this.osc("sawtooth",_*g,n,f+.15,u).connect(m)}break}case"uke":for(let[f,d]of[0,4,7].entries()){let u=l.createBufferSource();u.buffer=this.pluckB,u.playbackRate.value=iu(e+(d===4&&this.minor?3:d))/this.pluckF,h=this.env(n+f*.012,.001,.17*s,.4,c),u.connect(h),u.start(n+f*.012,0,.5)}break;case"pluck":{let f=l.createBufferSource();f.buffer=this.pluckB,f.playbackRate.value=o/this.pluckF,h=this.env(n,.001,.24*s,.45,c),f.connect(h),f.start(n,0,.55);break}case"reed":{let f=r*wn;h=this.env(n,.012,.15*s,f+.06,c);let d=this.filt("lowpass",1500,2,h);this.osc("square",o,n,f+.06,d);break}case"brass":{let f=r*wn*.92;h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.105*s,n+.025),h.gain.setValueAtTime(.085*s,n+Math.max(.04,f*.75)),h.gain.exponentialRampToValueAtTime(8e-4,n+f+.07),h.connect(c);let d=this.filt("lowpass",900,.8,h);d.frequency.setValueAtTime(700,n),d.frequency.linearRampToValueAtTime(2900,n+.045),d.frequency.linearRampToValueAtTime(1700,n+f);for(let u of[.996,1.004])this.osc("sawtooth",o*u,n,f+.06,d);break}case"bass":{h=this.env(n,.006,.36*s,r*wn+.05,c),this.osc("triangle",o,n,r*wn+.05,h);break}}}kick(t,e=1){let n=this.env(t,.002,.6*e,.2,this.music);this.osc("sine",130,t,.2,n,46,.09)}snare(t,e=1){this.noise(t,.11,.22*e,"highpass",1600,.7);let n=this.env(t,.001,.16*e,.07,this.music);this.osc("triangle",210,t,.07,n,150)}hat(t,e=1,n=.035){this.noise(t,n,.1*e,"highpass",7500,.7)}crash(t,e=1){this.noise(t,1.05,.2*e,"highpass",4200,.5)}clap(t,e=1){for(let n of[0,.011,.024])this.noise(t+n,.07,.16*e,"bandpass",1500,1.2)}tone(t,e){return up[(t%8+8)%8][1][(e%3+3)%3]+12*Math.floor(e/3)}step(t,e){let n=(t%128+128)%128,s=n/16|0,r=n%16,a=r%4===0,o=n/4|0,l=this.level,[c,h]=up[s],f=this.party;if(this.minor=s===4,a){let d=this.env(e,.001,.1,.05,this.music);this.osc("triangle",r%8?640:860,e,.05,d,420)}if(a){let d=this.line[o%8];if(d){let[u,m]=su[d],_=f?.85:1.15;for(let[g,x,M]of m){let E=this.tone(s,x);u==="tuba"&&(E-=12),u==="glock"&&(E-=0),u==="uke"&&(E=c+24),this.note(u,E,e+g*wn,_,M||.5)}}}if(l>=1&&r%8===0&&this.kick(e,.85),l>=2&&(r%8===4&&this.snare(e,.75),r>=12&&s%2&&l>=3&&this.snare(e,.22+(r-12)*.07)),l>=3&&r%8===0&&this.note("bass",c+(r===8?7:0)-(r===8&&c>41?12:0)+0,e,.9,.7),l>=4&&r%4===2)for(let d of h)this.note("pluck",d,e,.34);if(l>=5&&this.hat(e,r%4===2?1:.45),l>=6&&r%2===0&&this.note("glock",this.tone(s,[0,1,2,3,4,3,2,1][r/2]),e,.32),l>=7&&r%8===4&&this.clap(e,.6),t%2===0){let d=n/4;for(let[u,m,_]of cv)u===d&&(f?(this.note("brass",m,e,1,_),this.note("bell",m+12,e,.42,_),f>1&&this.note("brass",this.harm(m,h),e,.6,_)):l>=5&&this.note("flute",m,e,.5,_))}f&&(n===0&&this.crash(e,.8),f>1&&n===64&&this.crash(e,.5),(r===14||r===15)&&this.snare(e,.3),r%8===4&&this.clap(e,.7),f>1&&a&&this.kick(e,.5))}harm(t,e){let n=t-4;for(let s of[0,12,24])for(let r of e)r+s<t-2&&r+s>=t-9&&(n=r+s);return n}get now(){return this.ctx.currentTime+.005}get bar(){return Math.floor(this.beat/4)}sfx(t,e=0,n=0){if(this.log&&this.log.push(t),!this.running)return;let s=this.now,r=this.fx,a=this;switch(t){case"pick":{a.combo=s-a.comboT<.9?a.combo+1:0,a.comboT=s,a.note("glock",a.tone(a.bar,a.combo%9),s,1.15,.4,r);let o=a.env(s,.001,.12,.05,r);a.osc("sine",500,s,.05,o,1300);break}case"drop":{let o=a.env(s,.002,.12,.08,r);a.osc("sine",520+e*60,s,.08,o,260);break}case"pop":{let o=a.env(s,.001,.28,.09,r);a.osc("sine",320,s,.09,o,980),a.noise(s,.03,.1,"bandpass",2400,1,r);break}case"boing":{a.note("boing",a.tone(a.bar,1+e),s,1.1,.5,r);break}case"join":{a.note("bell",a.tone(a.bar,3),s,1,.4,r),a.note("bell",a.tone(a.bar,4),s+.08,1,.4,r),a.note("bell",a.tone(a.bar,5),s+.16,1.1,.4,r),a.note("glock",a.tone(a.bar,6),s+.24,1,.4,r);break}case"voice":{let[o,l]=su[e]||su.cake;for(let[c,h,f]of l){let d=a.tone(a.bar,h);o==="tuba"&&(d-=12),o==="uke"&&(d=60),a.note(o,d,s+c*.3,1.5,f||.5,r)}break}case"note":{a.note("bell",a.tone(a.bar,2+e),s,1.6,.5,r),a.note("glock",a.tone(a.bar,2+e),s,.7,.5,r);break}case"giggle":{let o=420+e*38;for(let l=0;l<4;l++){let c=s+l*.095,h=a.env(c,.012,.2,.065,r),f=a.filt("bandpass",950,4,h),d=a.filt("bandpass",2600,6,h);a.osc("sawtooth",o*(1.16-l*.05),c,.075,f,o*(1.02-l*.05)).connect(d)}break}case"magic":{for(let o=0;o<10;o++)a.note("glock",a.tone(a.bar,o),s+o*.035,.55,.4,r);a.noise(s,.5,.05,"bandpass",3e3,2,r,9e3);break}case"burst":{a.noise(s,.16,.24,"lowpass",1400,.7,r,300);for(let o=0;o<6;o++)a.note("marimba",a.tone(a.bar,o),s+o*.03,.5,.3,r);break}case"knock":{for(let o of[0,.13]){let l=a.env(s+o,.001,.5,.09,r);a.osc("triangle",190-e*0,s+o,.09,l,110),a.noise(s+o,.03,.2,"lowpass",1100,1,r)}break}case"inside":{for(let o of[0,.17,.34]){let l=a.env(s+o,.002,.2,.08,r);a.osc("sine",150,s+o,.08,l,95)}break}case"door":{let o=a.env(s,.08,.1,.7,r),l=a.filt("bandpass",700,3,o);a.osc("sawtooth",90,s,.75,l,210);for(let c=0;c<14;c++)a.note(c%2?"glock":"bell",a.tone(a.bar,c%12),s+.15+c*.045,.8,.4,r);a.crash(s+.3,1);break}case"whoosh":{a.noise(s,.32,.12,"bandpass",500,1.2,r,2600);break}case"splat":{let o=a.env(s,.002,.3,.13,r);a.osc("sine",380,s,.13,o,130),a.noise(s,.07,.16,"lowpass",1500,1,r),a.note("marimba",a.tone(a.bar,e%9),s,.9,.3,r);break}case"boom":{let o=a.env(s,.003,.42,.4,r);a.osc("sine",120,s,.4,o,38),a.noise(s,.45,.14,"lowpass",1800,.6,r,260);for(let l=0;l<5;l++)a.note("glock",a.tone(a.bar,4+l),s+.1+l*.06,.35,.3,r);break}case"blow":{a.noise(s,.3,.22,"bandpass",1500,.7,r,500),a.note("bell",a.tone(a.bar,3+e),s+.16,1.4,.5,r),a.note("bell",a.tone(a.bar,5+e),s+.26,1.4,.5,r);break}case"neigh":{let o=a.env(s,.03,.16,.55,r),l=a.filt("bandpass",1700,1.5,o),c=a.osc("sawtooth",900,s,.58,l,520),h=a.ctx.createOscillator(),f=a.ctx.createGain();h.frequency.value=15,f.gain.value=110,h.connect(f),f.connect(c.frequency),h.start(s),h.stop(s+.6);break}case"cheer":{for(let o=0;o<26;o++)a.noise(s+Math.random()*1.3,.05,.07*(1-o/40),"bandpass",1e3+Math.random()*1200,1.4,r);for(let o=0;o<5;o++){let l=330+o*70,c=s+o*.03,h=a.env(c,.07,.07,.55,r),f=a.filt("bandpass",1e3,3,h);a.osc("sawtooth",l,c,.6,f,l*1.5,.2)}break}case"fan":{[[0,67],[.25,67],[.5,72],[.5,64],[1,76],[1,67],[1.5,79],[1.5,72]].forEach(([o,l])=>a.note("brass",l,s+o*wn,1.5,.5,r)),a.crash(s+1.5*wn,1);break}case"land":{let o=a.env(s,.001,.12,.06,r);a.osc("sine",200,s,.06,o,90);break}case"sun":{[0,2,4,6,8].forEach((o,l)=>a.note("flute",a.tone(a.bar,o),s+l*.11,1,.4,r));break}}}};var Rs=class{constructor(t){Object.assign(this,{rig:t,key:t.key,kind:t.kind,st:"off",x:0,y:0,z:0,tx:0,tz:0,yaw:0,tyaw:.5,jy:0,jv:0,sq:0,sqv:0,spin:0,ty:0,tv:0,tr:0,blink:j(1,4),happy:0,sing:0,arm:0,armT:0,act:null,press:0,scale:1,tscale:1,swing:0,sv:0,off:j(0,1),popT:0,slot:-1,ground:0,phase:j(mt)})}get h(){return this.rig.h*this.scale}jump(t=5,e=0){this.jy>.5||(this.jv=Math.max(this.jv,t),this.jy<=0&&(this.jy=.001,this.sqv+=1.6),e&&(this.spin+=e),this.tv=Math.max(this.tv,t*.55),this.happy=Math.max(this.happy,.5))}squash(t){this.sqv-=t}do(t,e=1){this.act||(this.act={type:t,t:0,d:e})}update(t,e,n,s,r){let a=this.rig,o=(e%1+1)%1,l=Math.floor(e),c=this.st==="hold"||this.st==="arc",h=0,f=0,d=0,u=0,m=0,_=0,g=0,x=0,M=0;if(!c){if(n===0)h=Math.abs(Math.sin(o*mt))*.07,d=Math.sin(e*Math.PI)*.075,f=-Math.cos(o*mt*2)*.018,m=.12+Math.sin(e*Math.PI)*.1;else{let P=[0,.2,.27,.32,.4][n];if(o<.2)f=-Math.sin(o/.2*Math.PI)*.13;else{let L=(o-.2)/.8;h=P*4*L*(1-L),f=.055*Math.sin(L*Math.PI)}let N=r*.2*.5;u=o<.2?Ft(N,-N,o/.2):Ft(-N,N,$e(0,1,(o-.2)/(1-.2))),u*=s,d=n>1?Math.sin(e*Math.PI)*.09:Math.sin(e*Math.PI)*.045,m=n===1?.25+h:n===2?l%2?.3:.75:n===3?l%4===3?1:.55:l%4<2?.95:.45}a.pogo&&(h*=1.35)}if((this.jv||this.jy>0)&&(this.jv-=21*t,this.jy+=this.jv*t,this.jy<=0&&(this.sqv-=Ct(-this.jv*.42,0,3.2),this.jy=0,this.jv=0,this.landed=!0)),this.sqv+=(-this.sq*210-this.sqv*13)*t,this.sq=Ct(this.sq+this.sqv*t,-.42,.42),this.press=oe(this.press,this.held?1:0,16,t),this.act){let R=this.act;R.t+=t/R.d;let P=R.t,N=Math.sin(Ct(P)*Math.PI),L=$e(0,1,P);R.type==="roll"?_=-L*mt:R.type==="flip"?(M=0,_=L*mt):R.type==="top"?M=L*mt*3:R.type==="tall"?(g=Math.sin(P*Math.PI)*.42+Math.sin(P*30)*.03*(1-P),M=L*mt):R.type==="wobble"?(x=Math.sin(P*34)*.24*(1-P),g=Math.sin(P*26)*.13*(1-P)):R.type==="puff"&&(g=-0,this.puff=N*.28),m=1,P>=1&&(this.act=null,this.puff=0)}let E=this.spin*(1-Math.exp(-7*t));this.spin-=E,this.spun=(this.spun||0)+E,this.spin<.01&&(this.spin=0,this.spun=0),this.yaw=oe(this.yaw,this.tyaw,7,t),this.scale=oe(this.scale,this.tscale,6,t);let T=this.sq+f+g-this.press*.24,A=Math.max(.35,1+T),w=Math.max(.5,1-T*.55)*(1+(this.puff||0)),p=a.root;if(p.position.set(this.x+u*this.scale,this.y+this.ground+(h+this.jy)*this.scale,this.z),p.rotation.set(0,this.yaw+(this.spun||0)+M,0),p.scale.setScalar(this.scale),a.sq.scale.set(w,A,w),this.sv+=(-this.swing*90-this.sv*7)*t,this.swing+=this.sv*t,a.sq.rotation.z=d+x+this.swing,a.sq.rotation.x=0,a.sq.position.set(0,0,0),_){let R=a.h*.45;this.act&&this.act.type==="roll"?(a.sq.rotation.z=_,a.sq.position.set(-Math.sin(-_)*R*1,R-Math.cos(_)*R,0),a.sq.position.x=Math.sin(_)*R):(a.sq.rotation.x=-_,a.sq.position.set(0,R-Math.cos(_)*R,Math.sin(_)*R))}if(a.top&&(this.tv-=17*t,this.ty+=this.tv*t,this.ty<0&&(this.ty=0,this.tv=this.tv<-1.4?-this.tv*.36:0),this.tr=this.ty>.02?this.tr+t*7:oe(this.tr%mt,0,12,t),a.top.position.y=a.topY+this.ty,a.top.rotation.y=this.tr,a.top.rotation.z=Math.sin(this.tr)*Math.min(.5,this.ty)),a.aL){this.sing=Math.max(0,this.sing-t);let R=c||this.sing>0||this.jy>.25?1:Math.max(m,this.armT);this.arm=oe(this.arm,R,14,t);let P=this.wave||c?Math.sin(e*mt*1.5)*.28:0,N=this.arm;a.aL.rotation.z=-(.42+2.05*N+P),a.wand||(a.aR.rotation.z=.42+2.05*N-P);let L=n===0?Math.sin(e*Math.PI*2)*.5*s:0;a.aL.rotation.x=-L,a.wand||(a.aR.rotation.x=L)}for(let R=0;R<a.feet.length;R++){let P=a.feet[R],N=R?1:-1,L=h+this.jy,O=0,z=0;if(c)O=-.02,z=Math.sin(e*mt*2+R*Math.PI)*.12;else if(n===0){let Q=Math.sin(o*mt+(R?Math.PI:0));O=Math.max(0,Q)*.1,z=Math.cos(o*mt+(R?Math.PI:0))*.1*s}else z=L>.03?N*Math.sin(o*Math.PI)*.09:0,O=-Math.min(.05,L*.2);P.position.set(P.userData.x*(1+this.press*.25),.13+O*1,.04+z),P.rotation.x=-z*2}if(_)for(let R of a.feet)R.visible=!1;else for(let R of a.feet)R.visible=!0;this.happy=Math.max(0,this.happy-t),this.blink-=t;let v=this.happy>0||this.press>.3||!!this.act;a.eyes.visible=!v,a.happy.visible=v,a.eyes.scale.y=this.blink<.12?Math.max(.08,Math.abs(this.blink-.06)/.06):1,this.blink<0&&(this.blink=j(1.8,5));let I=this.sing>0||v||c;a.open.visible=I,a.key!=="pony"&&(a.smile.visible=!I)}};var Nn=1.15,yr=8,De=-4.4,vp=[-2.5,3.35],Tn=7,Ds=document.getElementById("c"),Ti=new Zl({canvas:Ds,antialias:!0,powerPreference:"high-performance"}),Pe=new vs,Ns=qd(Ti,Pe),Qe=new xn(30,4/3,.5,400),ot=new rc,nn=new B,Ve=new B,re=new dn,ls=new Vt,Ps=new da,hc=new ct,zi=1,si=1,ki=1,y={phase:"march",t:0,run:1,S:0,round:0,near:0,lane:[],line:[],pool:[],hidden:[],idle:0,touched:!1,knocks:0,arrive:0,shots:0,bloom:0,time:0,got:0,mood:"day",nextAmb:1,title:1,last:-1,camP:0,zoom:0,shake:0,sun:0},hv=i=>.42*Math.sin(i*.19)+.2*Math.sin(i*.37+2),bi=i=>hv(i+y.S)*(1-y.arrive),ac=i=>-Nn*(i+1),Ba=Xd();Pe.add(tp(Ba));var Gt=new Rs(Yd()),he=new Rs(Zd()),ht=sp();ht.x=0;ht.z=0;ht.sqv=0;ht.s=0;ht.yaw=0;ht.scale=1;Pe.add(Gt.rig.root,he.rig.root,ht.root);Gt.st=he.st="on";he.tyaw=he.yaw=1.12;Gt.tyaw=Gt.yaw=.42;Gt.x=Gt.tx=.4;var oc=["#ff78b0","#5cc3f5","#a583f7","#ffb92e","#5fd0a8","#ff6b6b"],Da=0,yp=new Vt(oc[0]),Ua={},Mp=i=>{if(!Ua[i]){let t=Ua[i]=new Rs(Qd(i));t.rig.root.visible=!1,Pe.add(t.rig.root)}return Ua[i]},wi=new kn(jd(),Ce,30);wi.castShadow=!1;wi.receiveShadow=!0;wi.frustumCulled=!1;Pe.add(wi);var Sp=["#ffa9c9","#ffe2a4","#fff3e2","#ffc58f"].map(i=>new Vt(i)),lc=new Float32Array(64);for(let i=0;i<30;i++)wi.setColorAt(i,Sp[0]);var uu=130,Mr=new kn(np(),Ce,uu),fu=[];Mr.frustumCulled=!1;Mr.receiveShadow=!0;Pe.add(Mr);for(let i=0;i<uu;i++)fu.push({x:j(-20,14),z:i%3?j(-15,-1.5):j(1.5,6.5),a:j(mt),s:j(.7,1.2)}),Mr.setColorAt(i,ls.set(Mi(["#ff8fb8","#ffffff","#ffd23c","#7fd0ff","#c9a2ff","#ffffff"])));var fp=[["#ff9cc8","#ffe07a"],["#ffffff","#ffc62e"],["#c7b0ff","#fff0a8"]].map(([i,t])=>{let e=new kn(ep(i,t),Ce,15);return e.frustumCulled=!1,e.castShadow=!0,Pe.add(e),e}),wr=[],bp=i=>i%5<3?j(3.3,7.4):j(-5.5,-3),wp=i=>i%3?j(-15,-1.5):j(1.5,7.6);for(let i=0;i<45;i++)wr.push({k:i%3,i:i/3|0,x:j(-19,13),z:bp(i),b:0,t:0,v:0,w:j(mt),s:j(.85,1.25)});var Tr=[];[()=>ic("#ffcfe4","#f58dbb",3),()=>Ia("#ff7fb5","#fff6fa"),()=>tu(),()=>sc(4),()=>ic("#d8f5b0","#86c964",5),()=>Ia("#5cc6f2","#f2fbff",1.6),()=>tu("#58c9a0"),()=>sc(9),()=>ic("#e6d6ff","#a98be8",11),()=>Ia("#ffc02e","#fff9e8",2.3),()=>sc(13),()=>Ia("#a97bf5","#f8f2ff",1.8)].forEach((t,e)=>{let n=t();Pe.add(n),Tr.push({m:n,i:e,x:-16+e*3.1,z:e%3===1?j(-6,-4.4):j(-11,-5.5),sq:0,sv:0,r:[1.5,1,.8,.9][e%4],y:[2.4,2.6,1.6,.6][e%4],s:j(.9,1.2),k:e%7,cd:0})});var Tp=[],za=(i,t,e,n,s,r)=>(i.position.set(t,e,n),i.scale.setScalar(s),Pe.add(i),Tp.push({m:i,x:t,par:r,z:n,y:e}),i);za(La("#c9f2b2","#8fdca0",34,9,5,Ba),-30,-2.5,-62,1,.1);za(La("#ffdcea","#ffb3d0",30,8,7,Ba),34,-2.6,-66,1,.1);za(La("#e6fbc8","#a6e59c",26,6,9,Ba),6,-2.4,-50,1,.12);za(eu("#ffe3ef","#ff9fc9","#6d2f14"),-27,-.4,-44,1.5,.14);za(eu("#d9f7e4","#8fdcb8","#b0305c"),-40,-.4,-58,1.9,.1);var du=[[-20,17,0],[-4,21,1],[14,19,2],[-34,23,3],[28,24,4]].map(([i,t,e])=>{let n=nu(3+e*5);return n.position.set(i,t,-58-e*3),n.scale.setScalar(1.9+e%2*.5),Pe.add(n),{m:n,x:i,y:t,sq:0,sv:0,cd:0,s:n.scale.x}}),Fa=new we;Pe.add(Fa);var ka=[];for(let i=0;i<yr;i++){let t=new qe(ip(i),new Li({transparent:!0,opacity:.94,fog:!1,depthWrite:!1}));t.geometry.setDrawRange(0,0),t.visible=!1,t.frustumCulled=!1,Fa.add(t),ka.push({m:t,k:0,on:!1})}var dp=["cookie","straw","choco","cream"],kt,hu=ap(),cs=new we;Pe.add(cs);cs.add(hu);var uc=La("#bdeeb0","#8fdca0",15,4.2,0,Ba);uc.position.set(0,-3.6,-2);cs.add(uc);var Cs=[];function pp(i){kt&&(cs.remove(kt.root),kt.root.traverse(t=>t.geometry&&t.geometry.dispose())),kt=rp(dp[i%dp.length]),kt.root.scale.setScalar(.86),kt.root.position.z=-8,cs.add(kt.root),kt.sq=0,kt.sv=0,kt.open=0,kt.openT=0,kt.rattle=0,Cs=[];for(let t of fc)t.count=0;for(let t of fc)kt.root.add(t)}var ne=null,Ee=new Rs(lp());Pe.add(Ee.rig.root);Ee.rig.root.visible=!1;var as=cp();Pe.add(as);as.visible=!1;as.renderOrder=5;var Is=new qe(new ra(.82,1,48),new Li({color:"#fff6c0",transparent:!0,opacity:.9,depthTest:!1,depthWrite:!1,fog:!1}));Pe.add(Is);Is.visible=!1;Is.renderOrder=4;var Sr=hp(),uv=Sr[10].x-Sr[0].x+1.1,Oa=new we;Pe.add(Oa);Sr.forEach((i,t)=>{Oa.add(i.m),i.i=t,i.y=0,i.v=0,i.rz=0,i.rv=0,i.out=0});var os=new we;Qe.add(os);Pe.add(Qe);os.visible=!1;for(let i=0;i<7;i++){let t=nu(31+i,i%2?"#fff0f8":"#ffffff");t.position.set(i%2*1.4,-4.4+i*1.5,-9-i%3*.3),t.scale.set(2.6,1.5,1.2),os.add(t)}var Ap=Kd(),Ep=90,mp=Ap.map(i=>{let t=new kn(i,Ce,Ep);return t.castShadow=!0,t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(Hl),Pe.add(t),t}),fc=Ap.map(i=>{let t=new kn(i,Ce,48);return t.frustumCulled=!1,t.count=0,t}),ri=[],Fn=[],Rp=new Array(Tn).fill(0),br=new Array(Tn).fill(0);function ai(i,t,e,n,s=0,r=0,a=0,o={}){if(ri.length>190)return null;let l={k:i,st:"air",x:t,y:e,z:n,vx:s,vy:r,vz:a,a:j(mt),b:j(mt),sa:j(-6,6),sb:j(-6,6),s:.2,ts:1,t:0,hits:0,...o};return ri.push(l),l}function dc(i,t=0){return i.st==="fly"||i.st==="pile"||i.st==="shot"?!1:(i.st="fly",i.t=-t,i.fx=i.x,i.fy=i.y,i.fz=i.z,i.d=.55+Math.abs(i.x-ht.x)*.02,!0)}function fv(i){Fn.length<ht.slots.length?(i.st="pile",i.i=Fn.length,Fn.push(i),br[i.k]++,y.got++,ht.sqv-=1.5,ot.sfx("pick"),sn("dot",ht.x,1.5,ht.z,3,hs[i.k],2.2,.09)):(y.got++,i.st="air",i.x=ht.x+j(-.4,.4),i.y=2.1,i.vx=j(-2.6,2.6),i.vy=j(4,6),i.vz=j(1,3),i.over=!0,ht.sqv-=1.2,ot.sfx("pick"))}var hs=ii,dv=nc.map(i=>new Vt(i)),pv=jh.map(i=>new Vt(i));function pu(i,t=1){for(let e=0;e<t;e++)if(!ai(i.kind,i.x,i.y+i.h*.8,i.z,j(-1.2,1.2),j(5,7),j(-.4,1),{auto:j(.35,.6)}))return}var mu=420,gp={star:new Et().add(Bi(1,.3,.5),"#ffffff").build(),heart:new Et().add(Sn(1.7,.25),"#ffffff").build(),dot:new Et().add(rt(.8,.8,.8,10,8),"#ffffff").build(),flake:new Et().add(ke(1.5,.9,.12,.05,1),"#ffffff").build()},Ls={},Cp=new Li({fog:!1,transparent:!0,depthWrite:!1,blending:ma});Cp.onBeforeCompile=i=>{i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vP=position.xy;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <color_fragment>",`#include <color_fragment>
float r2=dot(vP,vP);diffuseColor.rgb*=max(0.,1.-r2)*max(0.,1.-r2)*.4+smoothstep(.06,.0,r2)*.8;`)};{let i=new kn(new Ms(2,2),Cp,mu);i.frustumCulled=!1,i.count=0,i.renderOrder=3,i.setColorAt(0,ls.set("#fff")),Pe.add(i),Ls.glow={m:i,a:[]}}for(let i in gp){let t=new kn(gp[i],new Li({fog:!1}),mu);t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(Hl),t.setColorAt(0,ls.set("#fff")),Pe.add(t),Ls[i]={m:t,a:[]}}function Hn(i,t,e,n,s,r,a,o,l,c,h=-5,f=1.2){let d=Ls[i];d.a.length>=mu&&d.a.shift(),d.a.push({x:t,y:e,z:n,vx:s,vy:r,vz:a,s:o,c:new Vt(l),t:0,l:c,g:h,d:f,a:j(mt),w:j(-7,7),b:j(mt)})}function sn(i,t,e,n,s,r,a=3,o=.12,l=.8,c=-5){for(let h=0;h<s;h++){let f=j(mt),d=j(-1,1),u=Math.sqrt(1-d*d),m=a*j(.5,1.1);Hn(i,t,e,n,Math.cos(f)*u*m,d*m+a*.35,Math.sin(f)*u*m*.7,o*j(.7,1.3),Array.isArray(r)?Mi(r):r,l*j(.7,1.2),c)}}var Gi=["#ff5f8f","#ffb52e","#fff07a","#8fe07c","#6fd0ff","#c39bff","#ffffff"];function gu(i,t,e,n,s=1){let r=i===1?"star":i===5||i===0?"heart":"dot",a=30*s|0;Hn("glow",t,e,n,0,0,0,2.2*s,"#ffe9c0",.3,0);for(let o=0;o<a;o++){let l=o/a*mt,c=8.4*s*j(.95,1.03),h=Math.cos(l)*c,f=Math.sin(l)*c;if(r==="heart")h=Math.sin(l)**3*8.6*s,f=(.95*Math.cos(l)-.36*Math.cos(2*l)-.14*Math.cos(3*l)-.06*Math.cos(4*l)+.1)*8.2*s;else if(r==="star"){let _=.62+.38*Math.abs(o/a*5%1*2-1);h*=_*1.12,f*=_*1.12}let d=j(1.15,1.55),u=j(-.5,.5),m=o%3?hs[i]:"#fff6d8";Hn(r,t,e,n,h,f,u,.21*s,m,d,-1.5,1.9),o%2===0&&Hn("glow",t,e,n-.1,h,f,u,.5*s,hs[i],d*.9,-1.5,1.9)}for(let o=0;o<22*s;o++){let l=j(mt),c=j(1,5)*s;Hn("glow",t,e,n,Math.cos(l)*c,Math.sin(l)*c,0,j(.14,.28),Mi(["#fff3c0","#ffd0e8",hs[i]]),j(.9,1.7),-2,1.7)}ot.sfx("boom"),y.shake=Math.max(y.shake,.12*s)}var ru=$d.map(i=>{let t=new kn(i(),Ce,16);return t.frustumCulled=!1,t.castShadow=!1,t.count=0,t.setColorAt(0,ls.set("#fff")),Pe.add(t),t}),Un=[];function mv(i,t){Un.length>14||Un.push({x:i.x+.3,y:i.h*1.02+.3,z:i.z+.2,c:i.rig.color,k:i.kind,g:t%2,i:t,t:0,vx:j(-.2,.5),ph:j(mt),l:3.4})}function xp(i){for(let t=i.length-1;t>0;t--){let e=Math.random()*(t+1)|0;[i[t],i[e]]=[i[e],i[t]]}return i}var pc=[{f:.98,z:0},{f:.36,z:1},{f:-.5,z:1},{f:0,z:1}];function gv(i){y.pool=i?["cake","bear","ice",...xp($h.filter(t=>!["cake","bear","ice"].includes(t)))]:xp($h.slice()),y.lane=[],y.line=[],y.hidden=[],y.nextIn=0}function cc(i){let t=y.lane.map(r=>r.spot),e=[1,0,2,3].find(r=>!t.includes(r));if(e===void 0||!y.pool.length)return;let n=Mp(y.pool.shift());n.spot=e,n.st="lane",n.rig.root.visible=!0,n.scale=n.tscale=1,n.jy=n.jv=0,n.slot=-1,n.y=0,n.ground=0;let s=Vi();return n.z=n.tz=vp[pc[e].z],n.tx=s.cx+s.hw*pc[e].f,n.x=i?n.tx:s.cx+s.hw+2.2,n.tyaw=-.1,n.yaw=0,n.wave=!0,y.lane.push(n),n}function Vi(){return{cx:Ae.x,hw:Ae.d*Math.tan(Qe.fov*Math.PI/360)*Qe.aspect}}function au(i,t=y.line.length){let e=y.lane.indexOf(i);e>=0&&y.lane.splice(e,1);let n=!i.wasIn;i.wasIn=!0,t=Ct(t,0,y.line.length),y.line.splice(t,0,i),i.st="arc",i.arcT=0,i.arcD=.56,i.ax=i.x,i.ay=i.y+i.jy,i.az=i.z,i.jy=0,i.jv=0,i.wave=!1,i.tyaw=.5,i.happy=.8,xu(),ot.sfx("whoosh"),ot.sfx("voice",i.key),n&&(y.nextIn=Math.max(y.nextIn,y.line.length<3?2.2:3.2),y.title>0&&y.title===1&&(y.title=.999))}function xu(){y.line.forEach((i,t)=>i.slot=t),ot.line=y.line.map(i=>i.key)}function xv(i){let t=y.line.length;if(i.st="line",i.y=0,i.squash(3),ot.sfx("join"),sn("heart",i.x,1.1,i.z+.3,9,["#ff7fae","#ffffff",i.rig.color],3.2,.12),pu(i,2),y.line.forEach((e,n)=>{let s=Math.abs(n-i.slot);s&&Ye(.1*s,()=>{e.st==="line"&&e.jump(3.4)})}),Ye(.12*t+.1,()=>{he.jump(3),ht.sqv-=3}),Gt.happy=.8,Gt.jump(2.4),t>y.peak){y.peak=t,ot.level=t;let e=ka[t-1];e&&!e.on&&(e.on=!0,e.k=0,e.m.visible=!0,e.m.material.color.set(i.rig.band)),t%2===0&&_v()}t>=yr&&y.phase==="march"&&(y.phase="full",y.t=0)}function _v(){for(let i of wr)i.t=1;for(let i of Tr)i.sv+=5;for(let i of du)i.sv+=3;y.zoom=1,y.line.length>=4&&Ns.go("noon",5)}var Na=[],Ye=(i,t)=>Na.push({t:i,f:t});function vv(i){let t=y.phase==="march"||y.phase==="full"?y.line:[...y.line,...y.hidden],e=t.indexOf(i);t.forEach((n,s)=>{let r=Math.abs(s-e);Ye(r*.105,()=>{n.st!=="line"&&n.st!=="plaza"||(n.jump(s===e?6.4:5.2),y.time-n.popT>.8&&(n.popT=y.time,pu(n),ot.sfx("drop",r)))})}),y.run&&Ye(t.length*.105,()=>{he.jump(3.4),ht.sqv-=3})}var yv={cake:"top",pudding:"wobble",bear:"flip",ice:"tall",donut:"roll",cotton:"puff",candy:"top",cookie:"flip",hotcake:"flip",choco:"wobble"};function _p(i){i.do(yv[i.key],i.key==="ice"||i.key==="pudding"||i.key==="candy"?1.1:.8),i.happy=1.2,i.sing=.6,i.tv=7,ot.sfx("voice",i.key),ot.sfx("boing",i.slot%3),sn("star",i.x,i.h*.8,i.z+.4,8,[i.rig.color,"#ffffff","#ffe36b"],3.6,.11),vv(i)}function Pp(){Gt.spin+=mt,Gt.jump(4.4),Gt.happy=1.4,Gt.armT=1,Ye(.7,()=>Gt.armT=0),Da=(Da+1)%oc.length,yp.set(oc[Da]),ot.sfx("magic");let i=_u();sn("star",i.x,i.y,i.z,22,Gi,4.6,.13,1),sn("dot",Gt.x,1,Gt.z,14,[oc[Da],"#ffffff"],3.4,.08);for(let n of wr)Math.random()<.6&&(n.t=1);if(y.time-(y.lastRain||-9)<.5)return;y.lastRain=y.time;let t=5,e=Vi();for(let n=0;n<t;n++)Ye(.1+n*.08,()=>ai(j(Tn)|0,Ft(y.run?ht.x+1:e.cx-4,Gt.x+1.6,(n+j())/t),j(6.5,8),Gt.z*.3+j(-.4,.6),0,-1,0,{auto:2.2}))}function _u(){let i=Gt.rig.wand;return i.updateWorldMatrix(!0,!1),nn.set(0,1.06,0).applyMatrix4(i.matrixWorld)}function Mv(){ht.sqv-=7,he.jump(4.6),he.happy=1,ot.sfx("burst"),sn("star",ht.x,1.7,ht.z,10,Gi,4,.1),Math.random()<.5&&ot.sfx("neigh");let i=Math.min(Fn.length,10);for(let t=0;t<i;t++){let e=Fn.pop();br[e.k]--,y.got--,e.st="air",e.x=ht.x+j(-.5,.5),e.y=1.6+t*.04,e.z=ht.z;let n=y.run?j(.6,-ht.x+.5):j(-7,2);e.vy=j(8.5,11);let s=2*e.vy/13;e.vx=n/s,e.vz=(y.run?j(-.4,.4):j(-6,-2.5))/s,e.hits=0,e.auto=s+.5,e.spill=!0,e.s=1}if(!i)for(let t=0;t<3;t++)ai(j(Tn)|0,ht.x,1.6,ht.z,j(-1,2),j(6,8),0,{auto:.9})}function Ip(i,t){hc.set(i/zi*2-1,1-t/si*2),Ps.setFromCamera(hc,Qe);let e=Ps.intersectObjects([kt.wall,kt.roof,kt.trim],!1),n=e[0],s,r,a=!1,o=Fn.pop();if(o)s=o.k,br[s]--,r=o,r.x=ht.x,r.y=2,r.z=ht.z;else{a=!0,s=y.freeK=((y.freeK||0)+1)%Tn;let l=_u();if(r=ai(s,l.x,l.y,l.z),!r)return;Gt.armT=1,Ye(.25,()=>Gt.armT=0)}if(y.shots++,r.st="shot",r.free=a,r.t=0,r.fx=r.x,r.fy=r.y,r.fz=r.z,ht.sqv-=1.6,r.s=1,n)r.hit=!0,r.p=n.point.clone(),r.n=n.face.normal.clone().transformDirection(n.object.matrixWorld),r.d=.5;else{let l=Ps.ray.origin,c=Ps.ray.direction;if(c.y*40+l.y<.5){let h=-l.y/c.y;r.p=l.clone().addScaledVector(c,Math.min(h,40)),r.ground=!0,r.d=.55}else{let h=(-15-l.z)/c.z;r.p=l.clone().addScaledVector(c,h),r.d=.62}}ot.sfx("whoosh")}function Sv(i){if(i.hit){let t=i.k;nn.copy(i.p),kt.root.worldToLocal(nn),Cs.push({x:nn.x,y:nn.y,z:nn.z,k:t,t:0,R:i.free?2.1:3.3}),kt.sv+=1.6,ot.sfx("splat",y.shots),sn(t===5||t===0?"heart":t===1?"star":"dot",i.p.x,i.p.y,i.p.z+.3,9,[hs[t],"#ffffff"],3.4,.13,.7),sn("star",i.p.x,i.p.y,i.p.z+.3,4,"#fff6c0",2.6,.1);{let e=fc[t],n=Rp[t]++%48;Ve.copy(i.n),re.position.copy(nn).addScaledVector(Ve,.1),re.lookAt(nn.clone().addScaledVector(Ve,2)),re.rotateZ(j(-.4,.4)),re.scale.setScalar(i.free?1.7:2.5),re.updateMatrix(),e.setMatrixAt(n,re.matrix),e.count=Math.max(e.count,n+1),e.instanceMatrix.needsUpdate=!0}i.st="gone"}else if(i.ground){i.st="air",i.x=i.p.x,i.y=.3,i.z=i.p.z,i.vx=j(-1,1),i.vy=5,i.vz=0,i.auto=1.4,ot.sfx("drop");for(let t of y.line)Math.hypot(t.x-i.x,t.z-i.z)<2&&t.jump(5)}else gu(i.k,i.p.x,i.p.y,i.p.z,i.free?.72:1),i.st="gone"}function bv(i){if(Cs.length){for(let[t,e]of[[kt.wall,dv],[kt.roof,pv]]){let n=t.geometry.attributes.position.array,s=t.geometry.attributes.color.array;for(let r of Cs){let a=r.R*(1-(1-Ct(r.t/.5))**3),o=e[r.k],l=1-Math.exp(-14*i);for(let c=0;c<n.length;c+=3){let h=n[c]-r.x,f=n[c+1]-r.y;if(f>a+.3||f<-a-.3||h>a+.3||h<-a-.3)continue;let d=n[c+2]-r.z,u=Math.sqrt(h*h+f*f+d*d)+.2*Math.sin(n[c]*4+r.x)*Math.sin(n[c+1]*4.3+r.y);if(u>a)continue;let m=l*$e(a,a*.72,u);s[c]+=(o.r-s[c])*m,s[c+1]+=(o.g-s[c+1])*m,s[c+2]+=(o.b-s[c+2])*m}}t.geometry.attributes.color.needsUpdate=!0}for(let t of Cs)t.t+=i;Cs=Cs.filter(t=>t.t<.7)}}function Lp(){if(y.phase!=="gate"||kt.openT)return;y.knocks++,kt.rattle=1,ot.sfx("knock"),sn("star",De,2,-6,7,["#ffe36b","#ffffff"],3,.13),kt.sv+=1;for(let t of[...y.line,Gt,he])Math.random()<.5&&t.jump(2.6);for(let t of y.hidden)t.happy=.7,t.jump(2.5);y.knocks>=3?wv():Ye(.32,()=>ot.sfx("giggle",2+y.knocks))}function wv(){kt.openT=1,y.phase="party",y.t=0,Ns.go("night",6),ot.sfx("door"),ot.sfx("cheer"),ot.party=1,ot.level=8;for(let e=0;e<60;e++)Hn(e%3?"flake":"star",De+j(-1,1),j(1,3),-5.6,j(-6,6),j(3,11),j(2,10),j(.1,.17),Mi(Gi),j(1.4,2.6),-6,1);let i=[...Array(Tn).keys()].sort((e,n)=>br[n]-br[e]),t=Fn.length;ne=op(t>=36?4:t>=16?3:2,i.slice(0,3)),ne.z=-7.4,ne.s=.3,ne.sq=0,ne.sv=0,ne.tilt=0,Pe.add(ne.root);for(let e of[...y.line,Gt,he])e.jump(j(5,7),mt),e.happy=1.5;y.hidden.forEach((e,n)=>Ye(.55+n*.3,()=>{e.st="arc",e.arcT=0,e.arcD=.95,e.ax=e.x,e.ay=0,e.az=e.z,e.tx=De+(n?2.4:-2.4),e.tz=3,e.arcH=3.4,e.happy=2,e.tscale=1.22,e.out=!0,ot.sfx("voice",e.key),ot.sfx("giggle",5),sn("heart",e.x,1.6,e.z,12,["#ff7fae","#ffffff"],4,.16)}))}function vu(i){let t=ne.candles[i];if(!t.lit)return;t.lit=!1,y.blown=(y.blown||0)+1,ot.sfx("blow",y.blown-1),t.m.getWorldPosition(nn),nn.y+=.7,sn("dot",nn.x,nn.y,nn.z,8,["#ffffff","#d9d0ff"],1.6,.13,1,1.5);let e=nn.x,n=nn.y,s=nn.z,r=De+(i-1)*3.2*.86*(i===1?0:1),a=i===1?13.2:10.7;for(let o=0;o<26;o++)Ye(o*.022,()=>{let l=o/25,c=l*l*(3-2*l);Hn("star",Ft(e,r,c)+Math.sin(l*9)*.5,Ft(n,a,c),Ft(s,-9,c),0,0,0,.2*(1-l*.3),Mi(["#ffe36b","#fffbe0"]),.7,0)});Ye(.6,()=>{gu(1,r,a+1,-10,.7),kt.sv+=3});for(let o of[...y.line,...y.hidden])Ye(j(.3),()=>o.jump(5));y.blown>=3&&Ye(1,Tv)}function Tv(){y.phase="bloom",y.t=0,y.bloom=1,ot.party=2,ot.sfx("fan"),Ye(.5,()=>ot.sfx("cheer")),kt.sv+=7;for(let i of[...y.line,...y.hidden,Gt,he])i.jump(8,mt*2),i.happy=3;for(let i=0;i<12;i++)Ye(i*.28,()=>gu(i%Tn,De+j(-9.5,9.5),j(8.5,14.5),-15,j(.95,1.45)));for(let i=0;i<26;i++)Ye(.8+i*.06,()=>ai(i%Tn,De+j(-7,7),j(11,14),j(-1,5),0,-1,0,{auto:j(1.8,3)}));for(let i=0;i<110;i++)Ye(i*.025,()=>Hn("flake",De+j(-10,10),j(11,14),j(-4,7),j(-1,1),j(-2,0),0,j(.09,.15),Mi(Gi),j(3,4.4),-2.2,1.6))}var Av=i=>{let t=i%2?1:-1,e=i/2|0;return[De+t*(2.9+e*1.62),-2.1+e*.62]};function Ev(){y.phase="arrive",y.t=0,Ns.go("eve",5),ot.sfx("fan")}function Dp(i){y.phase="march",y.t=0,y.run=1,y.near=0,y.arrive=0,y.knocks=0,y.blown=0,y.bloom=0,y.sun=0,y.shots=0,y.peak=0,y.S=Math.round(y.S/Nn)*Nn+ot.beat%1*Nn,Ee.rig.root.visible=!1,ne&&(Pe.remove(ne.root),ne.root.traverse(t=>t.geometry&&t.geometry.dispose()),ne=null);for(let t of[...y.line,...y.hidden,...y.lane])t.st="off",t.rig.root.visible=!1,t.wasIn=!1,t.out=!1,t.tscale=t.scale=1;ot.party=0,ot.level=0;for(let t of ka)t.on=!1,t.k=0,t.m.visible=!1;if(Rp.fill(0),i?pp(0):(y.round++,pp(y.round)),Gt.tx=.4,Gt.tz=0,Gt.tyaw=.42,he.tyaw=1.12,Gt.tscale=he.tscale=1,ht.scale=1,!i){Gt.x=-1,Gt.z=0,he.x=-4,he.z=0,ht.x=-6,ht.z=0,Ae.x=-1,Ae.d=15.5,Ae.y=4.2,Ae.py=2.2,Ns.go(["day","dawn","noon"][y.round%3],.01);for(let t of Tr)t.x=j(-17,14),t.z=j(-11,-4.4);for(let t of wr)t.x=j(-19,13),t.z=bp(t.i*3+t.k),t.t=0,t.b=0;fu.forEach((t,e)=>{t.x=j(-20,14),t.z=wp(e)})}ri=ri.filter(t=>t.st==="pile"),gv(i),xu(),yu(0,!0),cc(!0),cc(!0),cc(!0)}function Rv(){if(y.phase!=="leave"){y.phase="leave",y.t=0,ot.sfx("sun"),Ee.jump(5),Ee.happy=3;for(let i of[...y.line,...y.hidden,Gt,he])i.wave=!0,i.happy=2,i.jump(5)}}var Ae={x:-1,d:15.5,y:4.2,py:2.2};function yu(i,t){let e=(y.line.length?ac(y.line.length-1):0)-Nn-.35-2-1.35,n=2.95,s=Math.max((n-e)/2,5.2),r=(n+e)/2,a=Qe.aspect,o=Math.tan(Qe.fov*Math.PI/360),l=Math.max(s/(o*a),13.2),c=4.15+(l-15)*.1,h=c-l*.131+Math.max(0,l-15)*.1,f=y.arrive;if(f>0){let g=y.phase==="party"||y.phase==="bloom"||y.phase==="free"||y.phase==="leave",x=Math.max(28.6,9.4/(o*a));x-=g?.5:0;let M=7.7,E=Math.sin(y.time*.16)*(g?.8:.3);r=Ft(r,De+E,f),l=Ft(l,x,f),c=Ft(c,M,f),h=Ft(h,M-x*.088,f)}t&&Object.assign(Ae,{x:r,d:l,y:c,py:h});let d=2.6;Ae.x=oe(Ae.x,r,d,i),Ae.d=oe(Ae.d,l,d,i),Ae.y=oe(Ae.y,c,d,i),Ae.py=oe(Ae.py,h,d,i),y.zoom=oe(y.zoom,0,3,i),y.shake=oe(y.shake,0,6,i);let u=y.shake*Math.sin(y.time*60)*.35;Qe.position.set(Ae.x+.5*(1-f)+Math.sin(y.time*.3)*.12,Ae.y+u,Ae.d-y.zoom*.35),Qe.lookAt(Ae.x,Ae.py+u*.5,0),Qe.updateMatrixWorld();let m=Ns.sun;m.target.position.set(Ae.x,0,-2*f),m.position.set(Ae.x-9,17,13),m.target.updateMatrixWorld()}var Us=new Map;function on(i,t,e){return nn.set(i,t,e).project(Qe),[(nn.x+1)/2*zi,(1-nn.y)/2*si]}var Mu=i=>si/(2*Math.tan(Qe.fov*Math.PI/360)*Math.max(1,Qe.position.z-i));function ou(i,t,e,n=1.12){let s=null,r=1;for(let a of e){if(!a.rig.root.visible||a.st==="arc"||a.st==="in")continue;let[o,l]=on(a.x,a.y+a.jy+a.h*.5,a.z),c=Mu(a.z),h=(i-o)/(a.rig.r*a.scale*c*n+12),f=(t-l)/(a.h*.5*c*n+12),d=h*h+f*f;d<r&&(r=d,s=a)}return s}function _r(i,t,e,n,s,r,a=14){let[o,l]=on(e,n,s);return Math.hypot(i-o,t-l)<r*Mu(s)+a}function Cv(i,t,e){ot.unlock(),y.idle=0,y.touched=!0;let n={x:t,y:e,x0:t,y0:e,t:y.time,mode:"sweep",lx:t,ly:e,ls:y.time};Us.set(i,n);let s=y.arrive>.5,r=[...y.line,...y.lane,...y.hidden];if(y.phase==="leave")return;if(Ee.rig.root.visible&&_r(t,e,Ee.x,Ee.y,Ee.z,1.7,26)){Rv();return}if(ne&&ne.s>.9)for(let l=0;l<3;l++){let c=ne.candles[l];if(c.lit&&(c.m.getWorldPosition(Ve),_r(t,e,Ve.x,Ve.y+.55,Ve.z,.34,20))){vu(l),n.mode="blow";return}}if(Up(t,e))return;let o=ou(t,e,r);if(o){n.mode="press",n.b=o,o.held=!0,o.happy=.6,ot.sfx("pop");return}if(ou(t,e,[Gt],1.05)){Pp(),n.mode="done";return}if(!Fp(t,e,n,40)){if(_r(t,e,ht.x,1.2,ht.z,.95*ht.scale)||ou(t,e,[he])){Mv(),n.mode="done";return}if(y.phase==="gate"){let[l,c]=on(De,3.7,-6),[h,f]=on(De,.1,-6),d=1.45*Mu(-6);if(Math.abs(t-l)<d&&e>c-6&&e<f+14){Lp(),n.mode="done";return}}if(s){n.mode="throw",Ip(t,e),n.ls=y.time;return}if(y.title>0)for(let l of Sr){let[c,h]=Np(l);if(Math.hypot(t-c,e-h)<46){l.v+=4,l.rv+=j(-9,9),ot.sfx("note",l.i%6),sn("star",l.wx,l.wy,.4,6,Gi,2.6,.09),n.mode="letters";return}}for(let l of Tr)if(_r(t,e,l.x,l.y*l.s,l.z,l.r*l.s,6)&&l.m.visible){Pv(l),n.mode="done";return}for(let l of du)if(_r(t,e,l.m.position.x,l.y,l.m.position.z,2.6*l.s*.7,4)){if(l.sv+=6,ot.sfx("boing",2),y.time-l.cd>.8){l.cd=y.time;let c=Vi(),h=c.cx+(t/zi*2-1)*c.hw*.92;for(let f=0;f<4;f++)Ye(f*.09,()=>ai(j(Tn)|0,h+j(-.8,.8),7.5,j(-.2,1.4),0,-1,0,{auto:1.7}))}n.mode="done";return}sn("star",...Su(t,e,1.5),5,Gi,2.2,.08),ot.sfx("note",(1-e/si)*6|0)}}function Pv(i){if(i.sv+=7,ot.sfx("boing",i.i%3),!(y.time-i.cd<.6)){i.cd=y.time;for(let t=0;t<4;t++)ai((i.k+t)%Tn,i.x+j(-.7,.7),i.y*i.s+j(-.3,.4),i.z+.5,j(-.6,1.8)+(y.run?1.5:0),j(3,6),j(2,4)-i.z*.35,{auto:1.5});sn("star",i.x,i.y*i.s,i.z+1,6,Gi,3,.13)}}var Su=(i,t,e)=>{hc.set(i/zi*2-1,1-t/si*2),Ps.setFromCamera(hc,Qe);let n=Ps.ray.origin,s=Ps.ray.direction,r=(e-n.z)/s.z;return[n.x+s.x*r,n.y+s.y*r,e]};function Np(i){return i.m.getWorldPosition(Ve),i.wx=Ve.x,i.wy=Ve.y,on(Ve.x,Ve.y,Ve.z)}function Up(i,t){for(let e of Un){let[n,s]=on(e.x,e.y,e.z);if(Math.hypot(n-i,s-t)<44){Un.splice(Un.indexOf(e),1),ot.sfx("note",e.i%6),sn("star",e.x,e.y,e.z,10,[e.c,"#ffffff"],3,.11);let r=ai(e.k,e.x,e.y,e.z,0,2,0,{s:1});return r&&dc(r,.12),!0}}return!1}function Fp(i,t,e,n=52){let s=0;for(let r of ri)if((r.st==="air"||r.st==="rest")&&r.t>.12){let[a,o]=on(r.x,r.y,r.z);Math.hypot(a-i,o-t)<n&&dc(r,s*.05)&&(s++,sn("dot",r.x,r.y,r.z,3,hs[r.k],2,.07))}return s}function Iv(i,t,e){let n=Us.get(i);if(!n)return;let s=t-n.x,r=e-n.y;n.x=t,n.y=e,y.idle=0;let a=Math.hypot(t-n.x0,e-n.y0);if(n.mode==="press"){let o=n.b;a>26&&(o.st==="line"||o.st==="lane")&&y.phase==="march"?(n.mode="drag",o.held=!1,n.from=o.st==="line"?o.slot:-1,n.from>=0?(y.line.splice(n.from,1),xu()):y.lane.splice(y.lane.indexOf(o),1),o.st="hold",o.jy=o.jv=0,o.ax=o.x,y.gap=-1,ot.sfx("giggle",o.kind),o.sqv+=5,n.vx=0):(n.rub=(n.rub||0)+Math.hypot(s,r),n.rub>60&&(n.rub=0,o.happy=1,o.sv+=s>0?3:-3,ot.sfx("giggle",o.kind),sn("heart",o.x,o.h,o.z+.3,3,"#ff8fb8",1.8,.1)))}if(n.mode==="drag"&&(n.vx=s),n.mode==="sweep"||n.mode==="letters"||n.mode==="done"){n.mode;let o=Math.hypot(t-n.lx,e-n.ly);if(o>16){if(n.lx=t,n.ly=e,Fp(t,e,n),Up(t,e),o>0){let[l,c,h]=Su(t,e,2.4);Hn("star",l,c,h,j(-.4,.4),j(-.2,.6),0,j(.05,.1),Mi(Gi),.6,-1.5)}for(let l of wr)if(!l.t){let[c,h]=on(l.x,.5,l.z);Math.hypot(c-t,h-e)<44&&Lv(l)}if(n.mode==="letters")for(let l of Sr){let[c,h]=Np(l);Math.hypot(t-c,e-h)<44&&Math.abs(l.v)<1&&(l.v+=4,l.rv+=j(-8,8),ot.sfx("note",l.i%6))}}}if((n.mode==="blow"||n.mode==="throw")&&ne&&ne.s>.9)for(let o=0;o<3;o++){let l=ne.candles[o];l.lit&&(l.m.getWorldPosition(Ve),_r(t,e,Ve.x,Ve.y+.55,Ve.z,.3,10)&&vu(o))}n.mode==="throw"&&Math.hypot(t-n.lx,e-n.ly)>34&&y.time-n.ls>.11&&(n.lx=t,n.ly=e,n.ls=y.time,Ip(t,e))}function Lv(i){i.t=1,ot.sfx("note",i.i%5),sn("star",i.x,.8,i.z,4,Gi,2,.08),Math.random()<.4&&ai(j(Tn)|0,i.x,.7,i.z,0,5,0,{auto:.8})}function bu(i,t){let e=Us.get(i);if(!e)return;Us.delete(i);let n=e.b;if(n&&(n.held=!1,e.mode==="press"&&!t&&(n.st==="lane"?y.phase==="march"&&y.line.length<yr?au(n):_p(n):(n.st==="line"||n.st==="plaza")&&_p(n)),e.mode==="drag")){let s=y.gap>=0?y.gap:e.from;y.gap=-1,s>=0&&y.line.length<yr&&y.phase==="march"?(e.from>=0&&(n.wasIn=!0),au(n,s)):e.from>=0?au(n,e.from):(n.st="lane",n.jy=n.y,n.y=0,n.z=n.tz,n.jv=0,y.lane.push(n))}}var Op=i=>{let t=Ds.getBoundingClientRect();return[i.clientX-t.left,i.clientY-t.top]};Ds.addEventListener("pointerdown",i=>{i.preventDefault();try{Ds.setPointerCapture(i.pointerId)}catch{}Cv(i.pointerId,...Op(i))});Ds.addEventListener("pointermove",i=>{i.preventDefault(),Iv(i.pointerId,...Op(i))});Ds.addEventListener("pointerup",i=>{i.preventDefault(),ot.unlock(),bu(i.pointerId,!1)});for(let i of["pointercancel","lostpointercapture"])Ds.addEventListener(i,t=>bu(t.pointerId,i==="pointercancel"));for(let i of["touchstart","touchmove","touchend","gesturestart","gesturechange","contextmenu","dblclick","selectstart"])document.addEventListener(i,t=>{t.preventDefault(),i==="touchend"&&ot.unlock()},{passive:!1});document.addEventListener("visibilitychange",()=>{if(document.hidden){for(let i of[...Us.keys()])bu(i,!0);ot.ctx&&ot.ctx.suspend().catch(()=>{})}else ot.ctx&&(ot.ctx.resume().catch(()=>{}),vr=0)});function Dv(i){let t=(i%8+8)%8,e=y.run>.5;if(e)for(let s=-1;s<y.line.length+2;s++)lc[(s+60)%60]=1;let n=y.line[t];if(n&&(n.st==="line"||n.st==="plaza")&&y.phase!=="arrive"&&(n.sing=.42,n.jump(y.phase==="party"||y.phase==="bloom"?4.4:3.6),(!ot.party||i%2===0)&&mv(n,t)),i%4===3&&y.line.length>=6&&e)for(let s of y.line)s.st==="line"&&(s.spin=mt);if(ot.party){let s=i%8;for(let r of[...y.line,...y.hidden])r.st==="plaza"&&(s===3&&(r.spin=mt),s===7&&r.jump(6.2));s===7&&(Gt.jump(4),he.jump(4)),kt.sv+=s%2?.5:.9,y.bloom&&i%2===0&&(kt.sv+=1.2),ne&&(ne.sv-=.9)}if(i%2===0)for(let s of Tr)y.line.length>=2&&(s.sv+=.4+y.line.length*.12);for(let s of y.lane)s.st==="lane"&&Math.random()<.3&&s.jump(j(3,5));ht.sqv-=.5}function Bp(i,t){y.time+=i,y.t+=i,y.idle+=i;let e=ot.beat;ot.update(t??i);let n=Ct(ot.beat-e,0,1.2),s=Math.floor(ot.beat);s!==y.last&&(y.last=s,Dv(s));for(let p=Na.length-1;p>=0;p--)if((Na[p].t-=i)<=0){let v=Na[p].f;Na.splice(p,1),v()}Ns.update(i);let r=y.line.length,a=n*Nn*y.run;y.S+=a;let o=0;if(y.phase==="march"&&(y.nextIn-=i,y.nextIn<=0&&y.lane.length<3&&y.pool.length&&r+y.lane.length<10&&(cc(!1),y.nextIn=3),y.nextAmb-=i,y.nextAmb<0&&y.touched)){y.nextAmb=j(1.3,2.6);let p=Vi();ai(j(Tn)|0,p.cx+p.hw+1,.17,Math.random()<.6?j(1.3,2.3):j(3.2,4.2),0,0,0,{st:"rest",s:1})}if(y.phase==="full"&&y.t>4.1&&Ev(),y.phase==="arrive"){let p=$e(0,5.2,y.t);if(y.near=p,o=a*1.1*Math.sin(p*Math.PI),y.arrive=$e(1.4,5.4,y.t),y.t>4.9&&(y.run=oe(y.run,0,5,i)),y.t>3.4&&!y.seated){y.seated=!0;for(let v of[...y.lane])v.st="run",y.hidden.push(v),v.wave=!0,v.tscale=1;for(;y.hidden.length<2&&y.pool.length;){let v=Mp(y.pool.shift());v.rig.root.visible=!0,v.x=Vi().cx+Vi().hw+2,v.z=1,v.y=0,v.st="run",v.scale=v.tscale=1,v.jy=v.jv=0,y.hidden.push(v)}y.lane=[],y.hidden.forEach((v,I)=>{v.tx=De+(I%2?.75:-.75),v.tz=-5,v.tyaw=0,v.go=3.2})}y.t>5.6&&(y.phase="greet",y.t=0,y.run=0)}if(y.phase==="greet"){if(y.run=0,y.t>.9&&!y.slip){y.slip=!0,kt.openT=.62,ot.sfx("drop");for(let p of y.hidden)p.jump(4.5),p.happy=1;ot.sfx("giggle",4)}if(y.t>1.6&&y.slip===!0&&(y.slip=2,y.hidden.forEach((p,v)=>{p.tz=-7.5,p.tx=De+(v%2?.5:-.5),p.tyaw=0,p.go=5})),y.t>2.9&&y.slip===2&&(y.slip=3,kt.openT=0,Ye(.35,()=>{ot.sfx("knock"),kt.rattle=.7,kt.sv+=1.5})),y.t>3.6){for(let p of y.hidden)p.st="in";y.phase="gate",y.t=0,y.idle=2}}if(y.phase==="gate"&&(Math.floor(y.t/3.2)!==y.tk&&(y.tk=Math.floor(y.t/3.2),y.tk&&(ot.sfx("inside"),kt.rattle=.55,Ye(.5,()=>ot.sfx("giggle",5)))),y.idle>24&&(y.idle=12,Pp(),Lp())),y.phase==="party"&&ne&&(ne.z=oe(ne.z,.1,1.7,i),ne.s=oe(ne.s,1.32,1.9,i)),y.phase==="party"&&y.idle>30&&y.t>45){let p=ne.candles.findIndex(v=>v.lit);p>=0&&(vu(p),y.idle=24)}if(y.phase==="bloom"&&y.t>7&&(y.phase="free",y.t=0,Ee.rig.root.visible=!0,Ee.st="on",Ee.x=De-11.9,Ee.y=-3,Ee.z=-13,Ee.scale=Ee.tscale=1.45,Ee.tyaw=Ee.yaw=.25),(y.phase==="free"||y.phase==="leave")&&(Ee.y=oe(Ee.y,y.phase==="leave"?11:7.6,y.phase==="leave"?1.6:1.5,i)),y.phase==="leave"){y.t>.5&&Ns.go("dawn",1.4),os.visible=!0;let p=Ft(-24,24,$e(1.1,3.1,y.t));os.position.x=y.t<1.1?-40:p<-1?Math.min(0,p):p,y.t>2.1&&!y.swapped&&(y.swapped=!0,Dp(!1),y.phase="leave2",y.t=2.1)}y.phase==="leave2"&&(os.visible=!0,os.position.x=Ft(0,34,$e(2.25,3.4,y.t)),y.t>3.4&&(os.visible=!1,y.swapped=!1,y.phase="march",y.t=0)),y.phase==="march"&&y.seated&&(y.seated=!1,y.slip=!1,y.tk=0);let l=r/yr*(y.arrive||y.phase!=="arrive",1);y.camP=oe(y.camP,y.phase==="march"||y.phase==="full"||y.phase==="leave2"?l:1,1.4,i);let c=y.near=y.phase==="march"||y.phase==="full"||y.phase==="leave2"?0:y.phase==="arrive"?y.near:1,h=y.camP,f=Ft(Ft(Ae.x+11.5,Ae.x+7.5,h),De,c),d=Ft(Ft(-74,-50,h),0,1-(1-c)**1.6),u=Ft(Ft(.72,.92,h),1,c);cs.position.set(f,Ft(1.1,0,$e(.5,1,c)),d),cs.scale.setScalar(u),uc.visible=c<.9,uc.position.y=Ft(-3.6,-6,c),hu.visible=c>.05,hu.position.y=-cs.position.y/u,kt.sv+=(-kt.sq*120-kt.sv*7)*i,kt.sq+=kt.sv*i;let m=kt.sq*.02+(y.bloom?Math.abs(Math.sin(ot.beat*Math.PI))*.035:0);kt.root.scale.set(.86*(1-m*.5),.86*(1+m),.86),kt.root.rotation.z=y.bloom?Math.sin(ot.beat*Math.PI)*.014:0,kt.rattle=Math.max(0,kt.rattle-i*2.4),kt.open=oe(kt.open,kt.openT>0?kt.openT:kt.openT+(y.phase==="gate"?y.knocks*.07:0),kt.openT===1?5:9,i);let _=Math.sin(y.time*55)*kt.rattle*.06;kt.doors[0].rotation.y=-kt.open*1.95+_,kt.doors[1].rotation.y=kt.open*1.95-_,kt.room.visible=c>.5,bv(i),Fa.position.set(Ft(f-3,De,c),Ft(-4.2,-3,c),-92),Fa.scale.setScalar(Ft(1,1.95,c)),Fa.scale.x*=Ft(1,1.05,c),ka.forEach((p,v)=>{p.on&&p.k<1&&(p.k=Math.min(1,p.k+i*.62),p.m.geometry.setDrawRange(0,Math.floor($e(0,1,p.k)*90)*48)),p.on&&(p.m.material.opacity=.72+.16*Math.sin(ot.beat*Math.PI+v*.5)+(p.k<1?.1:0))});let g=y.S/Nn,x=g-Math.floor(g),M=Math.floor(g),E=Vi(),T=Math.floor((E.cx-E.hw-2)/Nn);for(let p=0;p<30;p++){let v=(T+p-x+1)*Nn,I=((M+T+p+1)%4+4)%4,R=bi(v),P=1;if(c>0){let z=Math.hypot(v-f,R-d);P=Ct((z-9.4)/1.4)*(1-$e(.55,.85,c))}let N=Math.round(-v/Nn),L=y.run>.5&&N>=-1&&N<58?lc[(N+59)%60]:0,O=N>=0&&N<=r+3?1:0;re.position.set(v,.02-L*O*.055-(1-P)*.4,R),re.rotation.set(0,-Math.atan((bi(v+.1)-bi(v-.1))/.2)*.9,0),re.scale.set(P||1e-4,P||1e-4,P||1e-4),re.updateMatrix(),wi.setMatrixAt(p,re.matrix),ls.copy(Sp[I]),O&&ls.lerp(Nv,L*.55),wi.setColorAt(p,ls)}for(let p=0;p<60;p++)lc[p]=Math.max(0,lc[p]-i*3.2);wi.instanceMatrix.needsUpdate=!0,wi.instanceColor.needsUpdate=!0,wi.visible=c<.86;let A=(p,v)=>{let I=E.hw*(Ae.d-p.z)/Ae.d+v;return p.x-=a,p.z+=o,p.x<E.cx-I?(p.x+=I*2,!0):(p.x>E.cx+I+1&&(p.x-=I*2),!1)},w=p=>c>0?Ct((Math.hypot(p.x-f,p.z-d)-10)/2)*(p.z>5.5&&c>.3?0:1)*(p.z>d-12&&Math.abs(p.x-f)<9&&c>.6?0:1):1;for(let p=0;p<uu;p++){let v=fu[p];A(v,1)&&!o&&(v.z=wp(p)),v.z>9&&(v.z-=24),re.position.set(v.x,.035,v.z),re.rotation.set(0,v.a,0),re.scale.setScalar(v.s*w(v)+1e-4),re.updateMatrix(),Mr.setMatrixAt(p,re.matrix)}Mr.instanceMatrix.needsUpdate=!0;for(let p of wr){A(p,1)&&(p.t=0,p.b=0),p.z>9&&(p.z-=22),p.v+=((p.t-p.b)*120-p.v*11)*i,p.b+=p.v*i;let v=p.s*(.5+p.b*.62)*w(p);re.position.set(p.x,0,p.z),re.rotation.set(0,Math.sin(p.w)*.3+p.b*0,Math.sin(ot.beat*Math.PI+p.w)*(.06+r*.012)),re.scale.set(v+1e-4,v*(1+Math.sin(ot.beat*mt)*.03)+1e-4,v+1e-4),re.updateMatrix(),fp[p.k].setMatrixAt(p.i,re.matrix)}for(let p of fp)p.instanceMatrix.needsUpdate=!0;for(let p of Tr){A(p,2.4)&&!o&&(p.z=j(-11.5,-4.4),p.s=j(.9,1.22)),p.z>8&&(p.z=-26),p.sv+=(-p.sq*110-p.sv*5)*i,p.sq+=p.sv*i;let v=w(p);p.m.visible=v>.01;let I=p.sq*.055;p.m.position.set(p.x,0,p.z),p.m.scale.set(p.s*v*(1-I*.5),p.s*v*(1+I),p.s*v*(1-I*.5)),p.m.rotation.z=Math.sin(ot.beat*Math.PI+p.i)*.02*Math.min(4,r)*.5}for(let p of Tp)p.x-=a*p.par,p.x<-62&&(p.x+=118),p.m.position.x=p.x+Ae.x+5,p.par<.125?p.m.position.y=p.y:p.m.position.y=p.y-c*0,p.m.visible=!(c>.4&&Math.abs(p.m.position.x-De)<13&&p.z>-60);for(let p of du){p.x-=i*.12+a*.02,p.x<-52&&(p.x+=100),p.sv+=(-p.sq*80-p.sv*4)*i,p.sq+=p.sv*i;let v=p.sq*.05;p.m.position.x=p.x+Ae.x,p.m.scale.set(p.s*(1-v),p.s*(1+v),p.s)}if(y.title>0){y.title<1&&(y.title=Math.max(0,y.title-i*.55));let p=Math.min(E.hw*1.66,13.5),v=p/uv;Oa.position.set(E.cx+.15,Ae.py+Ae.d*Math.tan(Qe.fov*Math.PI/360)*.67,0),Oa.scale.setScalar(v);for(let I of Sr){I.v+=(-I.y*90-I.v*6)*i,I.y+=I.v*i,I.rv+=(-I.rz*70-I.rv*5)*i,I.rz+=I.rv*i;let R=y.title<1?$e(0,.35,(1-y.title)*1.35-I.i*.06):0;I.m.position.set(I.x,I.y*.12+Math.sin(ot.beat*Math.PI-I.i*.55)*.05+R*5,0),I.m.rotation.set(0,Math.sin(ot.beat*Math.PI*.5-I.i*.4)*.1,I.rz*.3+R*1.4+Math.sin(I.i*2.1)*.06)}y.title<=0&&Pe.remove(Oa)}Uv(i,r,c),Fv(i,a),Ov(i,a),Bv(i),yu(i)}var Nv=new Vt("#fffbe0");function Uv(i,t,e){let n=y.phase==="greet"||y.phase==="gate"||y.phase==="party"||y.phase==="bloom"||y.phase==="free"||y.phase==="leave"||y.phase==="arrive"&&y.t>3.4,s=ot.beat,r=ot.party?4:Math.min(3,t>>1),a=Nn,o=ot.party&&y.t>2.6||y.phase==="bloom"||y.phase==="free"||y.phase==="leave";o?y.ringA=(y.ringA||0)+i*.21:y.ringA=0;for(let u of y.line){if(u.st==="arc"){u.arcT+=i/u.arcD;let m=Ct(u.arcT),_=ac(u.slot),g=bi(_);u.x=Ft(u.ax,_,m),u.z=Ft(u.az,g,m),u.y=Ft(u.ay,0,m)+Math.sin(m*Math.PI)*(u.arcH||2.1),u.yaw+=i*9,u.ground=.12*m,m>=1&&(u.yaw=.5,xv(u))}else if(u.st==="line"&&!n){let m=u.slot;y.gap>=0&&m>=y.gap&&m++,u.tx=ac(m),u.x=oe(u.x,u.tx,9,i),u.z=bi(u.x),u.ground=.12,u.tyaw=.5}else if(n){u.st!=="plaza"&&(u.st="plaza",u.go=3);let m,_;if(o){let g=y.line.length+y.hidden.length,x=u.slot/g*mt+Math.PI+y.ringA;m=De+Math.sin(x)*7,_=.7+Math.cos(x)*2.75,u.tyaw=.5*Math.cos(x)}else[m,_]=Av(u.slot),u.tyaw=(De-m)*.035;u.tscale=1.22,u.x=oe(u.x,m,o?2.2:3,i),u.z=oe(u.z,_,o?2.2:3,i),u.ground=oe(u.ground,.1,5,i),u.wave=y.phase==="greet"||y.phase==="leave"}u.update(i,s,n&&!ot.party?1:r,n?0:1,a)}y.hidden.forEach((u,m)=>{if(u.st==="run"||u.st==="in"){let _=u.tx-u.x,g=u.tz-u.z,x=Math.hypot(_,g),M=Math.min(x,(u.st==="in"?4:5.6)*i);x>.01&&(u.x+=_/x*M,u.z+=g/x*M),x>.5&&u.st==="run"?u.tyaw=Math.atan2(_,g)*.6:u.tyaw=0,u.ground=.1,u.wave=!0}else if(u.st==="arc"){u.arcT+=i/u.arcD;let _=Ct(u.arcT);u.x=Ft(u.ax,u.tx,_),u.z=Ft(u.az,u.tz,_),u.y=Math.sin(_*Math.PI)*u.arcH,u.yaw+=i*8,_>=1&&(u.st="plaza",u.y=0,u.squash(4),u.yaw=0)}else if(u.st==="plaza"){let _=u.tx,g=u.tz;if(o){let x=y.line.length+y.hidden.length,M=(y.line.length+m)/x*mt+Math.PI+y.ringA;_=De+Math.sin(M)*7,g=.7+Math.cos(M)*2.75,u.tyaw=.5*Math.cos(M)}u.x=oe(u.x,_,2.2,i),u.z=oe(u.z,g,2.2,i)}u.update(i,s,u.st==="run"?0:ot.party?4:1,u.st==="run"?1:0,a)});for(let u of y.lane){let m=Vi();u.tx=m.cx+m.hw*pc[u.spot].f,u.tz=vp[pc[u.spot].z];let _=u.tx-u.x;u.x+=Ct(_,-4.6*i,4.6*i),u.z=oe(u.z,u.tz,5,i),u.y=0,u.ground=0,u.tyaw=Math.abs(_)>.6?_>0?.9:-.9:Math.sin(y.time*.7+u.phase)*.15+.12,u.wave=Math.abs(_)<.6,u.armT=u.wave?.82:0,u.update(i,s,Math.abs(_)>.6?0:1,0,a)}for(let u of Us.values())if(u.mode==="drag"){let m=u.b,[_,g]=Su(u.x,u.y+40,1.7);m.x=oe(m.x,_,18,i),m.y=oe(m.y,Math.max(.15,g-m.h*.72),18,i),m.z=oe(m.z,1.7,12,i),m.ground=0,m.sv+=Ct(-u.vx*.22,-4,4),m.swing=Ct(m.swing,-.55,.55),u.vx*=.6,m.tyaw=0;let[,x]=on(0,.5,0),M=g>4.6&&u.y<si*.22;y.gap=!M&&m.x<2.4&&y.line.length<yr?Ct(Math.round(-m.x/Nn-.6),0,y.line.length):-1,m.update(i,s,0,0,a)}n?(Gt.tx=De-(ot.party?3.5:.25),Gt.tz=6.3,Gt.tyaw=ot.party?.22:.05,he.tx=De+5.5,he.tz=6.4,he.tyaw=.55,ht.tx=De+3.3,ht.tz=6.9,Gt.tscale=1.12,he.tscale=1.12):(Gt.tz=bi(.4),he.tx=ac(y.line.length+(y.gap>=0?1:0))-.35,he.tz=bi(he.tx),he.tyaw=1.12,ht.tx=he.tx-2,ht.tz=bi(ht.tx));let l=n?2.6:5;Gt.x=oe(Gt.x,Gt.tx,l,i),Gt.z=oe(Gt.z,Gt.tz,l,i),he.x=oe(he.x,he.tx,l,i),he.z=oe(he.z,he.tz,l,i);let c=ht.x;ht.x=oe(ht.x,ht.tx,l,i),ht.z=oe(ht.z,ht.tz,l,i),Gt.ground=he.ground=.12,Gt.sing=Math.max(0,Gt.sing);let h=n?ot.party?2:0:Math.min(1,r);Gt.update(i,s,h,n?0:1,a),he.update(i,s,ot.party?1:0,n?0:1,a);{let u=Gt.rig,m=Gt.armT||Math.max(0,.62+Math.sin(s*Math.PI)*.22);y.wa=oe(y.wa??.6,m,12,i),u.aR.rotation.z=.5+1.75*y.wa,u.aR.rotation.x=-.5,u.wand.rotation.z=-u.aR.rotation.z-.78+Math.sin(s*Math.PI)*.16,u.wand.rotation.x=.5,u.dressMat.color.lerp(yp,1-Math.exp(-6*i)),u.head.rotation.y=-.16+Math.sin(y.time*.9)*.1,u.head.rotation.z=Math.sin(s*Math.PI)*.05;for(let _ of u.tails)_.rotation.z=_.userData.g*(.2+Gt.jy*.16+Math.abs(Gt.sq)*.5)+Math.sin(s*Math.PI-.7)*.09,_.rotation.x=Math.sin(s*mt-.5)*.05;if(Math.random()<i*5){let _=_u();Hn("glow",_.x,_.y,_.z,0,0,0,.36,"#ffcf5a",.35,0),Hn("star",_.x,_.y,_.z,j(-.5,.1)-1*y.run,j(-.3,.5),0,j(.05,.09),Mi(["#ffe36b","#ffffff","#ffb3d1"]),.7,-1)}}{let u=he.rig,m=s*mt,_=n?.22:1;u.legs.forEach((g,x)=>g.rotation.x=Math.sin(m+(x===0||x===3?0:Math.PI))*.42*_),u.head.rotation.y=-.42+Math.sin(y.time*.8+1)*.12,u.head.rotation.x=Math.sin(m)*.06,u.tail.rotation.x=.1+Math.sin(m)*.16,u.tail.rotation.y=Math.sin(m*.5)*.2}ht.sqv+=(-ht.s*190-ht.sqv*11)*i,ht.s=Ct(ht.s+ht.sqv*i,-.3,.3),ht.scale=oe(ht.scale,n?1.15:1,4,i);let f=n?0:Math.abs(Math.sin(s*Math.PI))*.02;ht.root.position.set(ht.x,.12+f,ht.z),ht.root.scale.setScalar(ht.scale),ht.yawT=n?.06:-Math.atan((bi(ht.x+.2)-bi(ht.x-.2))/.4),ht.yaw=oe(ht.yaw,ht.yawT,6,i),ht.root.rotation.y=ht.yaw,ht.sq.scale.set(1-ht.s*.4,1+ht.s,1-ht.s*.4);let d=(y.run?i/wn*Nn*y.run:0)+(ht.x-c);for(let u of ht.wheels)u.rotation.z-=d/.34;if(ne){ne.sv+=(-ne.sq*150-ne.sv*8)*i,ne.sq+=ne.sv*i;let u=ne.s;ne.root.position.set(De,.1,ne.z),ne.root.scale.set(u*(1-ne.sq*.025),u*(1+ne.sq*.05),u*(1-ne.sq*.025)),ne.root.rotation.y=Math.sin(y.time*.5)*.16;for(let[m,_]of ne.candles.entries())_.f.visible=_.lit,_.lit&&_.f.scale.set(1+Math.sin(y.time*17+m)*.12,1+Math.sin(y.time*23+m*2)*.18,1)}if(Ee.rig.root.visible){Ee.update(i,s,0,0,0);let u=Ee.rig.sq;u.rotation.z=Math.sin(s*Math.PI*.5)*.1,Ee.rig.smile.visible=!Ee.rig.open.visible}}function Fv(i,t){let e=new Array(Tn).fill(0),s=y.arrive>.3?[...y.line,...y.hidden,Gt,he]:[...y.line,Gt,he];ht.root.updateMatrixWorld();for(let r of ri){if(r.t+=i,r.s=oe(r.s,r.ts,10,i),r.st==="air"){if(r.vy-=13*i,r.x+=r.vx*i-t*.35,r.y+=r.vy*i,r.z+=r.vz*i,r.a+=r.sa*i,r.b+=r.sb*i,r.vy<0&&r.hits<3&&!r.over){for(let o of s)if(o.st!=="arc"&&Math.abs(r.x-o.x)<.55*o.scale&&Math.abs(r.z-o.z)<.8&&r.y<o.y+o.ground+o.jy+o.h+.1&&r.y>o.h*.6){r.vy=5.4,r.vx=j(-1.4,1.4),r.hits++,o.squash(2.2),o.happy=.7,ot.sfx("boing",r.k%3),sn("dot",r.x,r.y,r.z,4,hs[r.k],2,.07),o.kind!==void 0&&y.time-o.popT>.5&&(o.popT=y.time,Ye(.08,()=>{o.jump(4),pu(o)})),r.auto=Math.min(r.auto??9,r.t+.45);break}}r.y<.17&&(r.y=.17,r.over?r.st="gone":r.vy<-2.2?(r.vy*=-.48,r.vx*=.7,r.vz*=.6,ot.sfx("drop",r.k)):(r.vy=0,r.vx*=.4,r.vz*=.4,r.st="rest"))}else if(r.st==="rest"){if(r.x-=t,r.y=.17+Math.abs(Math.sin(ot.beat*Math.PI+r.a))*.06,r.b+=i*1.2,y.run&&Math.abs(r.z)<1.1&&r.x<.3&&r.t>.3){for(let o of y.line)if(Math.abs(o.x-r.x)<.4){o.happy=.4,dc(r);break}}r.x<Ae.x-Vi().hw-2.5&&(r.st="gone")}if(r.auto&&r.t>r.auto&&(r.st==="air"||r.st==="rest")&&dc(r),r.st==="fly"){let o=r.t/r.d;if(o>0){let l=Ct(o),c=l*l*(3-2*l),h=1.35+Fn.length*.008;r.x=Ft(r.fx,ht.x,c),r.z=Ft(r.fz,ht.z,c),r.y=Ft(r.fy,h,c)+Math.sin(l*Math.PI)*(1.5+Math.abs(r.fx-ht.x)*.12),r.a+=i*9,r.b+=i*7,l>=1&&fv(r)}}if(r.st==="shot"){r.t+=0;let o=Ct(r.t/r.d),l=1-(1-o)**1.6;r.x=Ft(r.fx,r.p.x,l),r.y=Ft(r.fy,r.p.y,l)+Math.sin(o*Math.PI)*(r.hit||r.ground?2.2:0),r.z=Ft(r.fz,r.p.z,l),r.a+=i*14,r.s=Ft(1,r.free?1.7:2.4,o),Math.random()<.7&&Hn(r.k===1?"star":"dot",r.x,r.y,r.z,0,0,0,.1,Mi([hs[r.k],"#ffffff"]),.4,-1),o>=1&&Sv(r)}if(r.st==="gone")continue;let a=e[r.k];if(!(a>=Ep)){if(e[r.k]++,r.st==="pile"){let o=ht.slots[Math.min(Fn.indexOf(r),ht.slots.length-1)];re.position.set(o[0],o[1]*(1+ht.s)+(ht.sqv<0?-ht.sqv*.006*o[1]:0),o[2]),re.rotation.set(o[3],o[4],0),re.scale.setScalar(oe(r.s,1,1,0)),re.updateMatrix(),re.matrix.premultiply(ht.root.matrixWorld)}else re.position.set(r.x,r.y,r.z),re.rotation.set(r.st==="rest"?.1:r.a,r.b,0),re.scale.setScalar(r.s*(r.st==="rest"?1.35:1.15)),re.updateMatrix();mp[r.k].setMatrixAt(a,re.matrix)}}ri.some(r=>r.st==="gone")&&(ri=ri.filter(r=>r.st!=="gone")),mp.forEach((r,a)=>{r.count=e[a],r.instanceMatrix.needsUpdate=!0,r.visible=e[a]>0})}function Ov(i,t){for(let n in Ls){let{m:s}=Ls[n],r=Ls[n].a;for(let a of r){a.t+=i;let o=Math.exp(-a.d*i);a.vx*=o,a.vz*=o,a.vy=a.vy*o+a.g*i,a.x+=a.vx*i-t*.3,a.y+=a.vy*i,a.z+=a.vz*i,a.a+=a.w*i}r=Ls[n].a=r.filter(a=>a.t<a.l&&a.y>-.5),s.count=r.length,s.visible=r.length>0,r.forEach((a,o)=>{let l=a.s*Math.min(1,a.t*14)*$e(0,.35,1-a.t/a.l);re.position.set(a.x,a.y,a.z),n==="flake"?re.rotation.set(a.a,a.b,a.a*.7):n==="glow"?re.quaternion.copy(Qe.quaternion):re.rotation.set(0,n==="dot"?0:Math.sin(a.a)*.6,n==="heart"?Math.sin(a.a)*.3:a.a*.4),re.scale.setScalar(l+1e-4),re.updateMatrix(),s.setMatrixAt(o,re.matrix),s.setColorAt(o,a.c)}),r.length&&(s.instanceMatrix.needsUpdate=!0,s.instanceColor.needsUpdate=!0)}let e=[0,0];for(let n of Un){n.t+=i,n.x+=(n.vx-y.run*.5)*i,n.y+=(1.05-n.t*.12)*i;let s=Math.min(1,n.t*5)*$e(0,.25,1-n.t/n.l)*(y.arrive>.5?1.5:1.15),r=e[n.g]++;re.position.set(n.x+Math.sin(n.t*2.4+n.ph)*.22,n.y,n.z),re.rotation.set(0,Math.sin(n.t*2+n.ph)*.5,Math.sin(n.t*3+n.ph)*.22),re.scale.setScalar(s+1e-4),re.updateMatrix(),ru[n.g].setMatrixAt(r,re.matrix),ru[n.g].setColorAt(r,ls.set(n.c))}Un=Un.filter(n=>n.t<n.l),ru.forEach((n,s)=>{n.count=e[s],n.visible=e[s]>0,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0})}function Bv(i){let t=null,e=y.touched?5:1.6;if(y.idle>e&&!Us.size)if(y.phase==="march"){let h=y.lane.find(f=>f.st==="lane"&&Math.abs(f.tx-f.x)<.7&&f.spot===0)||y.lane.find(f=>Math.abs(f.tx-f.x)<.7);h&&(t=[h.x,h.h*.55,h.z+.7,.9])}else if(y.phase==="gate")t=[De,1.9,-5.7,1.5];else if(y.phase==="party"&&ne&&y.t>5)if(y.shots<6){let h=Math.floor(y.time/2.4)%3;t=[De+[-4.6,4.4,-2.7][h],[2.8,6.2,7.6][h],-6,1.5]}else{let h=ne.candles.find(f=>f.lit);h&&(h.m.getWorldPosition(Ve),t=[Ve.x,Ve.y+.5,Ve.z+.4,.9])}else y.phase==="free"&&(t=[Ee.x,Ee.y,Ee.z+1.6,1.7]);if(y.ha=oe(y.ha||0,t?1:0,9,i),t&&(y.ht=t),as.visible=Is.visible=y.ha>.02,!as.visible||!y.ht)return;let[n,s,r,a]=y.ht,o=y.time*.95%1,l=o<.28?Math.sin(o/.28*Math.PI):0;as.position.set(n+.28*a,s-.32*a-l*-.12*a,r+.5-l*.25),as.rotation.set(-.35-l*.35,0,.32),as.scale.setScalar(a*.92*y.ha*(1-l*.08)),Is.position.set(n,s,r+.2);let c=o>.14?(o-.14)/.86:0;Is.scale.setScalar(a*(.25+c*.75)*y.ha+.001),Is.material.opacity=(1-c)*.95}function wu(){zi=innerWidth,si=innerHeight;let i=Math.min(devicePixelRatio||1,2),t=Math.sqrt(39e5/(zi*si));y.maxD=Math.min(i,Math.max(1,t)),ki=Math.min(ki===1?y.maxD:ki,y.maxD),Ti.setPixelRatio(ki),Ti.setSize(zi,si,!1),Qe.aspect=zi/si,Qe.updateProjectionMatrix()}addEventListener("resize",wu);addEventListener("orientationchange",()=>setTimeout(wu,250));var vr=0,lu=0,cu=0;function zp(i){if(requestAnimationFrame(zp),document.hidden||y.stop){vr=0;return}let t=vr?Math.min(.5,(i-vr)/1e3):1/60;vr=i,Bp(Math.min(t,.05),t),Ti.render(Pe,Qe),lu+=t,++cu===50&&(lu/cu*1e3>21&&ki>1&&y.time>2&&(ki=Math.max(1,ki*.86),Ti.setPixelRatio(ki),Ti.setSize(zi,si,!1)),lu=0,cu=0)}wu();Dp(!0);for(;Fn.length<14;){let i=ai(Fn.length%Tn,0,1,0,0,0,0,{s:1});i.st="pile",Fn.push(i),br[i.k]++}y.got=14;yu(0,!0);window.__game={state:()=>({phase:y.phase,t:+y.t.toFixed(2),line:y.line.map(i=>i.key),lane:y.lane.map(i=>i.key),hidden:y.hidden.map(i=>i.key),pool:y.pool.slice(),pile:Fn.length,got:y.got,level:ot.level,party:ot.party,bands:ka.filter(i=>i.on).length,knocks:y.knocks,shots:y.shots,blown:y.blown||0,stuck:fc.reduce((i,t)=>i+t.count,0),round:y.round,dress:Da,notes:Un.length,sweets:ri.length,beat:+ot.beat.toFixed(2),dpr:ki,calls:Ti.info.render.calls,tris:Ti.info.render.triangles,audio:ot.ctx?ot.ctx.state:"none"}),where:i=>{let t={princess:()=>on(Gt.x,1.2,Gt.z),wagon:()=>on(ht.x,1.2,ht.z),pony:()=>on(he.x,1,he.z),door:()=>on(De,1.8,-6),sun:()=>on(Ee.x,Ee.y,Ee.z),candle:()=>{let n=ne&&ne.candles.find(s=>s.lit);return n?(n.m.getWorldPosition(Ve),on(Ve.x,Ve.y+.55,Ve.z)):null},note:()=>Un[0]&&on(Un[0].x,Un[0].y,Un[0].z),sweet:()=>{let n=ri.find(s=>s.st==="rest");return n&&on(n.x,n.y,n.z)}};if(t[i])return t[i]();let e=Ua[i];return e&&e.rig.root.visible?on(e.x,e.y+e.jy+e.h*.5,e.z):null},castleColor:()=>{let i=kt.wall.geometry.attributes.color.array,t=kt.wall.userData.base,e=0;for(let n=0;n<i.length;n+=3)Math.abs(i[n]-t[n])+Math.abs(i[n+1]-t[n+1])+Math.abs(i[n+2]-t[n+2])>.1&&e++;return e/(i.length/3)},scene:Pe,buds:Ua,advance(i,t=1/60,e=!0){for(let n=0;n<i;n+=t)Bp(t);e&&Ti.render(Pe,Qe)},pause(i){y.stop=i},au:ot,G:y};Ti.compile(Pe,Qe);requestAnimationFrame(i=>{vr=i,document.body.classList.add("on"),zp(i)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
