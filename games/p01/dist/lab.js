var Bl=0,Gc=1,jl=2;var fs=1,Hl=2,Tn=3,Ya=0,Nt=1,ut=2,Vi=0,Rn=1,aa=2,Vc=3,Wc=4,ba=5;var Oa=100,Gl=101,Vl=102,Wl=103,jr=104,us=200,bt=201,Hr=202,ql=203,qc=204,bs=205,Xl=206,Jl=207,Kl=208,Yl=209,Zl=210,Ql=211,$l=212,ed=213,td=214,fr=0,un=1,ur=2,bn=3,br=4,pr=5,mr=6,gr=7,Xc=0,ad=1,id=2,Ra=0,Jc=1,Kc=2,Yc=3,Zc=4,Qc=5,$c=6,eh=7,Fc="attached",nd="detached",th=300,ui=301,Ti=302,ps=303,ms=304,hi=1e3,Sa=1001,vr=1002,tt=1003,Gr=1004;var ah=1005;var St=1006,sd=1007;var Ba=1008;var pa=1009,ih=1010,nh=1011,kn=1012,Vr=1013,ma=1014,Wt=1015,ia=1016,Wr=1017,qr=1018,Wi=1020,sh=35902,rh=35899,oh=1021,ch=1022,na=1023,Aa=1026,Za=1027,Xr=1028,Jr=1029,Ri=1030,Kr=1031;var Yr=1033,gs=33776,vs=33777,xs=33778,ys=33779,Zr=35840,Qr=35841,$r=35842,eo=35843,to=36196,ao=37492,io=37496,no=37488,so=37489,Ms=37490,ro=37491,oo=37808,co=37809,ho=37810,lo=37811,fo=37812,uo=37813,bo=37814,po=37815,mo=37816,go=37817,vo=37818,xo=37819,yo=37820,Mo=37821,wo=36492,_o=36494,So=36495,Eo=36283,Ao=36284,ws=36285,To=36286;var Jn=2300,xr=2301,hr=2302,zc=2303,Lc=2400,Uc=2401,Oc=2402;var rd=3200;var hh=0,od=1,ja="",Kt="srgb",Hi="srgb-linear",Kn="linear",nt="srgb";var lr=7680;var cd=519,hd=512,ld=513,dd=514,lh=515,fd=516,ud=517,dh=518,fh=519,uh=35044,ga=35048,bh=35040;var ph="300 es",Ea=2e3,Yn=2001;function Rf(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}var kf={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(kf.Float16Array=Float16Array);function If(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function pn(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function bd(){let s=pn("canvas");return s.style.display="block",s}var sl={},mn=null;function Zn(...s){let e="THREE."+s.shift();mn?mn("log",e,...s):console.log(e,...s)}function pd(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function ke(...s){s=pd(s);let e="THREE."+s.shift();if(mn)mn("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function ze(...s){s=pd(s);let e="THREE."+s.shift();if(mn)mn("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Xa(...s){let e=s.join(" ");e in sl||(sl[e]=!0,ke(...s))}function md(s,e,t){return new Promise(function(a,i){function n(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(n,t);break;default:a()}}setTimeout(n,t)})}var gd={[fr]:fr,[ur]:mr,[br]:br,[bn]:pr,[un]:un,[mr]:ur,[gr]:gr,[pr]:bn},Ka=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let a=this._listeners;a[e]===void 0&&(a[e]=[]),a[e].indexOf(t)===-1&&a[e].push(t)}hasEventListener(e,t){let a=this._listeners;return a===void 0?!1:a[e]!==void 0&&a[e].indexOf(t)!==-1}removeEventListener(e,t){let a=this._listeners;if(a===void 0)return;let i=a[e];if(i!==void 0){let n=i.indexOf(t);n!==-1&&i.splice(n,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let a=t[e.type];if(a!==void 0){e.target=this;let i=a.slice(0);for(let n=0,r=i.length;n<r;n++)i[n].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var lc=Math.PI/180,yr=180/Math.PI;function ki(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,a=Math.random()*4294967295|0;return(Gt[s&255]+Gt[s>>8&255]+Gt[s>>16&255]+Gt[s>>24&255]+"-"+Gt[e&255]+Gt[e>>8&255]+"-"+Gt[e>>16&15|64]+Gt[e>>24&255]+"-"+Gt[t&63|128]+Gt[t>>8&255]+"-"+Gt[t>>16&255]+Gt[t>>24&255]+Gt[a&255]+Gt[a>>8&255]+Gt[a>>16&255]+Gt[a>>24&255]).toLowerCase()}function Je(s,e,t){return Math.max(e,Math.min(t,s))}function Cf(s,e){return(s%e+e)%e}function dc(s,e,t){return(1-t)*s+t*e}function Ro(s){return Math.pow(2,Math.floor(Math.log2(s)))}function ko(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function vd(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=ko(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function xd(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=ko(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var xe=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,a=this.y,i=e.elements;return this.x=i[0]*t+i[3]*a+i[6],this.y=i[1]*t+i[4]*a+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){let a=this.length();return this.divideScalar(a||1).multiplyScalar(Je(a,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let a=this.dot(e)/t;return Math.acos(Je(a,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,a=this.y-e.y;return t*t+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,a){return this.x=e.x+(t.x-e.x)*a,this.y=e.y+(t.y-e.y)*a,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let a=Math.cos(t),i=Math.sin(t),n=this.x-e.x,r=this.y-e.y;return this.x=n*a-r*i+e.x,this.y=n*i+r*a+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},kt=class{constructor(e=0,t=0,a=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=a,this._w=i}static slerpFlat(e,t,a,i,n,r,o){let c=a[i+0],h=a[i+1],l=a[i+2],d=a[i+3],p=n[r+0],f=n[r+1],u=n[r+2],b=n[r+3];if(d!==b||c!==p||h!==f||l!==u){let m=c*p+h*f+l*u+d*b;m<0&&(p=-p,f=-f,u=-u,b=-b,m=-m);let g=1-o;if(m<.9995){let x=Math.acos(m),S=Math.sin(x);g=Math.sin(g*x)/S,o=Math.sin(o*x)/S,c=c*g+p*o,h=h*g+f*o,l=l*g+u*o,d=d*g+b*o}else{c=c*g+p*o,h=h*g+f*o,l=l*g+u*o,d=d*g+b*o;let x=1/Math.sqrt(c*c+h*h+l*l+d*d);c*=x,h*=x,l*=x,d*=x}}e[t]=c,e[t+1]=h,e[t+2]=l,e[t+3]=d}static multiplyQuaternionsFlat(e,t,a,i,n,r){let o=a[i],c=a[i+1],h=a[i+2],l=a[i+3],d=n[r],p=n[r+1],f=n[r+2],u=n[r+3];return e[t]=o*u+l*d+c*f-h*p,e[t+1]=c*u+l*p+h*d-o*f,e[t+2]=h*u+l*f+o*p-c*d,e[t+3]=l*u-o*d-c*p-h*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,a,i){return this._x=e,this._y=t,this._z=a,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let a=e._x,i=e._y,n=e._z,r=e._order,o=Math.cos,c=Math.sin,h=o(a/2),l=o(i/2),d=o(n/2),p=c(a/2),f=c(i/2),u=c(n/2);switch(r){case"XYZ":this._x=p*l*d+h*f*u,this._y=h*f*d-p*l*u,this._z=h*l*u+p*f*d,this._w=h*l*d-p*f*u;break;case"YXZ":this._x=p*l*d+h*f*u,this._y=h*f*d-p*l*u,this._z=h*l*u-p*f*d,this._w=h*l*d+p*f*u;break;case"ZXY":this._x=p*l*d-h*f*u,this._y=h*f*d+p*l*u,this._z=h*l*u+p*f*d,this._w=h*l*d-p*f*u;break;case"ZYX":this._x=p*l*d-h*f*u,this._y=h*f*d+p*l*u,this._z=h*l*u-p*f*d,this._w=h*l*d+p*f*u;break;case"YZX":this._x=p*l*d+h*f*u,this._y=h*f*d+p*l*u,this._z=h*l*u-p*f*d,this._w=h*l*d-p*f*u;break;case"XZY":this._x=p*l*d-h*f*u,this._y=h*f*d-p*l*u,this._z=h*l*u+p*f*d,this._w=h*l*d+p*f*u;break;default:ke("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let a=t/2,i=Math.sin(a);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(a),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,a=t[0],i=t[4],n=t[8],r=t[1],o=t[5],c=t[9],h=t[2],l=t[6],d=t[10],p=a+o+d;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(l-c)*f,this._y=(n-h)*f,this._z=(r-i)*f}else if(a>o&&a>d){let f=2*Math.sqrt(1+a-o-d);this._w=(l-c)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(n+h)/f}else if(o>d){let f=2*Math.sqrt(1+o-a-d);this._w=(n-h)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(c+l)/f}else{let f=2*Math.sqrt(1+d-a-o);this._w=(r-i)/f,this._x=(n+h)/f,this._y=(c+l)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let a=e.dot(t)+1;return a<1e-8?(a=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=a):(this._x=0,this._y=-e.z,this._z=e.y,this._w=a)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=a),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){let a=this.angleTo(e);if(a===0)return this;let i=Math.min(1,t/a);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let a=e._x,i=e._y,n=e._z,r=e._w,o=t._x,c=t._y,h=t._z,l=t._w;return this._x=a*l+r*o+i*h-n*c,this._y=i*l+r*c+n*o-a*h,this._z=n*l+r*h+a*c-i*o,this._w=r*l-a*o-i*c-n*h,this._onChangeCallback(),this}slerp(e,t){let a=e._x,i=e._y,n=e._z,r=e._w,o=this.dot(e);o<0&&(a=-a,i=-i,n=-n,r=-r,o=-o);let c=1-t;if(o<.9995){let h=Math.acos(o),l=Math.sin(h);c=Math.sin(c*h)/l,t=Math.sin(t*h)/l,this._x=this._x*c+a*t,this._y=this._y*c+i*t,this._z=this._z*c+n*t,this._w=this._w*c+r*t,this._onChangeCallback()}else this._x=this._x*c+a*t,this._y=this._y*c+i*t,this._z=this._z*c+n*t,this._w=this._w*c+r*t,this.normalize();return this}slerpQuaternions(e,t,a){return this.copy(e).slerp(t,a)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),a=Math.random(),i=Math.sqrt(1-a),n=Math.sqrt(a);return this.set(i*Math.sin(e),i*Math.cos(e),n*Math.sin(t),n*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,a=0){this.x=e,this.y=t,this.z=a}set(e,t,a){return a===void 0&&(a=this.z),this.x=e,this.y=t,this.z=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(rl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(rl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,a=this.y,i=this.z,n=e.elements;return this.x=n[0]*t+n[3]*a+n[6]*i,this.y=n[1]*t+n[4]*a+n[7]*i,this.z=n[2]*t+n[5]*a+n[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,a=this.y,i=this.z,n=e.elements,r=1/(n[3]*t+n[7]*a+n[11]*i+n[15]);return this.x=(n[0]*t+n[4]*a+n[8]*i+n[12])*r,this.y=(n[1]*t+n[5]*a+n[9]*i+n[13])*r,this.z=(n[2]*t+n[6]*a+n[10]*i+n[14])*r,this}applyQuaternion(e){let t=this.x,a=this.y,i=this.z,n=e.x,r=e.y,o=e.z,c=e.w,h=2*(r*i-o*a),l=2*(o*t-n*i),d=2*(n*a-r*t);return this.x=t+c*h+r*d-o*l,this.y=a+c*l+o*h-n*d,this.z=i+c*d+n*l-r*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,a=this.y,i=this.z,n=e.elements;return this.x=n[0]*t+n[4]*a+n[8]*i,this.y=n[1]*t+n[5]*a+n[9]*i,this.z=n[2]*t+n[6]*a+n[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){let a=this.length();return this.divideScalar(a||1).multiplyScalar(Je(a,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,a){return this.x=e.x+(t.x-e.x)*a,this.y=e.y+(t.y-e.y)*a,this.z=e.z+(t.z-e.z)*a,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let a=e.x,i=e.y,n=e.z,r=t.x,o=t.y,c=t.z;return this.x=i*c-n*o,this.y=n*r-a*c,this.z=a*o-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let a=e.dot(this)/t;return this.copy(e).multiplyScalar(a)}projectOnPlane(e){return fc.copy(this).projectOnVector(e),this.sub(fc)}reflect(e){return this.sub(fc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let a=this.dot(e)/t;return Math.acos(Je(a,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,a=this.y-e.y,i=this.z-e.z;return t*t+a*a+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,a){let i=Math.sin(t)*e;return this.x=i*Math.sin(a),this.y=Math.cos(t)*e,this.z=i*Math.cos(a),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,a){return this.x=e*Math.sin(t),this.y=a,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),a=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=a,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,a=Math.sqrt(1-t*t);return this.x=a*Math.cos(e),this.y=t,this.z=a*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fc=new O,rl=new kt,Be=class{static{this.prototype.isMatrix3=!0}constructor(e,t,a,i,n,r,o,c,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,a,i,n,r,o,c,h)}set(e,t,a,i,n,r,o,c,h){let l=this.elements;return l[0]=e,l[1]=i,l[2]=o,l[3]=t,l[4]=n,l[5]=c,l[6]=a,l[7]=r,l[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,a=e.elements;return t[0]=a[0],t[1]=a[1],t[2]=a[2],t[3]=a[3],t[4]=a[4],t[5]=a[5],t[6]=a[6],t[7]=a[7],t[8]=a[8],this}extractBasis(e,t,a){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),a.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let a=e.elements,i=t.elements,n=this.elements,r=a[0],o=a[3],c=a[6],h=a[1],l=a[4],d=a[7],p=a[2],f=a[5],u=a[8],b=i[0],m=i[3],g=i[6],x=i[1],S=i[4],y=i[7],w=i[2],M=i[5],v=i[8];return n[0]=r*b+o*x+c*w,n[3]=r*m+o*S+c*M,n[6]=r*g+o*y+c*v,n[1]=h*b+l*x+d*w,n[4]=h*m+l*S+d*M,n[7]=h*g+l*y+d*v,n[2]=p*b+f*x+u*w,n[5]=p*m+f*S+u*M,n[8]=p*g+f*y+u*v,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],a=e[1],i=e[2],n=e[3],r=e[4],o=e[5],c=e[6],h=e[7],l=e[8];return t*r*l-t*o*h-a*n*l+a*o*c+i*n*h-i*r*c}invert(){let e=this.elements,t=e[0],a=e[1],i=e[2],n=e[3],r=e[4],o=e[5],c=e[6],h=e[7],l=e[8],d=l*r-o*h,p=o*c-l*n,f=h*n-r*c,u=t*d+a*p+i*f;if(u===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/u;return e[0]=d*b,e[1]=(i*h-l*a)*b,e[2]=(o*a-i*r)*b,e[3]=p*b,e[4]=(l*t-i*c)*b,e[5]=(i*n-o*t)*b,e[6]=f*b,e[7]=(a*c-h*t)*b,e[8]=(r*t-a*n)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,a,i,n,r,o){let c=Math.cos(n),h=Math.sin(n);return this.set(a*c,a*h,-a*(c*r+h*o)+r+e,-i*h,i*c,-i*(-h*r+c*o)+o+t,0,0,1),this}scale(e,t){return Xa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(uc.makeScale(e,t)),this}rotate(e){return Xa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(uc.makeRotation(-e)),this}translate(e,t){return Xa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(uc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),a=Math.sin(e);return this.set(t,-a,0,a,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,a=e.elements;for(let i=0;i<9;i++)if(t[i]!==a[i])return!1;return!0}fromArray(e,t=0){for(let a=0;a<9;a++)this.elements[a]=e[a+t];return this}toArray(e=[],t=0){let a=this.elements;return e[t]=a[0],e[t+1]=a[1],e[t+2]=a[2],e[t+3]=a[3],e[t+4]=a[4],e[t+5]=a[5],e[t+6]=a[6],e[t+7]=a[7],e[t+8]=a[8],e}clone(){return new this.constructor().fromArray(this.elements)}},uc=new Be,ol=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cl=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pf(){let s={enabled:!0,workingColorSpace:Hi,spaces:{},convert:function(i,n,r){return this.enabled===!1||n===r||!n||!r||(this.spaces[n].transfer===nt&&(i.r=ci(i.r),i.g=ci(i.g),i.b=ci(i.b)),this.spaces[n].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[n].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===nt&&(i.r=fn(i.r),i.g=fn(i.g),i.b=fn(i.b))),i},workingToColorSpace:function(i,n){return this.convert(i,this.workingColorSpace,n)},colorSpaceToWorking:function(i,n){return this.convert(i,n,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ja?Kn:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,n=this.workingColorSpace){return i.fromArray(this.spaces[n].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,n,r){return i.copy(this.spaces[r].fromXYZ).multiply(this.spaces[n].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],a=[.3127,.329];return s.define({[Hi]:{primaries:e,whitePoint:a,transfer:Kn,toXYZ:ol,fromXYZ:cl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Kt},outputColorSpaceConfig:{drawingBufferColorSpace:Kt}},[Kt]:{primaries:e,whitePoint:a,transfer:nt,toXYZ:ol,fromXYZ:cl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Kt}}}),s}var Ze=Pf();function ci(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function fn(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Yi,Mr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let a;if(e instanceof HTMLCanvasElement)a=e;else{Yi===void 0&&(Yi=pn("canvas")),Yi.width=e.width,Yi.height=e.height;let i=Yi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),a=Yi}return a.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=pn("canvas");t.width=e.width,t.height=e.height;let a=t.getContext("2d");a.drawImage(e,0,0,e.width,e.height);let i=a.getImageData(0,0,e.width,e.height),n=i.data;for(let r=0;r<n.length;r++)n[r]=ci(n[r]/255)*255;return a.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let a=0;a<t.length;a++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[a]=Math.floor(ci(t[a]/255)*255):t[a]=ci(t[a]);return{data:t,width:e.width,height:e.height}}else return ke("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Nf=0,gn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=ki(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let a={uuid:this.uuid,url:""},i=this.data;if(i!==null){let n;if(Array.isArray(i)){n=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?n.push(bc(i[r].image)):n.push(bc(i[r]))}else n=bc(i);a.url=n}return t||(e.images[this.uuid]=a),a}};function bc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Mr.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(ke("Texture: Unable to serialize Texture."),{})}var Df=0,pc=new O,Lt=class s extends Ka{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,a=Sa,i=Sa,n=St,r=Ba,o=na,c=pa,h=s.DEFAULT_ANISOTROPY,l=ja){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=ki(),this.name="",this.source=new gn(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=a,this.wrapT=i,this.magFilter=n,this.minFilter=r,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new xe(0,0),this.repeat=new xe(1,1),this.center=new xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(pc).x}get height(){return this.source.getSize(pc).y}get depth(){return this.source.getSize(pc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let a=e[t];if(a===void 0){ke(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){ke(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&a&&i.isVector2&&a.isVector2||i&&a&&i.isVector3&&a.isVector3||i&&a&&i.isMatrix3&&a.isMatrix3?i.copy(a):this[t]=a}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let a={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(a.userData=this.userData),t||(e.textures[this.uuid]=a),a}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==th)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hi:e.x=e.x-Math.floor(e.x);break;case Sa:e.x=e.x<0?0:1;break;case vr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case hi:e.y=e.y-Math.floor(e.y);break;case Sa:e.y=e.y<0?0:1;break;case vr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Lt.DEFAULT_IMAGE=null;Lt.DEFAULT_MAPPING=th;Lt.DEFAULT_ANISOTROPY=1;var Re=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,a=0,i=1){this.x=e,this.y=t,this.z=a,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,a,i){return this.x=e,this.y=t,this.z=a,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,a=this.y,i=this.z,n=this.w,r=e.elements;return this.x=r[0]*t+r[4]*a+r[8]*i+r[12]*n,this.y=r[1]*t+r[5]*a+r[9]*i+r[13]*n,this.z=r[2]*t+r[6]*a+r[10]*i+r[14]*n,this.w=r[3]*t+r[7]*a+r[11]*i+r[15]*n,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Je(e.w,-1,1);this.w=2*Math.acos(t);let a=Math.sqrt(1-t*t);return a<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/a,this.y=e.y/a,this.z=e.z/a),this}setAxisAngleFromRotationMatrix(e){let t,a,i,n,c=e.elements,h=c[0],l=c[4],d=c[8],p=c[1],f=c[5],u=c[9],b=c[2],m=c[6],g=c[10];if(Math.abs(l-p)<.01&&Math.abs(d-b)<.01&&Math.abs(u-m)<.01){if(Math.abs(l+p)<.1&&Math.abs(d+b)<.1&&Math.abs(u+m)<.1&&Math.abs(h+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(h+1)/2,y=(f+1)/2,w=(g+1)/2,M=(l+p)/4,v=(d+b)/4,_=(u+m)/4;return S>y&&S>w?S<.01?(a=0,i=.707106781,n=.707106781):(a=Math.sqrt(S),i=M/a,n=v/a):y>w?y<.01?(a=.707106781,i=0,n=.707106781):(i=Math.sqrt(y),a=M/i,n=_/i):w<.01?(a=.707106781,i=.707106781,n=0):(n=Math.sqrt(w),a=v/n,i=_/n),this.set(a,i,n,t),this}let x=Math.sqrt((m-u)*(m-u)+(d-b)*(d-b)+(p-l)*(p-l));return Math.abs(x)<.001&&(x=1),this.x=(m-u)/x,this.y=(d-b)/x,this.z=(p-l)/x,this.w=Math.acos((h+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){let a=this.length();return this.divideScalar(a||1).multiplyScalar(Je(a,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,a){return this.x=e.x+(t.x-e.x)*a,this.y=e.y+(t.y-e.y)*a,this.z=e.z+(t.z-e.z)*a,this.w=e.w+(t.w-e.w)*a,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wr=class extends Ka{constructor(e=1,t=1,a={}){super(),a=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:St,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},a),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=a.depth,this.scissor=new Re(0,0,e,t),this.scissorTest=!1,this.viewport=new Re(0,0,e,t),this.textures=[];let i=a.count;for(let n=0;n<i;n++)this.textures[n]=new Lt({width:e,height:t,depth:a.depth}),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;this._setTextureOptions(a),this.depthBuffer=a.depthBuffer,this.stencilBuffer=a.stencilBuffer,this.resolveColorBuffer=a.resolveColorBuffer,this.resolveDepthBuffer=a.resolveDepthBuffer,this.resolveStencilBuffer=a.resolveStencilBuffer,this.storeMultisampledColorBuffer=a.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=a.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=a.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=a.depthTexture,this.samples=a.samples,this.multiview=a.multiview,this.useArrayDepthTexture=a.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:St,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let a=0;a<this.textures.length;a++)this.textures[a].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,a=1){if(this.width!==e||this.height!==t||this.depth!==a){this.width=e,this.height=t,this.depth=a;for(let n=0,r=this.textures.length;n<r;n++){let o=this.textures[n],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=a,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=e,i.image.height=t,i.image.depth=a),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,a=e.textures.length;t<a;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new gn(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zt=class extends wr{constructor(e=1,t=1,a={}){super(e,t,a),this.isWebGLRenderTarget=!0}},Qn=class extends Lt{constructor(e=null,t=1,a=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:a,depth:i},this.magFilter=tt,this.minFilter=tt,this.wrapR=Sa,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var _r=class extends Lt{constructor(e=null,t=1,a=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:a,depth:i},this.magFilter=tt,this.minFilter=tt,this.wrapR=Sa,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ae=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,a,i,n,r,o,c,h,l,d,p,f,u,b,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,a,i,n,r,o,c,h,l,d,p,f,u,b,m)}set(e,t,a,i,n,r,o,c,h,l,d,p,f,u,b,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=a,g[12]=i,g[1]=n,g[5]=r,g[9]=o,g[13]=c,g[2]=h,g[6]=l,g[10]=d,g[14]=p,g[3]=f,g[7]=u,g[11]=b,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,a=e.elements;return t[0]=a[0],t[1]=a[1],t[2]=a[2],t[3]=a[3],t[4]=a[4],t[5]=a[5],t[6]=a[6],t[7]=a[7],t[8]=a[8],t[9]=a[9],t[10]=a[10],t[11]=a[11],t[12]=a[12],t[13]=a[13],t[14]=a[14],t[15]=a[15],this}copyPosition(e){let t=this.elements,a=e.elements;return t[12]=a[12],t[13]=a[13],t[14]=a[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,a){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),a.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),a.setFromMatrixColumn(this,2),this)}makeBasis(e,t,a){return this.set(e.x,t.x,a.x,0,e.y,t.y,a.y,0,e.z,t.z,a.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,a=e.elements,i=1/Zi.setFromMatrixColumn(e,0).length(),n=1/Zi.setFromMatrixColumn(e,1).length(),r=1/Zi.setFromMatrixColumn(e,2).length();return t[0]=a[0]*i,t[1]=a[1]*i,t[2]=a[2]*i,t[3]=0,t[4]=a[4]*n,t[5]=a[5]*n,t[6]=a[6]*n,t[7]=0,t[8]=a[8]*r,t[9]=a[9]*r,t[10]=a[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,a=e.x,i=e.y,n=e.z,r=Math.cos(a),o=Math.sin(a),c=Math.cos(i),h=Math.sin(i),l=Math.cos(n),d=Math.sin(n);if(e.order==="XYZ"){let p=r*l,f=r*d,u=o*l,b=o*d;t[0]=c*l,t[4]=-c*d,t[8]=h,t[1]=f+u*h,t[5]=p-b*h,t[9]=-o*c,t[2]=b-p*h,t[6]=u+f*h,t[10]=r*c}else if(e.order==="YXZ"){let p=c*l,f=c*d,u=h*l,b=h*d;t[0]=p+b*o,t[4]=u*o-f,t[8]=r*h,t[1]=r*d,t[5]=r*l,t[9]=-o,t[2]=f*o-u,t[6]=b+p*o,t[10]=r*c}else if(e.order==="ZXY"){let p=c*l,f=c*d,u=h*l,b=h*d;t[0]=p-b*o,t[4]=-r*d,t[8]=u+f*o,t[1]=f+u*o,t[5]=r*l,t[9]=b-p*o,t[2]=-r*h,t[6]=o,t[10]=r*c}else if(e.order==="ZYX"){let p=r*l,f=r*d,u=o*l,b=o*d;t[0]=c*l,t[4]=u*h-f,t[8]=p*h+b,t[1]=c*d,t[5]=b*h+p,t[9]=f*h-u,t[2]=-h,t[6]=o*c,t[10]=r*c}else if(e.order==="YZX"){let p=r*c,f=r*h,u=o*c,b=o*h;t[0]=c*l,t[4]=b-p*d,t[8]=u*d+f,t[1]=d,t[5]=r*l,t[9]=-o*l,t[2]=-h*l,t[6]=f*d+u,t[10]=p-b*d}else if(e.order==="XZY"){let p=r*c,f=r*h,u=o*c,b=o*h;t[0]=c*l,t[4]=-d,t[8]=h*l,t[1]=p*d+b,t[5]=r*l,t[9]=f*d-u,t[2]=u*d-f,t[6]=o*l,t[10]=b*d+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ff,e,zf)}lookAt(e,t,a){let i=this.elements;return ca.subVectors(e,t),ca.lengthSq()===0&&(ca.z=1),ca.normalize(),vi.crossVectors(a,ca),vi.lengthSq()===0&&(Math.abs(a.z)===1?ca.x+=1e-4:ca.z+=1e-4,ca.normalize(),vi.crossVectors(a,ca)),vi.normalize(),Ds.crossVectors(ca,vi),i[0]=vi.x,i[4]=Ds.x,i[8]=ca.x,i[1]=vi.y,i[5]=Ds.y,i[9]=ca.y,i[2]=vi.z,i[6]=Ds.z,i[10]=ca.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let a=e.elements,i=t.elements,n=this.elements,r=a[0],o=a[4],c=a[8],h=a[12],l=a[1],d=a[5],p=a[9],f=a[13],u=a[2],b=a[6],m=a[10],g=a[14],x=a[3],S=a[7],y=a[11],w=a[15],M=i[0],v=i[4],_=i[8],R=i[12],E=i[1],k=i[5],N=i[9],I=i[13],P=i[2],F=i[6],L=i[10],z=i[14],V=i[3],j=i[7],J=i[11],ie=i[15];return n[0]=r*M+o*E+c*P+h*V,n[4]=r*v+o*k+c*F+h*j,n[8]=r*_+o*N+c*L+h*J,n[12]=r*R+o*I+c*z+h*ie,n[1]=l*M+d*E+p*P+f*V,n[5]=l*v+d*k+p*F+f*j,n[9]=l*_+d*N+p*L+f*J,n[13]=l*R+d*I+p*z+f*ie,n[2]=u*M+b*E+m*P+g*V,n[6]=u*v+b*k+m*F+g*j,n[10]=u*_+b*N+m*L+g*J,n[14]=u*R+b*I+m*z+g*ie,n[3]=x*M+S*E+y*P+w*V,n[7]=x*v+S*k+y*F+w*j,n[11]=x*_+S*N+y*L+w*J,n[15]=x*R+S*I+y*z+w*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],a=e[4],i=e[8],n=e[12],r=e[1],o=e[5],c=e[9],h=e[13],l=e[2],d=e[6],p=e[10],f=e[14],u=e[3],b=e[7],m=e[11],g=e[15],x=c*f-h*p,S=o*f-h*d,y=o*p-c*d,w=r*f-h*l,M=r*p-c*l,v=r*d-o*l;return t*(b*x-m*S+g*y)-a*(u*x-m*w+g*M)+i*(u*S-b*w+g*v)-n*(u*y-b*M+m*v)}determinantAffine(){let e=this.elements,t=e[0],a=e[4],i=e[8],n=e[1],r=e[5],o=e[9],c=e[2],h=e[6],l=e[10];return t*(r*l-o*h)-a*(n*l-o*c)+i*(n*h-r*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,a){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=a),this}invert(){let e=this.elements,t=e[0],a=e[1],i=e[2],n=e[3],r=e[4],o=e[5],c=e[6],h=e[7],l=e[8],d=e[9],p=e[10],f=e[11],u=e[12],b=e[13],m=e[14],g=e[15],x=t*o-a*r,S=t*c-i*r,y=t*h-n*r,w=a*c-i*o,M=a*h-n*o,v=i*h-n*c,_=l*b-d*u,R=l*m-p*u,E=l*g-f*u,k=d*m-p*b,N=d*g-f*b,I=p*g-f*m,P=x*I-S*N+y*k+w*E-M*R+v*_;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let F=1/P;return e[0]=(o*I-c*N+h*k)*F,e[1]=(i*N-a*I-n*k)*F,e[2]=(b*v-m*M+g*w)*F,e[3]=(p*M-d*v-f*w)*F,e[4]=(c*E-r*I-h*R)*F,e[5]=(t*I-i*E+n*R)*F,e[6]=(m*y-u*v-g*S)*F,e[7]=(l*v-p*y+f*S)*F,e[8]=(r*N-o*E+h*_)*F,e[9]=(a*E-t*N-n*_)*F,e[10]=(u*M-b*y+g*x)*F,e[11]=(d*y-l*M-f*x)*F,e[12]=(o*R-r*k-c*_)*F,e[13]=(t*k-a*R+i*_)*F,e[14]=(b*S-u*w-m*x)*F,e[15]=(l*w-d*S+p*x)*F,this}scale(e){let t=this.elements,a=e.x,i=e.y,n=e.z;return t[0]*=a,t[4]*=i,t[8]*=n,t[1]*=a,t[5]*=i,t[9]*=n,t[2]*=a,t[6]*=i,t[10]*=n,t[3]*=a,t[7]*=i,t[11]*=n,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],a=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,a,i))}makeTranslation(e,t,a){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,a,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),a=Math.sin(e);return this.set(1,0,0,0,0,t,-a,0,0,a,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),a=Math.sin(e);return this.set(t,0,a,0,0,1,0,0,-a,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),a=Math.sin(e);return this.set(t,-a,0,0,a,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let a=Math.cos(t),i=Math.sin(t),n=1-a,r=e.x,o=e.y,c=e.z,h=n*r,l=n*o;return this.set(h*r+a,h*o-i*c,h*c+i*o,0,h*o+i*c,l*o+a,l*c-i*r,0,h*c-i*o,l*c+i*r,n*c*c+a,0,0,0,0,1),this}makeScale(e,t,a){return this.set(e,0,0,0,0,t,0,0,0,0,a,0,0,0,0,1),this}makeShear(e,t,a,i,n,r){return this.set(1,a,n,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,a){let i=this.elements,n=t._x,r=t._y,o=t._z,c=t._w,h=n+n,l=r+r,d=o+o,p=n*h,f=n*l,u=n*d,b=r*l,m=r*d,g=o*d,x=c*h,S=c*l,y=c*d,w=a.x,M=a.y,v=a.z;return i[0]=(1-(b+g))*w,i[1]=(f+y)*w,i[2]=(u-S)*w,i[3]=0,i[4]=(f-y)*M,i[5]=(1-(p+g))*M,i[6]=(m+x)*M,i[7]=0,i[8]=(u+S)*v,i[9]=(m-x)*v,i[10]=(1-(p+b))*v,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,a){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let n=this.determinantAffine();if(n===0)return a.set(1,1,1),t.identity(),this;let r=Zi.set(i[0],i[1],i[2]).length(),o=Zi.set(i[4],i[5],i[6]).length(),c=Zi.set(i[8],i[9],i[10]).length();n<0&&(r=-r),Na.copy(this);let h=1/r,l=1/o,d=1/c;return Na.elements[0]*=h,Na.elements[1]*=h,Na.elements[2]*=h,Na.elements[4]*=l,Na.elements[5]*=l,Na.elements[6]*=l,Na.elements[8]*=d,Na.elements[9]*=d,Na.elements[10]*=d,t.setFromRotationMatrix(Na),a.x=r,a.y=o,a.z=c,this}makePerspective(e,t,a,i,n,r,o=Ea,c=!1){let h=this.elements,l=2*n/(t-e),d=2*n/(a-i),p=(t+e)/(t-e),f=(a+i)/(a-i),u,b;if(c)u=n/(r-n),b=r*n/(r-n);else if(o===Ea)u=-(r+n)/(r-n),b=-2*r*n/(r-n);else if(o===Yn)u=-r/(r-n),b=-r*n/(r-n);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=l,h[4]=0,h[8]=p,h[12]=0,h[1]=0,h[5]=d,h[9]=f,h[13]=0,h[2]=0,h[6]=0,h[10]=u,h[14]=b,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,a,i,n,r,o=Ea,c=!1){let h=this.elements,l=2/(t-e),d=2/(a-i),p=-(t+e)/(t-e),f=-(a+i)/(a-i),u,b;if(c)u=1/(r-n),b=r/(r-n);else if(o===Ea)u=-2/(r-n),b=-(r+n)/(r-n);else if(o===Yn)u=-1/(r-n),b=-n/(r-n);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=l,h[4]=0,h[8]=0,h[12]=p,h[1]=0,h[5]=d,h[9]=0,h[13]=f,h[2]=0,h[6]=0,h[10]=u,h[14]=b,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,a=e.elements;for(let i=0;i<16;i++)if(t[i]!==a[i])return!1;return!0}fromArray(e,t=0){for(let a=0;a<16;a++)this.elements[a]=e[a+t];return this}toArray(e=[],t=0){let a=this.elements;return e[t]=a[0],e[t+1]=a[1],e[t+2]=a[2],e[t+3]=a[3],e[t+4]=a[4],e[t+5]=a[5],e[t+6]=a[6],e[t+7]=a[7],e[t+8]=a[8],e[t+9]=a[9],e[t+10]=a[10],e[t+11]=a[11],e[t+12]=a[12],e[t+13]=a[13],e[t+14]=a[14],e[t+15]=a[15],e}},Zi=new O,Na=new Ae,Ff=new O(0,0,0),zf=new O(1,1,1),vi=new O,Ds=new O,ca=new O,hl=new Ae,ll=new kt,Ut=class s{constructor(e=0,t=0,a=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=a,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,a,i=this._order){return this._x=e,this._y=t,this._z=a,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,a=!0){let i=e.elements,n=i[0],r=i[4],o=i[8],c=i[1],h=i[5],l=i[9],d=i[2],p=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-r,n)):(this._x=Math.atan2(p,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-d,n),this._z=0);break;case"ZXY":this._x=Math.asin(Je(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-r,h)):(this._y=0,this._z=Math.atan2(c,n));break;case"ZYX":this._y=Math.asin(-Je(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(c,n)):(this._x=0,this._z=Math.atan2(-r,h));break;case"YZX":this._z=Math.asin(Je(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-l,h),this._y=Math.atan2(-d,n)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Je(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(p,h),this._y=Math.atan2(o,n)):(this._x=Math.atan2(-l,f),this._y=0);break;default:ke("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,a===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,a){return hl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hl,t,a)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ll.setFromEuler(this),this.setFromQuaternion(ll,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ut.DEFAULT_ORDER="XYZ";var $n=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Lf=0,dl=new O,Qi=new kt,ii=new Ae,Fs=new O,Bn=new O,Uf=new O,Of=new kt,fl=new O(1,0,0),ul=new O(0,1,0),bl=new O(0,0,1),pl={type:"added"},Bf={type:"removed"},$i={type:"childadded",child:null},mc={type:"childremoved",child:null},gc=!0,vc=!0,Ta=class s extends Ka{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=ki(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new O,t=new Ut,a=new kt,i=new O(1,1,1);function n(){a.setFromEuler(t,!1)}function r(){t.setFromQuaternion(a,void 0,!1)}t._onChange(n),a._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:a},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ae},normalMatrix:{value:new Be}}),this.matrix=new Ae,this.matrixWorld=new Ae,this.matrixAutoUpdate=gc,this.matrixWorldAutoUpdate=vc,this.matrixWorldNeedsUpdate=!1,this.layers=new $n,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(fl,e)}rotateY(e){return this.rotateOnAxis(ul,e)}rotateZ(e){return this.rotateOnAxis(bl,e)}translateOnAxis(e,t){return dl.copy(e).applyQuaternion(this.quaternion),this.position.add(dl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(fl,e)}translateY(e){return this.translateOnAxis(ul,e)}translateZ(e){return this.translateOnAxis(bl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ii.copy(this.matrixWorld).invert())}lookAt(e,t,a){e.isVector3?Fs.copy(e):Fs.set(e,t,a);let i=this.parent;this.updateWorldMatrix(!0,!1),Bn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ii.lookAt(Bn,Fs,this.up):ii.lookAt(Fs,Bn,this.up),this.quaternion.setFromRotationMatrix(ii),i&&(ii.extractRotation(i.matrixWorld),Qi.setFromRotationMatrix(ii),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pl),$i.child=e,this.dispatchEvent($i),$i.child=null):ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let a=0;a<arguments.length;a++)this.remove(arguments[a]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Bf),mc.child=e,this.dispatchEvent(mc),mc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ii.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ii.multiply(e.parent.matrixWorld)),e.applyMatrix4(ii),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pl),$i.child=e,this.dispatchEvent($i),$i.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let a=0,i=this.children.length;a<i;a++){let r=this.children[a].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,a=[]){this[e]===t&&a.push(this);let i=this.children;for(let n=0,r=i.length;n<r;n++)i[n].getObjectsByProperty(e,t,a);return a}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bn,e,Uf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bn,Of,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let a=0,i=t.length;a<i;a++)t[a].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let a=0,i=t.length;a<i;a++)t[a].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,a=e.y,i=e.z,n=this.matrix.elements;n[12]+=t-n[0]*t-n[4]*a-n[8]*i,n[13]+=a-n[1]*t-n[5]*a-n[9]*i,n[14]+=i-n[2]*t-n[6]*a-n[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let a=0,i=t.length;a<i;a++)t[a].updateMatrixWorld(e)}updateWorldMatrix(e,t,a=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(a=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||a)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,a=!0),t===!0){let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].updateWorldMatrix(!1,!0,a)}return a}toJSON(e){let t=e===void 0||typeof e=="string",a={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},a.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function n(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=n(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,l=c.length;h<l;h++){let d=c[h];n(e.shapes,d)}else n(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(n(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(n(e.materials,this.material[c]));i.material=o}else i.material=n(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(n(e.animations,c))}}if(t){let o=r(e.geometries),c=r(e.materials),h=r(e.textures),l=r(e.images),d=r(e.shapes),p=r(e.skeletons),f=r(e.animations),u=r(e.nodes);o.length>0&&(a.geometries=o),c.length>0&&(a.materials=c),h.length>0&&(a.textures=h),l.length>0&&(a.images=l),d.length>0&&(a.shapes=d),p.length>0&&(a.skeletons=p),f.length>0&&(a.animations=f),u.length>0&&(a.nodes=u)}return a.object=i,a;function r(o){let c=[];for(let h in o){let l=o[h];delete l.metadata,c.push(l)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let a=0;a<e.children.length;a++){let i=e.children[a];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Xa('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),gc}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Xa('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),gc=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Xa('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Xa('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vc=e}};Ta.DEFAULT_UP=new O(0,1,0);var Ja=class extends Ta{constructor(){super(),this.isGroup=!0,this.type="Group"}},jf={type:"move"},vn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ja,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ja,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ja,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let a of e.hand.values())this._getHandJoint(t,a)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,a){let i=null,n=null,r=null,o=this._targetRay,c=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){r=!0;for(let b of e.hand.values()){let m=t.getJointPose(b,a),g=this._getHandJoint(h,b);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let l=h.joints["index-finger-tip"],d=h.joints["thumb-tip"],p=l.position.distanceTo(d.position),f=.02,u=.005;h.inputState.pinching&&p>f+u?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&p<=f-u&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(n=t.getPose(e.gripSpace,a),n!==null&&(c.matrix.fromArray(n.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,n.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(n.linearVelocity)):c.hasLinearVelocity=!1,n.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(n.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,a),i===null&&n!==null&&(i=n),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(jf)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=n!==null),h!==null&&(h.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let a=new Ja;a.matrixAutoUpdate=!1,a.visible=!1,e.joints[t.jointName]=a,e.add(a)}return e.joints[t.jointName]}},yd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Da={h:0,s:0,l:0},Li={h:0,s:0,l:0};function xc(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var $e=class{constructor(e,t,a){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,a)}set(e,t,a){if(t===void 0&&a===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,a);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Kt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,a,i=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=a,Ze.colorSpaceToWorking(this,i),this}setHSL(e,t,a,i=Ze.workingColorSpace){if(e=Cf(e,1),t=Je(t,0,1),a=Je(a,0,1),t===0)this.r=this.g=this.b=a;else{let n=a<=.5?a*(1+t):a+t-a*t,r=2*a-n;this.r=xc(r,n,e+1/3),this.g=xc(r,n,e),this.b=xc(r,n,e-1/3)}return Ze.colorSpaceToWorking(this,i),this}setStyle(e,t=Kt){function a(n){n!==void 0&&parseFloat(n)<1&&ke("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let n,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(n=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return a(n[4]),this.setRGB(Math.min(255,parseInt(n[1],10))/255,Math.min(255,parseInt(n[2],10))/255,Math.min(255,parseInt(n[3],10))/255,t);if(n=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return a(n[4]),this.setRGB(Math.min(100,parseFloat(n[1]))/100,Math.min(100,parseFloat(n[2]))/100,Math.min(100,parseFloat(n[3]))/100,t);break;case"hsl":case"hsla":if(n=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return a(n[4]),this.setHSL(parseFloat(n[1])/360,parseFloat(n[2])/100,parseFloat(n[3])/100,t);break;default:ke("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=i[1],r=n.length;if(r===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(n,16),t);ke("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Kt){let a=yd[e.toLowerCase()];return a!==void 0?this.setHex(a,t):ke("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ci(e.r),this.g=ci(e.g),this.b=ci(e.b),this}copyLinearToSRGB(e){return this.r=fn(e.r),this.g=fn(e.g),this.b=fn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Kt){return Ze.workingToColorSpace(Vt.copy(this),e),Math.round(Je(Vt.r*255,0,255))*65536+Math.round(Je(Vt.g*255,0,255))*256+Math.round(Je(Vt.b*255,0,255))}getHexString(e=Kt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(Vt.copy(this),t);let a=Vt.r,i=Vt.g,n=Vt.b,r=Math.max(a,i,n),o=Math.min(a,i,n),c,h,l=(o+r)/2;if(o===r)c=0,h=0;else{let d=r-o;switch(h=l<=.5?d/(r+o):d/(2-r-o),r){case a:c=(i-n)/d+(i<n?6:0);break;case i:c=(n-a)/d+2;break;case n:c=(a-i)/d+4;break}c/=6}return e.h=c,e.s=h,e.l=l,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(Vt.copy(this),t),e.r=Vt.r,e.g=Vt.g,e.b=Vt.b,e}getStyle(e=Kt){Ze.workingToColorSpace(Vt.copy(this),e);let t=Vt.r,a=Vt.g,i=Vt.b;return e!==Kt?`color(${e} ${t.toFixed(3)} ${a.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(a*255)},${Math.round(i*255)})`}offsetHSL(e,t,a){return this.getHSL(Da),this.setHSL(Da.h+e,Da.s+t,Da.l+a)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,a){return this.r=e.r+(t.r-e.r)*a,this.g=e.g+(t.g-e.g)*a,this.b=e.b+(t.b-e.b)*a,this}lerpHSL(e,t){this.getHSL(Da),e.getHSL(Li),Da.s===0&&(Da.h=Li.h),Li.s===0&&(Li.h=Da.h);let a=dc(Da.h,Li.h,t),i=dc(Da.s,Li.s,t),n=dc(Da.l,Li.l,t);return this.setHSL(a,i,n),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,a=this.g,i=this.b,n=e.elements;return this.r=n[0]*t+n[3]*a+n[6]*i,this.g=n[1]*t+n[4]*a+n[7]*i,this.b=n[2]*t+n[5]*a+n[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Vt=new $e;$e.NAMES=yd;var la=class extends Ta{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ut,this.environmentIntensity=1,this.environmentRotation=new Ut,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Fa=new O,ni=new O,yc=new O,si=new O,en=new O,tn=new O,ml=new O,Mc=new O,wc=new O,_c=new O,Sc=new Re,Ec=new Re,Ac=new Re,es=class s{constructor(e=new O,t=new O,a=new O){this.a=e,this.b=t,this.c=a}static getNormal(e,t,a,i){i.subVectors(a,t),Fa.subVectors(e,t),i.cross(Fa);let n=i.lengthSq();return n>0?i.multiplyScalar(1/Math.sqrt(n)):i.set(0,0,0)}static getBarycoord(e,t,a,i,n){Fa.subVectors(i,t),ni.subVectors(a,t),yc.subVectors(e,t);let r=Fa.dot(Fa),o=Fa.dot(ni),c=Fa.dot(yc),h=ni.dot(ni),l=ni.dot(yc),d=r*h-o*o;if(d===0)return n.set(0,0,0),null;let p=1/d,f=(h*c-o*l)*p,u=(r*l-o*c)*p;return n.set(1-f-u,u,f)}static containsPoint(e,t,a,i){return this.getBarycoord(e,t,a,i,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getInterpolation(e,t,a,i,n,r,o,c){return this.getBarycoord(e,t,a,i,si)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(n,si.x),c.addScaledVector(r,si.y),c.addScaledVector(o,si.z),c)}static getInterpolatedAttribute(e,t,a,i,n,r){return Sc.setScalar(0),Ec.setScalar(0),Ac.setScalar(0),Sc.fromBufferAttribute(e,t),Ec.fromBufferAttribute(e,a),Ac.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(Sc,n.x),r.addScaledVector(Ec,n.y),r.addScaledVector(Ac,n.z),r}static isFrontFacing(e,t,a,i){return Fa.subVectors(a,t),ni.subVectors(e,t),Fa.cross(ni).dot(i)<0}set(e,t,a){return this.a.copy(e),this.b.copy(t),this.c.copy(a),this}setFromPointsAndIndices(e,t,a,i){return this.a.copy(e[t]),this.b.copy(e[a]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,a,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,a),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fa.subVectors(this.c,this.b),ni.subVectors(this.a,this.b),Fa.cross(ni).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,a,i,n){return s.getInterpolation(e,this.a,this.b,this.c,t,a,i,n)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let a=this.a,i=this.b,n=this.c,r,o;en.subVectors(i,a),tn.subVectors(n,a),Mc.subVectors(e,a);let c=en.dot(Mc),h=tn.dot(Mc);if(c<=0&&h<=0)return t.copy(a);wc.subVectors(e,i);let l=en.dot(wc),d=tn.dot(wc);if(l>=0&&d<=l)return t.copy(i);let p=c*d-l*h;if(p<=0&&c>=0&&l<=0&&c-l>0)return r=c/(c-l),t.copy(a).addScaledVector(en,r);_c.subVectors(e,n);let f=en.dot(_c),u=tn.dot(_c);if(u>=0&&f<=u)return t.copy(n);let b=f*h-c*u;if(b<=0&&h>=0&&u<=0)return o=h/(h-u),t.copy(a).addScaledVector(tn,o);let m=l*u-f*d;if(m<=0&&d-l>=0&&f-u>=0)return ml.subVectors(n,i),o=(d-l)/(d-l+(f-u)),t.copy(i).addScaledVector(ml,o);let g=1/(m+b+p);return r=b*g,o=p*g,t.copy(a).addScaledVector(en,r).addScaledVector(tn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ea=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,a=e.length;t<a;t+=3)this.expandByPoint(za.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,a=e.count;t<a;t++)this.expandByPoint(za.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,a=e.length;t<a;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let a=za.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(a),this.max.copy(e).add(a),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let a=e.geometry;if(a!==void 0){let n=a.getAttribute("position");if(t===!0&&n!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let r=0,o=n.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,za):za.fromBufferAttribute(n,r),za.applyMatrix4(e.matrixWorld),this.expandByPoint(za);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),zs.copy(e.boundingBox)):(a.boundingBox===null&&a.computeBoundingBox(),zs.copy(a.boundingBox)),zs.applyMatrix4(e.matrixWorld),this.union(zs)}let i=e.children;for(let n=0,r=i.length;n<r;n++)this.expandByObject(i[n],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,za),za.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,a;return e.normal.x>0?(t=e.normal.x*this.min.x,a=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,a=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,a+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,a+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,a+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,a+=e.normal.z*this.min.z),t<=-e.constant&&a>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(jn),Ls.subVectors(this.max,jn),an.subVectors(e.a,jn),nn.subVectors(e.b,jn),sn.subVectors(e.c,jn),!Tc(Hf,an,nn,sn,Ls)))return!1;xi.subVectors(nn,an),yi.subVectors(sn,nn),Ui.subVectors(an,sn);let t=[0,-xi.z,xi.y,0,-yi.z,yi.y,0,-Ui.z,Ui.y,xi.z,0,-xi.x,yi.z,0,-yi.x,Ui.z,0,-Ui.x,-xi.y,xi.x,0,-yi.y,yi.x,0,-Ui.y,Ui.x,0];return Tc(t,an,nn,sn,Ls)?(Us.crossVectors(xi,yi),t=[Us.x,Us.y,Us.z],Tc(t,an,nn,sn,Ls)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,za).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(za).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ri),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ri=[new O,new O,new O,new O,new O,new O,new O,new O],za=new O,zs=new ea,an=new O,nn=new O,sn=new O,xi=new O,yi=new O,Ui=new O,jn=new O,Ls=new O,Us=new O,Oi=new O,Hf=[1,0,0,0,1,0,0,0,1];function Tc(s,e,t,a,i){for(let n=0,r=s.length-3;n<=r;n+=3){Oi.fromArray(s,n);let o=i.x*Math.abs(Oi.x)+i.y*Math.abs(Oi.y)+i.z*Math.abs(Oi.z),c=e.dot(Oi),h=t.dot(Oi),l=a.dot(Oi);if(Math.max(-Math.max(c,h,l),Math.min(c,h,l))>o)return!1}return!0}var _t=new O,Os=new xe,Gf=0,Ge=class extends Ka{constructor(e,t,a=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=a,this.usage=uh,this.updateRanges=[],this.gpuType=Wt,this.version=0,this._normalizationScale=e!==void 0?ko(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,a){e*=this.itemSize,a*=t.itemSize;for(let i=0,n=this.itemSize;i<n;i++)this.array[e+i]=t.array[a+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,a=this.count;t<a;t++)Os.fromBufferAttribute(this,t),Os.applyMatrix3(e),this.setXY(t,Os.x,Os.y);else if(this.itemSize===3)for(let t=0,a=this.count;t<a;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix3(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyMatrix4(e){for(let t=0,a=this.count;t<a;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix4(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyNormalMatrix(e){for(let t=0,a=this.count;t<a;t++)_t.fromBufferAttribute(this,t),_t.applyNormalMatrix(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}transformDirection(e){for(let t=0,a=this.count;t<a;t++)_t.fromBufferAttribute(this,t),_t.transformDirection(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let a=this.array[e*this.itemSize+t];return this.normalized&&(a=this._denormalize(a)),a}setComponent(e,t,a){return this.normalized&&(a=this._normalize(a)),this.array[e*this.itemSize+t]=a,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,a){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),a=this._normalize(a)),this.array[e+0]=t,this.array[e+1]=a,this}setXYZ(e,t,a,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),a=this._normalize(a),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=a,this.array[e+2]=i,this}setXYZW(e,t,a,i,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),a=this._normalize(a),i=this._normalize(i),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=a,this.array[e+2]=i,this.array[e+3]=n,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):vd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):xd(e,this.array)}};var ts=class extends Ge{constructor(e,t,a){super(new Uint16Array(e),t,a)}};var as=class extends Ge{constructor(e,t,a){super(new Uint32Array(e),t,a)}};var Qe=class extends Ge{constructor(e,t,a){super(new Float32Array(e),t,a)}},Vf=new ea,Hn=new O,Rc=new O,da=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let a=this.center;t!==void 0?a.copy(t):Vf.setFromPoints(e).getCenter(a);let i=0;for(let n=0,r=e.length;n<r;n++)i=Math.max(i,a.distanceToSquared(e[n]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let a=this.center.distanceToSquared(e);return t.copy(e),a>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Hn.subVectors(e,this.center);let t=Hn.lengthSq();if(t>this.radius*this.radius){let a=Math.sqrt(t),i=(a-this.radius)*.5;this.center.addScaledVector(Hn,i/a),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Hn.copy(e.center).add(Rc)),this.expandByPoint(Hn.copy(e.center).sub(Rc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Wf=0,_a=new Ae,kc=new Ta,rn=new O,ha=new ea,Gn=new ea,Wa=new O,Bs=new O,js=new O,at=class s extends Ka{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=ki(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Rf(e)?as:ts)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,a=0){this.groups.push({start:e,count:t,materialIndex:a})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let a=this.attributes.normal;if(a!==void 0){let n=new Be().getNormalMatrix(e);a.applyNormalMatrix(n),a.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _a.makeRotationFromQuaternion(e),this.applyMatrix4(_a),this}rotateX(e){return _a.makeRotationX(e),this.applyMatrix4(_a),this}rotateY(e){return _a.makeRotationY(e),this.applyMatrix4(_a),this}rotateZ(e){return _a.makeRotationZ(e),this.applyMatrix4(_a),this}translate(e,t,a){return _a.makeTranslation(e,t,a),this.applyMatrix4(_a),this}scale(e,t,a){return _a.makeScale(e,t,a),this.applyMatrix4(_a),this}lookAt(e){return kc.lookAt(e),kc.updateMatrix(),this.applyMatrix4(kc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rn).negate(),this.translate(rn.x,rn.y,rn.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let a=[];for(let i=0,n=e.length;i<n;i++){let r=e[i];a.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Qe(a,3))}else{let a=Math.min(e.length,t.count);for(let i=0;i<a;i++){let n=e[i];t.setXYZ(i,n.x,n.y,n.z||0)}e.length>t.count&&ke("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ea);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let a=0,i=t.length;a<i;a++){let n=t[a];ha.setFromBufferAttribute(n),this.morphTargetsRelative?(Bs.addVectors(this.boundingBox.min,ha.min),js.addVectors(this.boundingBox.max,ha.max),this.boundingBox.expandByPoint(Bs),this.boundingBox.expandByPoint(js)):(this.boundingBox.expandByPoint(ha.min),this.boundingBox.expandByPoint(ha.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new da);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let a=this.boundingSphere.center;if(ha.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let o=t[n];Gn.setFromBufferAttribute(o),this.morphTargetsRelative?(Bs.addVectors(ha.min,Gn.min),js.addVectors(ha.max,Gn.max),ha.expandByPoint(Bs),ha.expandByPoint(js)):(ha.expandByPoint(Gn.min),ha.expandByPoint(Gn.max))}ha.getCenter(a);let i=0;for(let n=0,r=e.count;n<r;n++)Wa.fromBufferAttribute(e,n),i=Math.max(i,a.distanceToSquared(Wa));if(t)for(let n=0,r=t.length;n<r;n++){let o=t[n],c=this.morphTargetsRelative;for(let h=0,l=o.count;h<l;h++)Wa.fromBufferAttribute(o,h),c&&(rn.fromBufferAttribute(e,h),Wa.add(rn)),i=Math.max(i,a.distanceToSquared(Wa))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let a=t.position,i=t.normal,n=t.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==a.count)&&(r=new Ge(new Float32Array(4*a.count),4),this.setAttribute("tangent",r));let o=[],c=[],h=new Uint8Array(a.count);for(let R=0;R<a.count;R++)o[R]=new O,c[R]=new O;let l=new O,d=new O,p=new O,f=new xe,u=new xe,b=new xe,m=new O,g=new O;function x(R,E,k){h[R]=h[E]=h[k]=1,l.fromBufferAttribute(a,R),d.fromBufferAttribute(a,E),p.fromBufferAttribute(a,k),f.fromBufferAttribute(n,R),u.fromBufferAttribute(n,E),b.fromBufferAttribute(n,k),d.sub(l),p.sub(l),u.sub(f),b.sub(f);let N=1/(u.x*b.y-b.x*u.y);isFinite(N)&&(m.copy(d).multiplyScalar(b.y).addScaledVector(p,-u.y).multiplyScalar(N),g.copy(p).multiplyScalar(u.x).addScaledVector(d,-b.x).multiplyScalar(N),o[R].add(m),o[E].add(m),o[k].add(m),c[R].add(g),c[E].add(g),c[k].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let R=0,E=S.length;R<E;++R){let k=S[R],N=k.start,I=k.count;for(let P=N,F=Math.min(e.count,N+I);P<F;P+=3)x(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let y=new O,w=new O,M=new O,v=new O;function _(R){M.fromBufferAttribute(i,R),v.copy(M);let E=o[R];y.copy(E),y.sub(M.multiplyScalar(M.dot(E))).normalize(),y.lengthSq()===0&&(Math.abs(v.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(v,y).normalize()),w.crossVectors(v,E);let N=w.dot(c[R])<0?-1:1;r.setXYZW(R,y.x,y.y,y.z,N)}for(let R=0,E=a.count;R<E;++R)h[R]&&_(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let a=this.getAttribute("normal");if(a===void 0||a.count!==t.count)a=new Ge(new Float32Array(t.count*3),3),this.setAttribute("normal",a);else for(let p=0,f=a.count;p<f;p++)a.setXYZ(p,0,0,0);let i=new O,n=new O,r=new O,o=new O,c=new O,h=new O,l=new O,d=new O;if(e)for(let p=0,f=e.count;p<f;p+=3){let u=e.getX(p+0),b=e.getX(p+1),m=e.getX(p+2);i.fromBufferAttribute(t,u),n.fromBufferAttribute(t,b),r.fromBufferAttribute(t,m),l.subVectors(r,n),d.subVectors(i,n),l.cross(d),o.fromBufferAttribute(a,u),c.fromBufferAttribute(a,b),h.fromBufferAttribute(a,m),o.add(l),c.add(l),h.add(l),a.setXYZ(u,o.x,o.y,o.z),a.setXYZ(b,c.x,c.y,c.z),a.setXYZ(m,h.x,h.y,h.z)}else for(let p=0,f=t.count;p<f;p+=3)i.fromBufferAttribute(t,p+0),n.fromBufferAttribute(t,p+1),r.fromBufferAttribute(t,p+2),l.subVectors(r,n),d.subVectors(i,n),l.cross(d),a.setXYZ(p+0,l.x,l.y,l.z),a.setXYZ(p+1,l.x,l.y,l.z),a.setXYZ(p+2,l.x,l.y,l.z);this.normalizeNormals(),a.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,a=e.count;t<a;t++)Wa.fromBufferAttribute(e,t),Wa.normalize(),e.setXYZ(t,Wa.x,Wa.y,Wa.z)}toNonIndexed(){function e(o,c){let h=o.array,l=o.itemSize,d=o.normalized,p=new h.constructor(c.length*l),f=0,u=0;for(let b=0,m=c.length;b<m;b++){o.isInterleavedBufferAttribute?f=c[b]*o.data.stride+o.offset:f=c[b]*l;for(let g=0;g<l;g++)p[u++]=h[f++]}return new Ge(p,l,d)}if(this.index===null)return ke("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,a=this.index.array,i=this.attributes;for(let o in i){let c=i[o],h=e(c,a);t.setAttribute(o,h)}let n=this.morphAttributes;for(let o in n){let c=[],h=n[o];for(let l=0,d=h.length;l<d;l++){let p=h[l],f=e(p,a);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let h=r[o];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(e[h]=c[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let a=this.attributes;for(let c in a){let h=a[c];e.data.attributes[c]=h.toJSON(e.data)}let i={},n=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],l=[];for(let d=0,p=h.length;d<p;d++){let f=h[d];l.push(f.toJSON(e.data))}l.length>0&&(i[c]=l,n=!0)}n&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let a=e.index;a!==null&&this.setIndex(a.clone());let i=e.attributes;for(let h in i){let l=i[h];this.setAttribute(h,l.clone(t))}let n=e.morphAttributes;for(let h in n){let l=[],d=n[h];for(let p=0,f=d.length;p<f;p++)l.push(d[p].clone(t));this.morphAttributes[h]=l}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let h=0,l=r.length;h<l;h++){let d=r[h];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gi=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=uh,this.updateRanges=[],this.version=0,this.uuid=ki()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,a){e*=this.stride,a*=t.stride;for(let i=0,n=this.stride;i<n;i++)this.array[e+i]=t.array[a+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let a=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(a,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let a={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return a.usage=this.usage,a}};function gl(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=ki()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var Jt=new O,wi=class s{constructor(e,t,a,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=a,this.normalized=i,this._normalizationScale=e!==void 0?ko(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,a=this.data.count;t<a;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,a=this.count;t<a;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,a=this.count;t<a;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}getComponent(e,t){let a=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(a=this._denormalize(a)),a}setComponent(e,t,a){return this.normalized&&(a=this._normalize(a)),this.data.array[e*this.data.stride+this.offset+t]=a,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),a=this._normalize(a)),this.data.array[e+0]=t,this.data.array[e+1]=a,this}setXYZ(e,t,a,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),a=this._normalize(a),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=a,this.data.array[e+2]=i,this}setXYZW(e,t,a,i,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),a=this._normalize(a),i=this._normalize(i),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=a,this.data.array[e+2]=i,this.data.array[e+3]=n,this}clone(e){if(e===void 0){Zn("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let a=0;a<this.count;a++){let i=a*this.data.stride+this.offset;for(let n=0;n<this.itemSize;n++)t.push(this.data.array[i+n])}return new Ge(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Zn("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let a=0;a<this.count;a++){let i=a*this.data.stride+this.offset;for(let n=0;n<this.itemSize;n++)t.push(this.data.array[i+n])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):vd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):xd(e,this.data.array)}},Ic=new O,qf=new O,Xf=new Be,La=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,a,i){return this.normal.set(e,t,a),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,a){let i=Ic.subVectors(a,t).cross(qf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,a=!0){let i=e.delta(Ic),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/n;return a===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),a=this.distanceToPoint(e.end);return t<0&&a>0||a<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let a=t||Xf.getNormalMatrix(e),i=this.coplanarPoint(Ic).applyMatrix4(e),n=this.normal.applyMatrix3(a).normalize();return this.constant=-i.dot(n),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Jf=0,_i=class extends Ka{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=ki(),this.name="",this.type="Material",this.blending=Rn,this.side=Ya,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qc,this.blendDst=bs,this.blendEquation=Oa,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=bn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lr,this.stencilZFail=lr,this.stencilZPass=lr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let a=e[t];if(a===void 0){ke(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){ke(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(a):i&&i.isVector2&&a&&a.isVector2||i&&i.isEuler&&a&&a.isEuler||i&&i.isVector3&&a&&a.isVector3?i.copy(a):this[t]=a}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let a={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};a.uuid=this.uuid,a.type=this.type,a.blending=this.blending,a.side=this.side,a.shadowSide=this.shadowSide,a.vertexColors=this.vertexColors,a.opacity=this.opacity,a.transparent=this.transparent,a.blendSrc=this.blendSrc,a.blendDst=this.blendDst,a.blendEquation=this.blendEquation,a.blendSrcAlpha=this.blendSrcAlpha,a.blendDstAlpha=this.blendDstAlpha,a.blendEquationAlpha=this.blendEquationAlpha,a.blendColor=this.blendColor.getHex(),a.blendAlpha=this.blendAlpha,a.depthFunc=this.depthFunc,a.depthTest=this.depthTest,a.depthWrite=this.depthWrite,a.colorWrite=this.colorWrite,a.clipIntersection=this.clipIntersection,a.clipShadows=this.clipShadows,a.stencilWriteMask=this.stencilWriteMask,a.stencilFunc=this.stencilFunc,a.stencilRef=this.stencilRef,a.stencilFuncMask=this.stencilFuncMask,a.stencilFail=this.stencilFail,a.stencilZFail=this.stencilZFail,a.stencilZPass=this.stencilZPass,a.stencilWrite=this.stencilWrite,a.polygonOffset=this.polygonOffset,a.polygonOffsetFactor=this.polygonOffsetFactor,a.polygonOffsetUnits=this.polygonOffsetUnits,a.dithering=this.dithering,a.alphaTest=this.alphaTest,a.alphaHash=this.alphaHash,a.alphaToCoverage=this.alphaToCoverage,a.premultipliedAlpha=this.premultipliedAlpha,a.forceSinglePass=this.forceSinglePass,a.allowOverride=this.allowOverride,a.visible=this.visible,a.toneMapped=this.toneMapped,a.name=this.name,this.color&&this.color.isColor&&(a.color=this.color.getHex()),this.roughness!==void 0&&(a.roughness=this.roughness),this.metalness!==void 0&&(a.metalness=this.metalness),this.sheen!==void 0&&(a.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(a.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(a.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(a.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(a.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(a.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(a.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(a.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(a.shininess=this.shininess),this.clearcoat!==void 0&&(a.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(a.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(a.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(a.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(a.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(a.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(a.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,a.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(a.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(a.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(a.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(a.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(a.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(a.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(a.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(a.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(a.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(a.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(a.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(a.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(a.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(a.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(a.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(a.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(a.lightMap=this.lightMap.toJSON(e).uuid,a.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(a.aoMap=this.aoMap.toJSON(e).uuid,a.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(a.bumpMap=this.bumpMap.toJSON(e).uuid,a.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(a.normalMap=this.normalMap.toJSON(e).uuid,a.normalMapType=this.normalMapType,a.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(a.displacementMap=this.displacementMap.toJSON(e).uuid,a.displacementScale=this.displacementScale,a.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(a.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(a.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(a.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(a.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(a.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(a.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(a.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(a.combine=this.combine)),this.envMapRotation!==void 0&&(a.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(a.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(a.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(a.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(a.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(a.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(a.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(a.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(a.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(a.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(a.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(a.size=this.size),this.sizeAttenuation!==void 0&&(a.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(a.clippingPlanes=this.clippingPlanes.map(n=>n.toJSON())),this.rotation!==void 0&&(a.rotation=this.rotation),this.depthPacking!==void 0&&(a.depthPacking=this.depthPacking),this.linewidth!==void 0&&(a.linewidth=this.linewidth),this.linecap!==void 0&&(a.linecap=this.linecap),this.linejoin!==void 0&&(a.linejoin=this.linejoin),this.dashSize!==void 0&&(a.dashSize=this.dashSize),this.gapSize!==void 0&&(a.gapSize=this.gapSize),this.scale!==void 0&&(a.scale=this.scale),this.wireframe!==void 0&&(a.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(a.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(a.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(a.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(a.flatShading=this.flatShading),this.fog!==void 0&&(a.fog=this.fog),Object.keys(this.userData).length>0&&(a.userData=this.userData);function i(n){let r=[];for(let o in n){let c=n[o];delete c.metadata,r.push(c)}return r}if(t){let n=i(e.textures),r=i(e.images);n.length>0&&(a.textures=n),r.length>0&&(a.images=r)}return a}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new $e().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(a=>new La().fromJSON(a))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let a=e.normalScale;Array.isArray(a)===!1&&(a=[a,a]),this.normalScale=new xe().fromArray(a)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new xe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,a=null;if(t!==null){let i=t.length;a=new Array(i);for(let n=0;n!==i;++n)a[n]=t[n].clone()}return this.clippingPlanes=a,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var oi=new O,Cc=new O,Hs=new O,Gs=new O,xn=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let a=t.dot(this.direction);return a<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,a)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(oi.copy(this.origin).addScaledVector(this.direction,t),oi.distanceToSquared(e))}distanceSqToSegment(e,t,a,i){Cc.copy(e).add(t).multiplyScalar(.5),Hs.copy(t).sub(e).normalize(),Gs.copy(this.origin).sub(Cc);let n=e.distanceTo(t)*.5,r=-this.direction.dot(Hs),o=Gs.dot(this.direction),c=-Gs.dot(Hs),h=Gs.lengthSq(),l=Math.abs(1-r*r),d,p,f,u;if(l>0)if(d=r*c-o,p=r*o-c,u=n*l,d>=0)if(p>=-u)if(p<=u){let b=1/l;d*=b,p*=b,f=d*(d+r*p+2*o)+p*(r*d+p+2*c)+h}else p=n,d=Math.max(0,-(r*p+o)),f=-d*d+p*(p+2*c)+h;else p=-n,d=Math.max(0,-(r*p+o)),f=-d*d+p*(p+2*c)+h;else p<=-u?(d=Math.max(0,-(-r*n+o)),p=d>0?-n:Math.min(Math.max(-n,-c),n),f=-d*d+p*(p+2*c)+h):p<=u?(d=0,p=Math.min(Math.max(-n,-c),n),f=p*(p+2*c)+h):(d=Math.max(0,-(r*n+o)),p=d>0?n:Math.min(Math.max(-n,-c),n),f=-d*d+p*(p+2*c)+h);else p=r>0?-n:n,d=Math.max(0,-(r*p+o)),f=-d*d+p*(p+2*c)+h;return a&&a.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Cc).addScaledVector(Hs,p),f}intersectSphere(e,t){if(e.radius<0)return null;oi.subVectors(e.center,this.origin);let a=oi.dot(this.direction),i=oi.dot(oi)-a*a,n=e.radius*e.radius;if(i>n)return null;let r=Math.sqrt(n-i),o=a-r,c=a+r;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let a=-(this.origin.dot(e.normal)+e.constant)/t;return a>=0?a:null}intersectPlane(e,t){let a=this.distanceToPlane(e);return a===null?null:this.at(a,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let a,i,n,r,o,c,h=1/this.direction.x,l=1/this.direction.y,d=1/this.direction.z,p=this.origin;return h>=0?(a=(e.min.x-p.x)*h,i=(e.max.x-p.x)*h):(a=(e.max.x-p.x)*h,i=(e.min.x-p.x)*h),l>=0?(n=(e.min.y-p.y)*l,r=(e.max.y-p.y)*l):(n=(e.max.y-p.y)*l,r=(e.min.y-p.y)*l),a>r||n>i||((n>a||isNaN(a))&&(a=n),(r<i||isNaN(i))&&(i=r),d>=0?(o=(e.min.z-p.z)*d,c=(e.max.z-p.z)*d):(o=(e.max.z-p.z)*d,c=(e.min.z-p.z)*d),a>c||o>i)||((o>a||a!==a)&&(a=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(a>=0?a:i,t)}intersectsBox(e){return this.intersectBox(e,oi)!==null}intersectTriangle(e,t,a,i,n){let r=this.origin,o=this.direction,c=o.x,h=o.y,l=o.z,d=e.x-r.x,p=e.y-r.y,f=e.z-r.z,u=t.x-r.x,b=t.y-r.y,m=t.z-r.z,g=a.x-r.x,x=a.y-r.y,S=a.z-r.z,y=Math.abs(c),w=Math.abs(h),M=Math.abs(l),v,_,R,E,k,N,I,P,F,L,z,V;if(y>=w&&y>=M?(R=c,N=d,F=u,V=g,c>=0?(v=h,_=l,E=p,k=f,I=b,P=m,L=x,z=S):(v=l,_=h,E=f,k=p,I=m,P=b,L=S,z=x)):w>=M?(R=h,N=p,F=b,V=x,h>=0?(v=l,_=c,E=f,k=d,I=m,P=u,L=S,z=g):(v=c,_=l,E=d,k=f,I=u,P=m,L=g,z=S)):(R=l,N=f,F=m,V=S,l>=0?(v=c,_=h,E=d,k=p,I=u,P=b,L=g,z=x):(v=h,_=c,E=p,k=d,I=b,P=u,L=x,z=g)),R===0)return null;let j=v/R,J=_/R,ie=1/R,fe=E-j*N,Ue=k-J*N,q=I-j*F,ae=P-J*F,ge=L-j*V,Ee=z-J*V,oe=ge*ae-Ee*q,je=fe*Ee-Ue*ge,Mt=q*Ue-ae*fe;if(i){if(oe<0||je<0||Mt<0)return null}else if((oe<0||je<0||Mt<0)&&(oe>0||je>0||Mt>0))return null;let Ne=oe+je+Mt;if(Ne===0)return null;let st=ie*(oe*N+je*F+Mt*V);return(Ne>0?st<0:st>0)?null:this.at(st/Ne,n)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Sr=class extends _i{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.combine=Xc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},vl=new Ae,Bi=new xn,Vs=new da,xl=new O,Ws=new O,qs=new O,Xs=new O,yl=new O,Ml=new O,wl=new O,Js=new xe,Ks=new xe,Ys=new xe,Pc=new Re,Zs=new Re,_l=new O,Qs=new O,Ie=class extends Ta{constructor(e=new at,t=new Sr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,a=Object.keys(t);if(a.length>0){let i=t[a[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,r=i.length;n<r;n++){let o=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=n}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,a){let i=this.geometry,n=i.attributes[e],r=i.morphAttributes[e],o=i.morphTargetsRelative;a.fromBufferAttribute(n,t);let c=this.morphTargetInfluences;if(r&&c){Zs.setScalar(0);for(let h=0,l=r.length;h<l;h++){let d=c[h];d!==0&&(Pc.fromBufferAttribute(r[h],t),o?Zs.addScaledVector(Pc,d):Zs.addScaledVector(Pc.sub(a),d))}a.add(Zs)}return a}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let a=this.geometry,i=this.material,n=this.matrixWorld;i!==void 0&&(a.boundingSphere===null&&a.computeBoundingSphere(),Vs.copy(a.boundingSphere),Vs.applyMatrix4(n),Bi.copy(e.ray).recast(e.near),!(Vs.containsPoint(Bi.origin)===!1&&(Bi.intersectSphere(Vs,xl)===null||Bi.origin.distanceToSquared(xl)>(e.far-e.near)**2))&&(vl.copy(n).invert(),Bi.copy(e.ray).applyMatrix4(vl),!(a.boundingBox!==null&&Bi.intersectsBox(a.boundingBox)===!1)&&this._computeIntersections(e,t,Bi)))}_computeIntersections(e,t,a){let i,n=this.geometry,r=this.material,o=n.index,c=n.attributes.position,h=n.attributes.uv,l=n.attributes.uv1,d=n.attributes.normal,p=n.groups,f=n.drawRange;if(o!==null)if(Array.isArray(r))for(let u=0,b=p.length;u<b;u++){let m=p[u],g=r[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,w=S;y<w;y+=3){let M=o.getX(y),v=o.getX(y+1),_=o.getX(y+2);i=$s(this,g,e,a,h,l,d,M,v,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let u=Math.max(0,f.start),b=Math.min(o.count,f.start+f.count);for(let m=u,g=b;m<g;m+=3){let x=o.getX(m),S=o.getX(m+1),y=o.getX(m+2);i=$s(this,r,e,a,h,l,d,x,S,y),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let u=0,b=p.length;u<b;u++){let m=p[u],g=r[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,w=S;y<w;y+=3){let M=y,v=y+1,_=y+2;i=$s(this,g,e,a,h,l,d,M,v,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let u=Math.max(0,f.start),b=Math.min(c.count,f.start+f.count);for(let m=u,g=b;m<g;m+=3){let x=m,S=m+1,y=m+2;i=$s(this,r,e,a,h,l,d,x,S,y),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function Kf(s,e,t,a,i,n,r,o){let c;if(e.side===Nt?c=a.intersectTriangle(r,n,i,!0,o):c=a.intersectTriangle(i,n,r,e.side===Ya,o),c===null)return null;Qs.copy(o),Qs.applyMatrix4(s.matrixWorld);let h=t.ray.origin.distanceTo(Qs);return h<t.near||h>t.far?null:{distance:h,point:Qs.clone(),object:s}}function $s(s,e,t,a,i,n,r,o,c,h){s.getVertexAttribute("position",o,Ws),s.getVertexAttribute("position",c,qs),s.getVertexAttribute("position",h,Xs);let l=Kf(s,e,t,a,Ws,qs,Xs,_l);if(l){let d=new O;es.getBarycoord(_l,Ws,qs,Xs,d),i&&(s.getVertexAttribute("uv",o,Js),s.getVertexAttribute("uv",c,Ks),s.getVertexAttribute("uv",h,Ys),l.uv=new xe().addScaledVector(Js,d.x).addScaledVector(Ks,d.y).addScaledVector(Ys,d.z)),n&&(s.getVertexAttribute("uv1",o,Js),s.getVertexAttribute("uv1",c,Ks),s.getVertexAttribute("uv1",h,Ys),l.uv1=new xe().addScaledVector(Js,d.x).addScaledVector(Ks,d.y).addScaledVector(Ys,d.z)),r&&(s.getVertexAttribute("normal",o,yl),s.getVertexAttribute("normal",c,Ml),s.getVertexAttribute("normal",h,wl),l.normal=new O().addScaledVector(yl,d.x).addScaledVector(Ml,d.y).addScaledVector(wl,d.z),l.normal.dot(a.direction)>0&&l.normal.multiplyScalar(-1));let p={a:o,b:c,c:h,normal:new O,materialIndex:0};es.getNormal(Ws,qs,Xs,p.normal),l.face=p,l.barycoord=d}return l}var Vn=new Re,Sl=new Re,El=new Re,Al=new Re,Wn=new Re,er=new O,Nc=new da,Tl=new Ae,Dc=new xn,yn=class extends Ie{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Fc,this.bindMatrix=new Ae,this.bindMatrixInverse=new Ae,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ea),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let a=0;a<t.count;a++)this.getVertexPosition(a,er),this.boundingBox.expandByPoint(er)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new da),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let a=0;a<t.count;a++)this.getVertexPosition(a,er),this.boundingSphere.expandByPoint(er)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let a=this.material,i=this.matrixWorld;a!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Nc.copy(this.boundingSphere),Nc.applyMatrix4(i),e.ray.intersectsSphere(Nc)!==!1&&(Tl.copy(i).invert(),Dc.copy(e.ray).applyMatrix4(Tl),!(this.boundingBox!==null&&Dc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Dc)))}getVertexAttribute(e,t,a){return super.getVertexAttribute(e,t,a),e==="position"?this.applyBoneTransform(t,a):(e==="normal"||e==="tangent")&&(Wn.set(a.x,a.y,a.z,0),this.applyBoneTransform(t,Wn),a.x=Wn.x,a.y=Wn.y,a.z=Wn.z),a}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Re,t=this.geometry.attributes.skinWeight;for(let a=0,i=t.count;a<i;a++){e.fromBufferAttribute(t,a);let n=1/e.manhattanLength();n!==1/0?e.multiplyScalar(n):e.set(1,0,0,0),t.setXYZW(a,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Fc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===nd?this.bindMatrixInverse.copy(this.bindMatrix).invert():ke("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let a=this.skeleton,i=this.geometry;Sl.fromBufferAttribute(i.attributes.skinIndex,e),El.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(Vn.copy(t),t.set(0,0,0,0)):(Vn.set(t.x,t.y,t.z,1),t.set(0,0,0)),Vn.applyMatrix4(this.bindMatrix);for(let n=0;n<4;n++){let r=El.getComponent(n);if(r!==0){let o=Sl.getComponent(n);Al.copy(Vn).applyMatrix4(a.boneInverses[o]).applyMatrix4(a.bones[o].matrixWorld),t.addScaledVector(Al,r)}}return t.isVector4&&(t.w=Vn.w),t.applyMatrix4(this.bindMatrixInverse)}},Mn=class extends Ta{constructor(){super(),this.isBone=!0,this.type="Bone"}},wn=class extends Lt{constructor(e=null,t=1,a=1,i,n,r,o,c,h=tt,l=tt,d,p){super(null,r,o,c,h,l,i,n,d,p),this.isDataTexture=!0,this.image={data:e,width:t,height:a},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Rl=new Ae,Yf=new Ae,is=class s{constructor(e=[],t=[]){this.uuid=ki(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){ke("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let a=0,i=this.bones.length;a<i;a++)this.boneInverses.push(new Ae)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let a=new Ae;this.bones[e]&&a.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(a)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let a=this.bones[e];a&&a.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let a=this.bones[e];a&&(a.parent&&a.parent.isBone?(a.matrix.copy(a.parent.matrixWorld).invert(),a.matrix.multiply(a.matrixWorld)):a.matrix.copy(a.matrixWorld),a.matrix.decompose(a.position,a.quaternion,a.scale))}}update(){let e=this.bones,t=this.boneInverses,a=this.boneMatrices,i=this.boneTexture;for(let n=0,r=e.length;n<r;n++){let o=e[n]?e[n].matrixWorld:Yf;Rl.multiplyMatrices(o,t[n]),Rl.toArray(a,n*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let a=new wn(t,e,e,na,Wt);return a.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=a,this}getBoneByName(e){for(let t=0,a=this.bones.length;t<a;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let a=0,i=e.bones.length;a<i;a++){let n=e.bones[a],r=t[n];r===void 0&&(ke("Skeleton: No bone found with UUID:",n),r=new Mn),this.bones.push(r),this.boneInverses.push(new Ae().fromArray(e.boneInverses[a]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,a=this.boneInverses;for(let i=0,n=t.length;i<n;i++){let r=t[i];e.bones.push(r.uuid);let o=a[i];e.boneInverses.push(o.toArray())}return e}},ht=class extends Ge{constructor(e,t,a,i=1){super(e,t,a),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},on=new Ae,kl=new Ae,tr=[],Il=new ea,Zf=new Ae,qn=new Ie,Xn=new da,Et=class extends Ie{constructor(e,t,a){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ht(new Float32Array(a*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=a,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<a;i++)this.setMatrixAt(i,Zf)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ea),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let a=0;a<t;a++)this.getMatrixAt(a,on),Il.copy(e.boundingBox).applyMatrix4(on),this.boundingBox.union(Il)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new da),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let a=0;a<t;a++)this.getMatrixAt(a,on),Xn.copy(e.boundingSphere).applyMatrix4(on),this.boundingSphere.union(Xn)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let a=t.morphTargetInfluences,i=this.morphTexture.source.data.data,n=a.length+1,r=e*n+1;for(let o=0;o<a.length;o++)a[o]=i[r+o]}raycast(e,t){let a=this.matrixWorld,i=this.count;if(qn.geometry=this.geometry,qn.material=this.material,qn.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xn.copy(this.boundingSphere),Xn.applyMatrix4(a),e.ray.intersectsSphere(Xn)!==!1))for(let n=0;n<i;n++){this.getMatrixAt(n,on),kl.multiplyMatrices(a,on),qn.matrixWorld=kl,qn.raycast(e,tr);for(let r=0,o=tr.length;r<o;r++){let c=tr[r];c.instanceId=n,c.object=this,t.push(c)}tr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ht(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let a=t.morphTargetInfluences,i=a.length+1;this.morphTexture===null&&(this.morphTexture=new wn(new Float32Array(i*this.count),i,this.count,Xr,Wt));let n=this.morphTexture.source.data.data,r=0;for(let h=0;h<a.length;h++)r+=a[h];let o=this.geometry.morphTargetsRelative?1:1-r,c=i*e;return n[c]=o,n.set(a,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ji=new da,Qf=new xe(.5,.5),ar=new O,li=class{constructor(e=new La,t=new La,a=new La,i=new La,n=new La,r=new La){this.planes=[e,t,a,i,n,r]}set(e,t,a,i,n,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(a),o[3].copy(i),o[4].copy(n),o[5].copy(r),this}copy(e){let t=this.planes;for(let a=0;a<6;a++)t[a].copy(e.planes[a]);return this}setFromProjectionMatrix(e,t=Ea,a=!1){let i=this.planes,n=e.elements,r=n[0],o=n[1],c=n[2],h=n[3],l=n[4],d=n[5],p=n[6],f=n[7],u=n[8],b=n[9],m=n[10],g=n[11],x=n[12],S=n[13],y=n[14],w=n[15];if(i[0].setComponents(h-r,f-l,g-u,w-x).normalize(),i[1].setComponents(h+r,f+l,g+u,w+x).normalize(),i[2].setComponents(h+o,f+d,g+b,w+S).normalize(),i[3].setComponents(h-o,f-d,g-b,w-S).normalize(),a)i[4].setComponents(c,p,m,y).normalize(),i[5].setComponents(h-c,f-p,g-m,w-y).normalize();else if(i[4].setComponents(h-c,f-p,g-m,w-y).normalize(),t===Ea)i[5].setComponents(h+c,f+p,g+m,w+y).normalize();else if(t===Yn)i[5].setComponents(c,p,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ji.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ji.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ji)}intersectsSprite(e){ji.center.set(0,0,0);let t=Qf.distanceTo(e.center);return ji.radius=.7071067811865476+t,ji.applyMatrix4(e.matrixWorld),this.intersectsSphere(ji)}intersectsSphere(e){let t=this.planes,a=e.center,i=-e.radius;for(let n=0;n<6;n++)if(t[n].distanceToPoint(a)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let a=0;a<6;a++){let i=t[a];if(ar.x=i.normal.x>0?e.max.x:e.min.x,ar.y=i.normal.y>0?e.max.y:e.min.y,ar.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ar)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let a=0;a<6;a++)if(t[a].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Cl=new Ae,Er=class s{constructor(){this.coordinateSystem=Ea,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,a=this._frustums;for(let i=0;i<t.length;i++){let n=t[i];Cl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),a[i]===void 0&&(a[i]=new li),a[i].setFromProjectionMatrix(Cl,n.coordinateSystem,n.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let a=0;a<this._count;a++)if(t[a].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let a=0;a<this._count;a++)if(t[a].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let a=0;a<this._count;a++)if(t[a].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let a=0;a<this._count;a++)if(t[a].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let a=0;a<this._count;a++)if(t[a].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,a=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new li),t[i].copy(a[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var Ar=class extends _i{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Pl=new Ae,Bc=new xn,ir=new da,nr=new O,di=class extends Ta{constructor(e=new at,t=new Ar){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let a=this.geometry,i=this.matrixWorld,n=e.params.Points.threshold,r=a.drawRange;if(a.boundingSphere===null&&a.computeBoundingSphere(),ir.copy(a.boundingSphere),ir.applyMatrix4(i),ir.radius+=n,e.ray.intersectsSphere(ir)===!1)return;Pl.copy(i).invert(),Bc.copy(e.ray).applyMatrix4(Pl);let o=n/i.getMaxScaleOnAxis(),c=o*o,h=a.index,d=a.attributes.position;if(h!==null){let p=Math.max(0,r.start),f=Math.min(h.count,r.start+r.count);for(let u=p,b=f;u<b;u++){let m=h.getX(u);nr.fromBufferAttribute(d,m),Nl(nr,m,c,i,e,t,this)}}else{let p=Math.max(0,r.start),f=Math.min(d.count,r.start+r.count);for(let u=p,b=f;u<b;u++)nr.fromBufferAttribute(d,u),Nl(nr,u,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,a=Object.keys(t);if(a.length>0){let i=t[a[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,r=i.length;n<r;n++){let o=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=n}}}}};function Nl(s,e,t,a,i,n,r){let o=Bc.distanceSqToPoint(s);if(o<t){let c=new O;Bc.closestPointToPoint(s,c),c.applyMatrix4(a);let h=i.ray.origin.distanceTo(c);if(h<i.near||h>i.far)return;n.push({distance:h,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}var ns=class extends Lt{constructor(e=[],t=ui,a,i,n,r,o,c,h,l){super(e,t,a,i,n,r,o,c,h,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Ua=class extends Lt{constructor(e,t,a=ma,i,n,r,o=tt,c=tt,h,l=Aa,d=1){if(l!==Aa&&l!==Za)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let p={width:e,height:t,depth:d};super(p,i,n,r,o,c,l,a,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ss=class extends Ua{constructor(e,t=ma,a=ui,i,n,r=tt,o=tt,c,h=Aa){let l={width:e,height:e,depth:1},d=[l,l,l,l,l,l];super(e,e,t,a,i,n,r,o,c,h),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},rs=class extends Lt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},_n=class s extends at{constructor(e=1,t=1,a=1,i=1,n=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:a,widthSegments:i,heightSegments:n,depthSegments:r};let o=this;i=Math.floor(i),n=Math.floor(n),r=Math.floor(r);let c=[],h=[],l=[],d=[],p=0,f=0;u("z","y","x",-1,-1,a,t,e,r,n,0),u("z","y","x",1,-1,a,t,-e,r,n,1),u("x","z","y",1,1,e,a,t,i,r,2),u("x","z","y",1,-1,e,a,-t,i,r,3),u("x","y","z",1,-1,e,t,a,i,n,4),u("x","y","z",-1,-1,e,t,-a,i,n,5),this.setIndex(c),this.setAttribute("position",new Qe(h,3)),this.setAttribute("normal",new Qe(l,3)),this.setAttribute("uv",new Qe(d,2));function u(b,m,g,x,S,y,w,M,v,_,R){let E=y/v,k=w/_,N=y/2,I=w/2,P=M/2,F=v+1,L=_+1,z=0,V=0,j=new O;for(let J=0;J<L;J++){let ie=J*k-I;for(let fe=0;fe<F;fe++){let Ue=fe*E-N;j[b]=Ue*x,j[m]=ie*S,j[g]=P,h.push(j.x,j.y,j.z),j[b]=0,j[m]=0,j[g]=M>0?1:-1,l.push(j.x,j.y,j.z),d.push(fe/v),d.push(1-J/_),z+=1}}for(let J=0;J<_;J++)for(let ie=0;ie<v;ie++){let fe=p+ie+F*J,Ue=p+ie+F*(J+1),q=p+(ie+1)+F*(J+1),ae=p+(ie+1)+F*J;c.push(fe,Ue,ae),c.push(Ue,q,ae),V+=6}o.addGroup(f,V,R),f+=V,p+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var os=class s extends at{constructor(e=1,t=1,a=1,i=32,n=1,r=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:a,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:o,thetaLength:c};let h=this;i=Math.floor(i),n=Math.floor(n);let l=[],d=[],p=[],f=[],u=0,b=[],m=a/2,g=0;x(),r===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(l),this.setAttribute("position",new Qe(d,3)),this.setAttribute("normal",new Qe(p,3)),this.setAttribute("uv",new Qe(f,2));function x(){let y=new O,w=new O,M=0,v=(t-e)/a;for(let _=0;_<=n;_++){let R=[],E=_/n,k=E*(t-e)+e;for(let N=0;N<=i;N++){let I=N/i,P=I*c+o,F=Math.sin(P),L=Math.cos(P);w.x=k*F,w.y=-E*a+m,w.z=k*L,d.push(w.x,w.y,w.z),y.set(F,v,L).normalize(),p.push(y.x,y.y,y.z),f.push(I,1-E),R.push(u++)}b.push(R)}for(let _=0;_<i;_++)for(let R=0;R<n;R++){let E=b[R][_],k=b[R+1][_],N=b[R+1][_+1],I=b[R][_+1];(e>0||R!==0)&&(l.push(E,k,I),M+=3),(t>0||R!==n-1)&&(l.push(k,N,I),M+=3)}h.addGroup(g,M,0),g+=M}function S(y){let w=u,M=new xe,v=new O,_=0,R=y===!0?e:t,E=y===!0?1:-1;for(let N=1;N<=i;N++)d.push(0,m*E,0),p.push(0,E,0),f.push(.5,.5),u++;let k=u;for(let N=0;N<=i;N++){let P=N/i*c+o,F=Math.cos(P),L=Math.sin(P);v.x=R*L,v.y=m*E,v.z=R*F,d.push(v.x,v.y,v.z),p.push(0,E,0),M.x=F*.5+.5,M.y=L*.5*E+.5,f.push(M.x,M.y),u++}for(let N=0;N<i;N++){let I=w+N,P=k+N;y===!0?l.push(P,P+1,I):l.push(P+1,P,I),_+=3}h.addGroup(g,_,y===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var cs=class s extends at{constructor(e=[new xe(0,-.5),new xe(.5,0),new xe(0,.5)],t=12,a=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:a,phiLength:i},t=Math.floor(t),i=Je(i,0,Math.PI*2);let n=[],r=[],o=[],c=[],h=[],l=1/t,d=new O,p=new xe,f=new O,u=new O,b=new O,m=0,g=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:m=e[x+1].x-e[x].x,g=e[x+1].y-e[x].y,f.x=g*1,f.y=-m,f.z=g*0,b.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:b.normalize(),c.push(b.x,b.y,b.z);break;default:m=e[x+1].x-e[x].x,g=e[x+1].y-e[x].y,f.x=g*1,f.y=-m,f.z=g*0,u.copy(f),f.x+=b.x,f.y+=b.y,f.z+=b.z,f.normalize(),c.push(f.x,f.y,f.z),b.copy(u)}for(let x=0;x<=t;x++){let S=a+x*l*i,y=Math.sin(S),w=Math.cos(S);for(let M=0;M<=e.length-1;M++){d.x=e[M].x*y,d.y=e[M].y,d.z=e[M].x*w,r.push(d.x,d.y,d.z),p.x=x/t,p.y=M/(e.length-1),o.push(p.x,p.y);let v=c[3*M+0]*y,_=c[3*M+1],R=c[3*M+0]*w;h.push(v,_,R)}}for(let x=0;x<t;x++)for(let S=0;S<e.length-1;S++){let y=S+x*e.length,w=y,M=y+e.length,v=y+e.length+1,_=y+1;n.push(w,M,_),n.push(v,_,M)}this.setIndex(n),this.setAttribute("position",new Qe(r,3)),this.setAttribute("uv",new Qe(o,2)),this.setAttribute("normal",new Qe(h,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.points,e.segments,e.phiStart,e.phiLength)}};var fa=class s extends at{constructor(e=1,t=1,a=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:a,heightSegments:i};let n=e/2,r=t/2,o=Math.floor(a),c=Math.floor(i),h=o+1,l=c+1,d=e/o,p=t/c,f=[],u=[],b=[],m=[];for(let g=0;g<l;g++){let x=g*p-r;for(let S=0;S<h;S++){let y=S*d-n;u.push(y,-x,0),b.push(0,0,1),m.push(S/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let x=0;x<o;x++){let S=x+h*g,y=x+h*(g+1),w=x+1+h*(g+1),M=x+1+h*g;f.push(S,y,M),f.push(y,w,M)}this.setIndex(f),this.setAttribute("position",new Qe(u,3)),this.setAttribute("normal",new Qe(b,3)),this.setAttribute("uv",new Qe(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var ta=class s extends at{constructor(e=1,t=32,a=16,i=0,n=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:a,phiStart:i,phiLength:n,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),a=Math.max(2,Math.floor(a));let c=Math.min(r+o,Math.PI),h=0,l=[],d=new O,p=new O,f=[],u=[],b=[],m=[];for(let g=0;g<=a;g++){let x=[],S=g/a,y=r+S*o,w=e*Math.cos(y),M=Math.sqrt(e*e-w*w),v=0;g===0&&r===0?v=.5/t:g===a&&c===Math.PI&&(v=-.5/t);for(let _=0;_<=t;_++){let R=_/t,E=i+R*n;d.x=-M*Math.cos(E),d.y=w,d.z=M*Math.sin(E),u.push(d.x,d.y,d.z),p.copy(d).normalize(),b.push(p.x,p.y,p.z),m.push(R+v,1-S),x.push(h++)}l.push(x)}for(let g=0;g<a;g++)for(let x=0;x<t;x++){let S=l[g][x+1],y=l[g][x],w=l[g+1][x],M=l[g+1][x+1];(g!==0||r>0)&&f.push(S,y,M),(g!==a-1||c<Math.PI)&&f.push(y,w,M)}this.setIndex(f),this.setAttribute("position",new Qe(u,3)),this.setAttribute("normal",new Qe(b,3)),this.setAttribute("uv",new Qe(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var hs=class s extends at{constructor(e=1,t=.4,a=12,i=48,n=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:a,tubularSegments:i,arc:n,thetaStart:r,thetaLength:o},a=Math.floor(a),i=Math.floor(i);let c=[],h=[],l=[],d=[],p=new O,f=new O,u=new O;for(let b=0;b<=a;b++){let m=r+b/a*o;for(let g=0;g<=i;g++){let x=g/i*n;f.x=(e+t*Math.cos(m))*Math.cos(x),f.y=(e+t*Math.cos(m))*Math.sin(x),f.z=t*Math.sin(m),h.push(f.x,f.y,f.z),p.x=e*Math.cos(x),p.y=e*Math.sin(x),u.subVectors(f,p).normalize(),l.push(u.x,u.y,u.z),d.push(g/i),d.push(b/a)}}for(let b=1;b<=a;b++)for(let m=1;m<=i;m++){let g=(i+1)*b+m-1,x=(i+1)*(b-1)+m-1,S=(i+1)*(b-1)+m,y=(i+1)*b+m;c.push(g,x,y),c.push(x,S,y)}this.setIndex(c),this.setAttribute("position",new Qe(h,3)),this.setAttribute("normal",new Qe(l,3)),this.setAttribute("uv",new Qe(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function qi(s){let e={};for(let t in s){e[t]={};for(let a in s[t]){let i=s[t][a];if(Dl(i))i.isRenderTargetTexture?(ke("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][a]=null):e[t][a]=i.clone();else if(Array.isArray(i))if(Dl(i[0])){let n=[];for(let r=0,o=i.length;r<o;r++)n[r]=i[r].clone();e[t][a]=n}else e[t][a]=i.slice();else e[t][a]=i}}return e}function qt(s){let e={};for(let t=0;t<s.length;t++){let a=qi(s[t]);for(let i in a)e[i]=a[i]}return e}function Dl(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function $f(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function mh(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}var Md={clone:qi,merge:qt},eu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ce=class extends _i{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=eu,this.fragmentShader=tu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qi(e.uniforms),this.uniformsGroups=$f(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let r=this.uniforms[i].value;r&&r.isTexture?t.uniforms[i]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[i]={type:"m4",value:r.toArray()}:t.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let a={};for(let i in this.extensions)this.extensions[i]===!0&&(a[i]=!0);return Object.keys(a).length>0&&(t.extensions=a),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let a in e.uniforms){let i=e.uniforms[a];switch(this.uniforms[a]={},i.type){case"t":this.uniforms[a].value=t[i.value]||null;break;case"c":this.uniforms[a].value=new $e().setHex(i.value);break;case"v2":this.uniforms[a].value=new xe().fromArray(i.value);break;case"v3":this.uniforms[a].value=new O().fromArray(i.value);break;case"v4":this.uniforms[a].value=new Re().fromArray(i.value);break;case"m3":this.uniforms[a].value=new Be().fromArray(i.value);break;case"m4":this.uniforms[a].value=new Ae().fromArray(i.value);break;default:this.uniforms[a].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let a in e.extensions)this.extensions[a]=e.extensions[a];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Tr=class extends Ce{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Rr=class extends _i{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=rd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},kr=class extends _i{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function cn(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function sr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Si=class{constructor(e,t,a,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(a),this.sampleValues=t,this.valueSize=a,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,a=this._cachedIndex,i=t[a],n=t[a-1];a:{e:{let r;t:{i:if(!(e<i)){for(let o=a+2;;){if(i===void 0){if(e<n)break i;return a=t.length,this._cachedIndex=a,this.copySampleValue_(a-1)}if(a===o)break;if(n=i,i=t[++a],e<i)break e}r=t.length;break t}if(!(e>=n)){let o=t[1];e<o&&(a=2,n=o);for(let c=a-2;;){if(n===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===c)break;if(i=n,n=t[--a-1],e>=n)break e}r=a,a=0;break t}break a}for(;a<r;){let o=a+r>>>1;e<t[o]?r=o:a=o+1}if(i=t[a],n=t[a-1],n===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return a=t.length,this._cachedIndex=a,this.copySampleValue_(a-1)}this._cachedIndex=a,this.intervalChanged_(a,n,i)}return this.interpolate_(a,n,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,a=this.sampleValues,i=this.valueSize,n=e*i;for(let r=0;r!==i;++r)t[r]=a[n+r];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ir=class extends Si{constructor(e,t,a,i){super(e,t,a,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Lc,endingEnd:Lc}}intervalChanged_(e,t,a){let i=this.parameterPositions,n=e-2,r=e+1,o=i[n],c=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case Uc:n=e,o=2*t-a;break;case Oc:n=i.length-2,o=t+i[n]-i[n+1];break;default:n=e,o=a}if(c===void 0)switch(this.getSettings_().endingEnd){case Uc:r=e,c=2*a-t;break;case Oc:r=1,c=a+i[1]-i[0];break;default:r=e-1,c=t}let h=(a-t)*.5,l=this.valueSize;this._weightPrev=h/(t-o),this._weightNext=h/(c-a),this._offsetPrev=n*l,this._offsetNext=r*l}interpolate_(e,t,a,i){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,l=this._offsetPrev,d=this._offsetNext,p=this._weightPrev,f=this._weightNext,u=(a-t)/(i-t),b=u*u,m=b*u,g=-p*m+2*p*b-p*u,x=(1+p)*m+(-1.5-2*p)*b+(-.5+p)*u+1,S=(-1-f)*m+(1.5+f)*b+.5*u,y=f*m-f*b;for(let w=0;w!==o;++w)n[w]=g*r[l+w]+x*r[h+w]+S*r[c+w]+y*r[d+w];return n}},Cr=class extends Si{constructor(e,t,a,i){super(e,t,a,i)}interpolate_(e,t,a,i){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,l=(a-t)/(i-t),d=1-l;for(let p=0;p!==o;++p)n[p]=r[h+p]*d+r[c+p]*l;return n}},Pr=class extends Si{constructor(e,t,a,i){super(e,t,a,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Nr=class extends Si{interpolate_(e,t,a,i){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,l=this.inTangents,d=this.outTangents;if(!l||!d){let u=(a-t)/(i-t),b=1-u;for(let m=0;m!==o;++m)n[m]=r[h+m]*b+r[c+m]*u;return n}let p=o*2,f=e-1;for(let u=0;u!==o;++u){let b=r[h+u],m=r[c+u],g=f*p+u*2,x=d[g],S=d[g+1],y=e*p+u*2,w=l[y],M=l[y+1],v=iu(a,t,x,w,i);n[u]=wd(v,b,S,M,m)}return n}};function wd(s,e,t,a,i){let n=1-s;return n*n*n*e+3*n*n*s*t+3*n*s*s*a+s*s*s*i}function au(s,e,t,a,i){let n=1-s;return 3*n*n*(t-e)+6*n*s*(a-t)+3*s*s*(i-a)}function iu(s,e,t,a,i){let n=(s-e)/(i-e);for(let r=0;r<8;r++){let o=wd(n,e,t,a,i)-s;if(Math.abs(o)<1e-10)break;let c=au(n,e,t,a,i);if(Math.abs(c)<1e-10)break;n=Math.max(0,Math.min(1,n-o/c))}return n}var ua=class{constructor(e,t,a,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=cn(t,this.TimeBufferType),this.values=cn(a,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,a;if(t.toJSON!==this.toJSON)a=t.toJSON(e);else{a={name:e.name,times:cn(e.times,Array),values:cn(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(a.interpolation=i),sr(e.settings)&&(a.settings={inTangents:cn(e.settings.inTangents,Array),outTangents:cn(e.settings.outTangents,Array)})}return a.type=e.ValueTypeName,a}InterpolantFactoryMethodDiscrete(e){return new Pr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Cr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ir(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Nr(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Jn:t=this.InterpolantFactoryMethodDiscrete;break;case xr:t=this.InterpolantFactoryMethodLinear;break;case hr:t=this.InterpolantFactoryMethodSmooth;break;case zc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let a="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(a);return ke("KeyframeTrack:",a),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Jn;case this.InterpolantFactoryMethodLinear:return xr;case this.InterpolantFactoryMethodSmooth:return hr;case this.InterpolantFactoryMethodBezier:return zc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let a=0,i=t.length;a!==i;++a)t[a]+=e;sr(this.settings)&&(Fl(this.settings.inTangents,e),Fl(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let a=0,i=t.length;a!==i;++a)t[a]*=e;sr(this.settings)&&(zl(this.settings.inTangents,e),zl(this.settings.outTangents,e))}return this}trim(e,t){let a=this.times,i=a.length,n=0,r=i-1;for(;n!==i&&a[n]<e;)++n;for(;r!==-1&&a[r]>t;)--r;if(++r,n!==0||r!==i){n>=r&&(r=Math.max(r,1),n=r-1);let o=this.getValueSize();this.times=a.slice(n,r),this.values=this.values.slice(n*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let a=this.times,i=this.values,n=a.length;n===0&&(ze("KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==n;o++){let c=a[o];if(typeof c=="number"&&isNaN(c)){ze("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(r!==null&&r>c){ze("KeyframeTrack: Out of order keys.",this,o,c,r),e=!1;break}r=c}if(i!==void 0&&If(i))for(let o=0,c=i.length;o!==c;++o){let h=i[o];if(isNaN(h)){ze("KeyframeTrack: Value is not a valid number.",this,o,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),a=this.getValueSize(),i=this.getInterpolation()===hr,n=e.length-1,r=1;for(let o=1;o<n;++o){let c=!1,h=e[o],l=e[o+1];if(h!==l&&(o!==1||h!==e[0]))if(i)c=!0;else{let d=o*a,p=d-a,f=d+a;for(let u=0;u!==a;++u){let b=t[d+u];if(b!==t[p+u]||b!==t[f+u]){c=!0;break}}}if(c){if(o!==r){e[r]=e[o];let d=o*a,p=r*a;for(let f=0;f!==a;++f)t[p+f]=t[d+f]}++r}}if(n>0){e[r]=e[n];for(let o=n*a,c=r*a,h=0;h!==a;++h)t[c+h]=t[o+h];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*a)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),a=this.constructor,i=new a(this.name,e,t);return i.createInterpolant=this.createInterpolant,sr(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Fl(s,e){for(let t=0,a=s.length;t!==a;t+=2)s[t]+=e}function zl(s,e){for(let t=0,a=s.length;t!==a;t+=2)s[t]*=e}ua.prototype.ValueTypeName="";ua.prototype.TimeBufferType=Float32Array;ua.prototype.ValueBufferType=Float32Array;ua.prototype.DefaultInterpolation=xr;var Ei=class extends ua{constructor(e,t,a){super(e,t,a)}};Ei.prototype.ValueTypeName="bool";Ei.prototype.ValueBufferType=Array;Ei.prototype.DefaultInterpolation=Jn;Ei.prototype.InterpolantFactoryMethodLinear=void 0;Ei.prototype.InterpolantFactoryMethodSmooth=void 0;var Dr=class extends ua{constructor(e,t,a,i){super(e,t,a,i)}};Dr.prototype.ValueTypeName="color";var Fr=class extends ua{constructor(e,t,a,i){super(e,t,a,i)}};Fr.prototype.ValueTypeName="number";var zr=class extends Si{constructor(e,t,a,i){super(e,t,a,i)}interpolate_(e,t,a,i){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(a-t)/(i-t),h=e*o;for(let l=h+o;h!==l;h+=4)kt.slerpFlat(n,0,r,h-o,r,h,c);return n}},ls=class extends ua{constructor(e,t,a,i){super(e,t,a,i)}InterpolantFactoryMethodLinear(e){return new zr(this.times,this.values,this.getValueSize(),e)}};ls.prototype.ValueTypeName="quaternion";ls.prototype.InterpolantFactoryMethodSmooth=void 0;var Ai=class extends ua{constructor(e,t,a){super(e,t,a)}};Ai.prototype.ValueTypeName="string";Ai.prototype.ValueBufferType=Array;Ai.prototype.DefaultInterpolation=Jn;Ai.prototype.InterpolantFactoryMethodLinear=void 0;Ai.prototype.InterpolantFactoryMethodSmooth=void 0;var Lr=class extends ua{constructor(e,t,a,i){super(e,t,a,i)}};Lr.prototype.ValueTypeName="vector";var dr={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(Ll(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!Ll(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function Ll(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ur=class{constructor(e,t,a){let i=this,n=!1,r=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=a,this._abortController=null,this.itemStart=function(l){o++,n===!1&&i.onStart!==void 0&&i.onStart(l,r,o),n=!0},this.itemEnd=function(l){r++,i.onProgress!==void 0&&i.onProgress(l,r,o),r===o&&(n=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(l){i.onError!==void 0&&i.onError(l)},this.resolveURL=function(l){return l=l.normalize("NFC"),c?c(l):l},this.setURLModifier=function(l){return c=l,this},this.addHandler=function(l,d){return h.push(l,d),this},this.removeHandler=function(l){let d=h.indexOf(l);return d!==-1&&h.splice(d,2),this},this.getHandler=function(l){for(let d=0,p=h.length;d<p;d+=2){let f=h[d],u=h[d+1];if(f.global&&(f.lastIndex=0),f.test(l))return u}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},_d=new Ur,Sn=class{constructor(e){this.manager=e!==void 0?e:_d,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let a=this;return new Promise(function(i,n){a.load(e,i,t,n)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Sn.DEFAULT_MATERIAL_NAME="__DEFAULT";var hn=new WeakMap,Or=class extends Sn{constructor(e){super(e)}load(e,t,a,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let n=this,r=dr.get(`image:${e}`);if(r!==void 0){if(r.complete===!0)n.manager.itemStart(e),setTimeout(function(){t&&t(r),n.manager.itemEnd(e)},0);else{let d=hn.get(r);d===void 0&&(d=[],hn.set(r,d)),d.push({onLoad:t,onError:i})}return r}let o=pn("img");function c(){l(),t&&t(this);let d=hn.get(this)||[];for(let p=0;p<d.length;p++){let f=d[p];f.onLoad&&f.onLoad(this)}hn.delete(this),n.manager.itemEnd(e)}function h(d){l(),i&&i(d),dr.remove(`image:${e}`);let p=hn.get(this)||[];for(let f=0;f<p.length;f++){let u=p[f];u.onError&&u.onError(d)}hn.delete(this),n.manager.itemError(e),n.manager.itemEnd(e)}function l(){o.removeEventListener("load",c,!1),o.removeEventListener("error",h,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",h,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),dr.add(`image:${e}`,o),n.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var ds=class extends Sn{constructor(e){super(e)}load(e,t,a,i){let n=new Lt,r=new Or(this.manager);return r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(o){n.image=o,n.needsUpdate=!0,t!==void 0&&t(n)},a,i),n}};var rr=new O,or=new kt,qa=new O,fi=class extends Ta{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ae,this.projectionMatrix=new Ae,this.projectionMatrixInverse=new Ae,this.coordinateSystem=Ea,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(rr,or,qa),qa.x===1&&qa.y===1&&qa.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rr,or,qa.set(1,1,1)).invert()}updateWorldMatrix(e,t,a=!1){let i=super.updateWorldMatrix(e,t,a);return this.matrixWorld.decompose(rr,or,qa),qa.x===1&&qa.y===1&&qa.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rr,or,qa.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},Mi=new O,Ul=new xe,Ol=new xe,Yt=class extends fi{constructor(e=50,t=1,a=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=a,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=yr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(lc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yr*2*Math.atan(Math.tan(lc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,a){Mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z),Mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),a.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z)}getViewSize(e,t){return this.getViewBounds(e,Ul,Ol),t.subVectors(Ol,Ul)}setViewOffset(e,t,a,i,n,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=a,this.view.offsetY=i,this.view.width=n,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(lc*.5*this.fov)/this.zoom,a=2*t,i=this.aspect*a,n=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,h=r.fullHeight;n+=r.offsetX*i/c,t-=r.offsetY*a/h,i*=r.width/c,a*=r.height/h}let o=this.filmOffset;o!==0&&(n+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(n,n+i,t,t-a,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var En=class extends fi{constructor(e=-1,t=1,a=1,i=-1,n=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=a,this.bottom=i,this.near=n,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,a,i,n,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=a,this.view.offsetY=i,this.view.width=n,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),a=(this.right+this.left)/2,i=(this.top+this.bottom)/2,n=a-e,r=a+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,l=(this.top-this.bottom)/this.view.fullHeight/this.zoom;n+=h*this.view.offsetX,r=n+h*this.view.width,o-=l*this.view.offsetY,c=o-l*this.view.height}this.projectionMatrix.makeOrthographic(n,r,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Qt=class extends at{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var ln=-90,dn=1,An=class extends Ta{constructor(e,t,a){super(),this.type="CubeCamera",this.renderTarget=a,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Yt(ln,dn,e,t);i.layers=this.layers,this.add(i);let n=new Yt(ln,dn,e,t);n.layers=this.layers,this.add(n);let r=new Yt(ln,dn,e,t);r.layers=this.layers,this.add(r);let o=new Yt(ln,dn,e,t);o.layers=this.layers,this.add(o);let c=new Yt(ln,dn,e,t);c.layers=this.layers,this.add(c);let h=new Yt(ln,dn,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[a,i,n,r,o,c]=t;for(let h of t)this.remove(h);if(e===Ea)a.up.set(0,1,0),a.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),n.up.set(0,0,-1),n.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Yn)a.up.set(0,-1,0),a.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),n.up.set(0,0,1),n.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:a,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[n,r,o,c,h,l]=this.children,d=e.getRenderTarget(),p=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),u=e.xr.enabled;e.xr.enabled=!1;let b=a.texture.mipmapsAutoUpdate;a.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(a,0,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,n),e.setRenderTarget(a,1,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(a,2,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(a,3,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(a,4,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),a.texture.mipmapsAutoUpdate=b,e.setRenderTarget(a,5,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(d,p,f),e.xr.enabled=u,a.texture.needsPMREMUpdate=!0}},Br=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var gh="\\[\\]\\.:\\/",nu=new RegExp("["+gh+"]","g"),vh="[^"+gh+"]",su="[^"+gh.replace("\\.","")+"]",ru=/((?:WC+[\/:])*)/.source.replace("WC",vh),ou=/(WCOD+)?/.source.replace("WCOD",su),cu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",vh),hu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",vh),lu=new RegExp("^"+ru+ou+cu+hu+"$"),du=["material","materials","bones","map"],cr=["__proto__","constructor","prototype"],jc=class{constructor(e,t,a){let i=a||ft.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let a=this._targetGroup.nCachedObjects_,i=this._bindings[a];i!==void 0&&i.getValue(e,t)}setValue(e,t){let a=this._bindings;for(let i=this._targetGroup.nCachedObjects_,n=a.length;i!==n;++i)a[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,a=e.length;t!==a;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,a=e.length;t!==a;++t)e[t].unbind()}},ft=class s{constructor(e,t,a){this.path=t,this.parsedPath=a||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,a){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,a):new s(e,t,a)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(nu,"")}static parseTrackName(e){let t=lu.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let a={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=a.nodeName&&a.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let n=a.nodeName.substring(i+1);du.indexOf(n)!==-1&&(a.nodeName=a.nodeName.substring(0,i),a.objectName=n)}if(a.propertyName===null||a.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return a}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let a=e.skeleton.getBoneByName(t);if(a!==void 0)return a}if(e.children){let a=function(n){for(let r=0;r<n.length;r++){let o=n[r];if(o.name===t||o.uuid===t)return o;let c=a(o.children);if(c)return c}return null},i=a(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let a=this.resolvedProperty;for(let i=0,n=a.length;i!==n;++i)e[t++]=a[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let a=this.resolvedProperty;for(let i=0,n=a.length;i!==n;++i)a[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let a=this.resolvedProperty;for(let i=0,n=a.length;i!==n;++i)a[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let a=this.resolvedProperty;for(let i=0,n=a.length;i!==n;++i)a[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,a=t.objectName,i=t.propertyName,n=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ke("PropertyBinding: No target node found for track: "+this.path+".");return}if(cr.includes(a)||cr.includes(t.objectIndex)||cr.includes(i)||cr.includes(n)){ze("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(a){let h=t.objectIndex;switch(a){case"materials":if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let l=0;l<e.length;l++)if(e[l].name===h){h=l;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[a]===void 0){ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[a]}if(h!==void 0){if(e[h]===void 0){ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let r=e[i];if(r===void 0){let h=t.nodeName;ze("PropertyBinding: Trying to update property for track: "+h+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(n!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[n]!==void 0&&(n=e.morphTargetDictionary[n])}if(r[n]===void 0){ze("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=n}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ft.Composite=jc;ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ft.prototype.GetterByBindingType=[ft.prototype._getValue_direct,ft.prototype._getValue_array,ft.prototype._getValue_arrayElement,ft.prototype._getValue_toArray];ft.prototype.SetterByBindingTypeAndVersioning=[[ft.prototype._setValue_direct,ft.prototype._setValue_direct_setNeedsUpdate,ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_array,ft.prototype._setValue_array_setNeedsUpdate,ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_arrayElement,ft.prototype._setValue_arrayElement_setNeedsUpdate,ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_fromArray,ft.prototype._setValue_fromArray_setNeedsUpdate,ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var S0=new Float32Array(1);var Hc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,a,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,a,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let a=0;a<4;a++)this.elements[a]=e[a+t];return this}set(e,t,a,i){let n=this.elements;return n[0]=e,n[2]=t,n[1]=a,n[3]=i,this}};function xh(s,e,t,a){let i=fu(a);switch(t){case oh:return s*e;case Xr:return s*e/i.components*i.byteLength;case Jr:return s*e/i.components*i.byteLength;case Ri:return s*e*2/i.components*i.byteLength;case Kr:return s*e*2/i.components*i.byteLength;case ch:return s*e*3/i.components*i.byteLength;case na:return s*e*4/i.components*i.byteLength;case Yr:return s*e*4/i.components*i.byteLength;case gs:case vs:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case xs:case ys:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Qr:case eo:return Math.max(s,16)*Math.max(e,8)/4;case Zr:case $r:return Math.max(s,8)*Math.max(e,8)/2;case to:case ao:case no:case so:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case io:case Ms:case ro:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case oo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case co:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case ho:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case lo:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case fo:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case uo:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case bo:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case po:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case mo:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case go:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case vo:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case xo:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case yo:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Mo:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case wo:case _o:case So:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Eo:case Ao:return Math.ceil(s/4)*Math.ceil(e/4)*8;case ws:case To:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function fu(s){switch(s){case pa:case ih:return{byteLength:1,components:1};case kn:case nh:case ia:return{byteLength:2,components:1};case Wr:case qr:return{byteLength:2,components:4};case ma:case Vr:case Wt:return{byteLength:4,components:1};case sh:case rh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ke("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Wd(){let s=null,e=!1,t=null,a=null;function i(n,r){a=s.requestAnimationFrame(i),t(n,r)}return{start:function(){e!==!0&&t!==null&&s!==null&&(a=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(a),e=!1},setAnimationLoop:function(n){t=n},setContext:function(n){s=n}}}function bu(s){let e=new WeakMap;function t(c,h){let l=c.array,d=c.usage,p=l.byteLength,f=s.createBuffer();s.bindBuffer(h,f),s.bufferData(h,l,d),c.onUploadCallback();let u;if(l instanceof Float32Array)u=s.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)u=s.HALF_FLOAT;else if(l instanceof Uint16Array)u=s.UNSIGNED_SHORT;else if(l instanceof Int16Array)u=s.SHORT;else if(l instanceof Uint32Array)u=s.UNSIGNED_INT;else if(l instanceof Int32Array)u=s.INT;else if(l instanceof Int8Array)u=s.BYTE;else if(l instanceof Uint8Array)u=s.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)u=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:u,bytesPerElement:l.BYTES_PER_ELEMENT,version:c.version,size:p}}function a(c,h,l){let d=h.array,p=h.updateRanges;if(s.bindBuffer(l,c),p.length===0)s.bufferSubData(l,0,d);else{p.sort(i);let f=0;for(let u=1;u<p.length;u++){let b=p[f],m=p[u];m.start<=b.start+b.count+1?b.count=Math.max(b.count,m.start+m.count-b.start):(++f,p[f]=m)}p.length=f+1;for(let u=0,b=p.length;u<b;u++){let m=p[u];s.bufferSubData(l,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}h.clearUpdateRanges()}h.onUploadCallback()}function i(c,h){return c.start-h.start}function n(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function r(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=e.get(c);h&&(s.deleteBuffer(h.buffer),e.delete(c))}function o(c,h){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let d=e.get(c);(!d||d.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let l=e.get(c);if(l===void 0)e.set(c,t(c,h));else if(l.version<c.version){if(l.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");a(l.buffer,c,h),l.version=c.version}}return{get:n,remove:r,update:o}}var pu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mu=`#ifdef USE_ALPHAHASH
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
#endif`,gu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,vu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Mu=`#ifdef USE_AOMAP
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
#endif`,wu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_u=`#ifdef USE_BATCHING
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
#endif`,Su=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Eu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Au=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ru=`#ifdef USE_IRIDESCENCE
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
#endif`,ku=`#ifdef USE_BUMPMAP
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
#endif`,Iu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Cu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Nu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Du=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Fu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,zu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Lu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Uu=`#define PI 3.141592653589793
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
} // validated`,Ou=`vec3 transformedNormal = objectNormal;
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
#endif`,Bu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ju=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Hu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vu="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,qu=`#ifdef USE_ENVMAP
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
#endif`,Xu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Ju=`#ifdef USE_ENVMAP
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
#endif`,Ku=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yu=`#ifdef USE_ENVMAP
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
#endif`,Zu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$u=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,eb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tb=`#ifdef USE_GRADIENTMAP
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
}`,ab=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ib=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,sb=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,rb=`#ifdef USE_ANISOTROPY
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
#endif`,ob=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,cb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,hb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,db=`PhysicalMaterial material;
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
#endif`,fb=`uniform sampler2D dfgLUT;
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
}`,ub=`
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
#endif`,bb=`#if defined( RE_IndirectDiffuse )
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
#endif`,pb=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mb=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,gb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,vb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Mb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,wb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_b=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Sb=`#if defined( USE_POINTS_UV )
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
#endif`,Eb=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ab=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tb=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Rb=`#if defined( USE_MORPHCOLORS )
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
#endif`,kb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ib=`#ifdef USE_MORPHTARGETS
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
#endif`,Cb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pb=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Nb=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Db=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zb=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Lb=`#ifdef USE_NORMALMAP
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
#endif`,Ub=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ob=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Bb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Hb=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Gb=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Vb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,qb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Xb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Jb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Kb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Qb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,$b=`float getShadowMask() {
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
}`,ep=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,tp=`#ifdef USE_SKINNING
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
#endif`,ap=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ip=`#ifdef USE_SKINNING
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
#endif`,np=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,op=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,cp=`#ifdef USE_TRANSMISSION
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
#endif`,hp=`#ifdef USE_TRANSMISSION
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
#endif`,lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,up=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,bp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pp=`uniform sampler2D t2D;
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
}`,mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gp=`uniform float backgroundBlurriness;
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
}`,vp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yp=`#include <common>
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
}`,Mp=`#if DEPTH_PACKING == 3200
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
}`,wp=`#define DISTANCE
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
}`,_p=`#define DISTANCE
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
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ep=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ap=`uniform float scale;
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
}`,Tp=`uniform vec3 diffuse;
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
}`,Rp=`#include <common>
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
}`,kp=`uniform vec3 diffuse;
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
}`,Ip=`#define LAMBERT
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
}`,Cp=`#define LAMBERT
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
}`,Pp=`#define MATCAP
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
}`,Np=`#define MATCAP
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
}`,Dp=`#define NORMAL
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
}`,Fp=`#define NORMAL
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
}`,zp=`#define PHONG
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
}`,Lp=`#define PHONG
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
}`,Up=`#define STANDARD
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
}`,Op=`#define STANDARD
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
}`,Bp=`#define TOON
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
}`,jp=`#define TOON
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
}`,Hp=`uniform float size;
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
}`,Gp=`uniform vec3 diffuse;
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
}`,Vp=`#include <common>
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
}`,Wp=`uniform vec3 color;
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
}`,qp=`uniform float rotation;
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
}`,Xp=`uniform vec3 diffuse;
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
}`,qe={alphahash_fragment:pu,alphahash_pars_fragment:mu,alphamap_fragment:gu,alphamap_pars_fragment:vu,alphatest_fragment:xu,alphatest_pars_fragment:yu,aomap_fragment:Mu,aomap_pars_fragment:wu,batching_pars_vertex:_u,batching_vertex:Su,begin_vertex:Eu,beginnormal_vertex:Au,bsdfs:Tu,iridescence_fragment:Ru,bumpmap_pars_fragment:ku,clipping_planes_fragment:Iu,clipping_planes_pars_fragment:Cu,clipping_planes_pars_vertex:Pu,clipping_planes_vertex:Nu,color_fragment:Du,color_pars_fragment:Fu,color_pars_vertex:zu,color_vertex:Lu,common:Uu,defaultnormal_vertex:Ou,displacementmap_pars_vertex:Bu,displacementmap_vertex:ju,emissivemap_fragment:Hu,emissivemap_pars_fragment:Gu,colorspace_fragment:Vu,colorspace_pars_fragment:Wu,envmap_fragment:qu,envmap_common_pars_fragment:Xu,envmap_pars_fragment:Ju,envmap_pars_vertex:Ku,envmap_physical_pars_fragment:rb,envmap_vertex:Yu,fog_vertex:Zu,fog_pars_vertex:Qu,fog_fragment:$u,fog_pars_fragment:eb,gradientmap_pars_fragment:tb,lightmap_pars_fragment:ab,lights_lambert_fragment:ib,lights_lambert_pars_fragment:nb,lights_pars_begin:sb,lights_toon_fragment:ob,lights_toon_pars_fragment:cb,lights_phong_fragment:hb,lights_phong_pars_fragment:lb,lights_physical_fragment:db,lights_physical_pars_fragment:fb,lights_fragment_begin:ub,lights_fragment_maps:bb,lights_fragment_end:pb,lightprobes_pars_fragment:mb,logdepthbuf_fragment:gb,logdepthbuf_pars_fragment:vb,logdepthbuf_pars_vertex:xb,logdepthbuf_vertex:yb,map_fragment:Mb,map_pars_fragment:wb,map_particle_fragment:_b,map_particle_pars_fragment:Sb,metalnessmap_fragment:Eb,metalnessmap_pars_fragment:Ab,morphinstance_vertex:Tb,morphcolor_vertex:Rb,morphnormal_vertex:kb,morphtarget_pars_vertex:Ib,morphtarget_vertex:Cb,normal_fragment_begin:Pb,normal_fragment_maps:Nb,normal_pars_fragment:Db,normal_pars_vertex:Fb,normal_vertex:zb,normalmap_pars_fragment:Lb,clearcoat_normal_fragment_begin:Ub,clearcoat_normal_fragment_maps:Ob,clearcoat_pars_fragment:Bb,iridescence_pars_fragment:jb,opaque_fragment:Hb,packing:Gb,premultiplied_alpha_fragment:Vb,project_vertex:Wb,dithering_fragment:qb,dithering_pars_fragment:Xb,roughnessmap_fragment:Jb,roughnessmap_pars_fragment:Kb,shadowmap_pars_fragment:Yb,shadowmap_pars_vertex:Zb,shadowmap_vertex:Qb,shadowmask_pars_fragment:$b,skinbase_vertex:ep,skinning_pars_vertex:tp,skinning_vertex:ap,skinnormal_vertex:ip,specularmap_fragment:np,specularmap_pars_fragment:sp,tonemapping_fragment:rp,tonemapping_pars_fragment:op,transmission_fragment:cp,transmission_pars_fragment:hp,uv_pars_fragment:lp,uv_pars_vertex:dp,uv_vertex:fp,worldpos_vertex:up,background_vert:bp,background_frag:pp,backgroundCube_vert:mp,backgroundCube_frag:gp,cube_vert:vp,cube_frag:xp,depth_vert:yp,depth_frag:Mp,distance_vert:wp,distance_frag:_p,equirect_vert:Sp,equirect_frag:Ep,linedashed_vert:Ap,linedashed_frag:Tp,meshbasic_vert:Rp,meshbasic_frag:kp,meshlambert_vert:Ip,meshlambert_frag:Cp,meshmatcap_vert:Pp,meshmatcap_frag:Np,meshnormal_vert:Dp,meshnormal_frag:Fp,meshphong_vert:zp,meshphong_frag:Lp,meshphysical_vert:Up,meshphysical_frag:Op,meshtoon_vert:Bp,meshtoon_frag:jp,points_vert:Hp,points_frag:Gp,shadow_vert:Vp,shadow_frag:Wp,sprite_vert:qp,sprite_frag:Xp},Es=class extends Zt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let a={width:e,height:e,depth:1},i=[a,a,a,a,a,a];this.texture=new ns(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let a={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new _n(5,5,5),n=new Ce({name:"CubemapFromEquirect",uniforms:qi(a.uniforms),vertexShader:a.vertexShader,fragmentShader:a.fragmentShader,side:Nt,blending:Vi});n.uniforms.tEquirect.value=t;let r=new Ie(i,n),o=t.minFilter;return t.minFilter===Ba&&(t.minFilter=St),new An(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,a=!0,i=!0){let n=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,a,i);e.setRenderTarget(n)}},Po=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new An(1,10,null),this._boxMesh=new Ie(new _n(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let a;return e.mapping===ui||e.mapping===Ti?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ed(this._name)),a=this._cubemapMaterial,a.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Sd(this._name)),a=this._equirectMaterial),a.uniforms.envMap.value=e,this.render(t,0,a),t}render(e,t,a){let i=this._boxMesh,n=this._cubeCamera;i.material=a,n.renderTarget=e,n.activeMipmapLevel=t;let r=e.width>>t;e.viewport.set(0,0,r,r),n.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ed(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Sd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function No(s,e,t){return new Es(s,{minFilter:Ba,generateMipmaps:e,type:ia,colorSpace:Hi,depthBuffer:t})}function Cn(s,e,t){return new Ce({name:s,uniforms:e,vertexShader:qe.cube_vert,fragmentShader:t,side:Nt,blending:Vi,depthTest:!1,depthWrite:!1})}function Sd(s){return Cn(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ed(s){return Cn(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Jp=256,Ad=256,Kp=512,wh=class{constructor(e){this._cubeMapGenerator=new Po(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,a=null){let i=t*9-1,n=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,r=Math.min(Math.max(Ro(6/n),16),Jp),o=Math.min(2*r,Ad),c=2/o,h=2/r,l=Math.max(Math.sqrt(Math.max(n*n-h*h/3-c*c/6,0)),.25*h);a!==null&&a.width!==r&&(a.dispose(),a=null),a===null&&(a=No(r,!1,!1),a.texture.minFilter=St);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Yp());let p=this._blurMaterial.uniforms;return p.envMap.value=d.texture,p.falloff.value=-.5/(l*l),p.level.value=Math.log2(d.width/o),p.sourceSize.value=o,p.radius.value=r>16?Math.ceil(4*l/c):0,this._cubeMapGenerator.render(a,0,this._blurMaterial),a}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,i=e.mapping===ui||e.mapping===Ti?t[0].width||t[0].image.width:t.width/8,n=Math.min(Math.max(Ro(i),Ad),Kp);return this._sourceTarget!==null&&this._sourceTarget.width!==n&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=No(n,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Yp(){return Cn("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var me={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},$a={basic:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:qe.meshbasic_vert,fragmentShader:qe.meshbasic_frag},lambert:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)},envMapIntensity:{value:1}}]),vertexShader:qe.meshlambert_vert,fragmentShader:qe.meshlambert_frag},phong:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:qe.meshphong_vert,fragmentShader:qe.meshphong_frag},standard:{uniforms:qt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag},toon:{uniforms:qt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new $e(0)}}]),vertexShader:qe.meshtoon_vert,fragmentShader:qe.meshtoon_frag},matcap:{uniforms:qt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:qe.meshmatcap_vert,fragmentShader:qe.meshmatcap_frag},points:{uniforms:qt([me.points,me.fog]),vertexShader:qe.points_vert,fragmentShader:qe.points_frag},dashed:{uniforms:qt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qe.linedashed_vert,fragmentShader:qe.linedashed_frag},depth:{uniforms:qt([me.common,me.displacementmap]),vertexShader:qe.depth_vert,fragmentShader:qe.depth_frag},normal:{uniforms:qt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:qe.meshnormal_vert,fragmentShader:qe.meshnormal_frag},sprite:{uniforms:qt([me.sprite,me.fog]),vertexShader:qe.sprite_vert,fragmentShader:qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qe.background_vert,fragmentShader:qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:qe.backgroundCube_vert,fragmentShader:qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qe.cube_vert,fragmentShader:qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qe.equirect_vert,fragmentShader:qe.equirect_frag},distance:{uniforms:qt([me.common,me.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qe.distance_vert,fragmentShader:qe.distance_frag},shadow:{uniforms:qt([me.lights,me.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:qe.shadow_vert,fragmentShader:qe.shadow_frag}};$a.physical={uniforms:qt([$a.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag};var Io={r:0,b:0,g:0},Zp=new Ae,qd=new Be;qd.set(-1,0,0,0,1,0,0,0,1);function Qp(s,e,t,a,i,n){let r=new $e(0),o=i===!0?0:1,c,h,l=null,d=0,p=null,f=new WeakMap,u=null;function b(w){let M=w.isScene===!0?w.background:null;if(M&&M.isTexture){let v=M.mapping;(v===ui||v===Ti||v===ps||v===ms)&&w.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(w):M=e.get(M)}return M}function m(w){let M=w.background,v=f.get(w);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},f.set(w,v));let _=w.backgroundBlurriness;if(v.texture!==M||v.version!==M.pmremVersion||v.blurriness!==_){let R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;u===null&&(u=new wh(s)),v.renderTarget=u.fromTexture(M,_,v.renderTarget),v.texture!==M&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),M.addEventListener("dispose",v.onTextureDispose),v.texture=M),v.version=M.pmremVersion,v.blurriness=_}return v.renderTarget.texture}function g(w){let M=!1,v=b(w);v===null?S(r,o):v&&v.isColor&&(S(v,1),M=!0);let _=s.xr.getEnvironmentBlendMode();_==="additive"?t.buffers.color.setClear(0,0,0,1,n):_==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,n),(s.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(w,M){let v=b(M);v&&v.isCubeTexture?(h===void 0&&(h=new Ie(new _n(1,1,1),new Ce({name:"BackgroundCubeMaterial",uniforms:qi($a.backgroundCube.uniforms),vertexShader:$a.backgroundCube.vertexShader,fragmentShader:$a.backgroundCube.fragmentShader,side:Nt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(_,R,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),a.update(h)),h.material.uniforms.envMap.value=v,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Zp.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(qd),h.material.toneMapped=Ze.getTransfer(v.colorSpace)!==nt,(l!==v||d!==v.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,l=v,d=v.version,p=s.toneMapping),h.layers.enableAll(),w.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Ie(new fa(2,2),new Ce({name:"BackgroundMaterial",uniforms:qi($a.background.uniforms),vertexShader:$a.background.vertexShader,fragmentShader:$a.background.fragmentShader,side:Ya,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),a.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(v.colorSpace)!==nt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(l!==v||d!==v.version||p!==s.toneMapping)&&(c.material.needsUpdate=!0,l=v,d=v.version,p=s.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function S(w,M){w.getRGB(Io,mh(s)),t.buffers.color.setClear(Io.r,Io.g,Io.b,M,n)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,u!==null&&(u.dispose(),u=null)}return{getClearColor:function(){return r},setClearColor:function(w,M=1){r.set(w),o=M,S(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,S(r,o)},render:g,addToRenderList:x,dispose:y}}function $p(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),a={},i=p(null),n=i,r=!1;function o(k,N,I,P,F){let L=!1,z=d(k,P,I,N);n!==z&&(n=z,h(n.object)),L=f(k,P,I,F),L&&u(k,P,I,F),F!==null&&e.update(F,s.ELEMENT_ARRAY_BUFFER),(L||r)&&(r=!1,y(k,N,I,P),F!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function c(){return s.createVertexArray()}function h(k){return s.bindVertexArray(k)}function l(k){return s.deleteVertexArray(k)}function d(k,N,I,P){let F=P.wireframe===!0,L=a[N.id];L===void 0&&(L={},a[N.id]=L);let z=k.isInstancedMesh===!0?k.id:0,V=L[z];V===void 0&&(V={},L[z]=V);let j=V[I.id];j===void 0&&(j={},V[I.id]=j);let J=j[F];return J===void 0&&(J=p(c()),j[F]=J),J}function p(k){let N=[],I=[],P=[];for(let F=0;F<t;F++)N[F]=0,I[F]=0,P[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:I,attributeDivisors:P,object:k,attributes:{},index:null}}function f(k,N,I,P){let F=n.attributes,L=N.attributes,z=0,V=I.getAttributes();for(let j in V)if(V[j].location>=0){let ie=F[j],fe=L[j];if(fe===void 0&&(j==="instanceMatrix"&&k.instanceMatrix&&(fe=k.instanceMatrix),j==="instanceColor"&&k.instanceColor&&(fe=k.instanceColor)),ie===void 0||ie.attribute!==fe||fe&&ie.data!==fe.data)return!0;z++}return n.attributesNum!==z||n.index!==P}function u(k,N,I,P){let F={},L=N.attributes,z=0,V=I.getAttributes();for(let j in V)if(V[j].location>=0){let ie=L[j];ie===void 0&&(j==="instanceMatrix"&&k.instanceMatrix&&(ie=k.instanceMatrix),j==="instanceColor"&&k.instanceColor&&(ie=k.instanceColor));let fe={};fe.attribute=ie,ie&&ie.data&&(fe.data=ie.data),F[j]=fe,z++}n.attributes=F,n.attributesNum=z,n.index=P}function b(){let k=n.newAttributes;for(let N=0,I=k.length;N<I;N++)k[N]=0}function m(k){g(k,0)}function g(k,N){let I=n.newAttributes,P=n.enabledAttributes,F=n.attributeDivisors;I[k]=1,P[k]===0&&(s.enableVertexAttribArray(k),P[k]=1),F[k]!==N&&(s.vertexAttribDivisor(k,N),F[k]=N)}function x(){let k=n.newAttributes,N=n.enabledAttributes;for(let I=0,P=N.length;I<P;I++)N[I]!==k[I]&&(s.disableVertexAttribArray(I),N[I]=0)}function S(k,N,I,P,F,L,z){z===!0?s.vertexAttribIPointer(k,N,I,F,L):s.vertexAttribPointer(k,N,I,P,F,L)}function y(k,N,I,P){b();let F=P.attributes,L=I.getAttributes(),z=N.defaultAttributeValues;for(let V in L){let j=L[V];if(j.location>=0){let J=F[V];if(J===void 0&&(V==="instanceMatrix"&&k.instanceMatrix&&(J=k.instanceMatrix),V==="instanceColor"&&k.instanceColor&&(J=k.instanceColor)),J!==void 0){let ie=J.normalized,fe=J.itemSize,Ue=e.get(J);if(Ue===void 0)continue;let q=Ue.buffer,ae=Ue.type,ge=Ue.bytesPerElement,Ee=ae===s.INT||ae===s.UNSIGNED_INT||J.gpuType===Vr;if(J.isInterleavedBufferAttribute){let oe=J.data,je=oe.isInterleavedBuffer===!0?oe.stride:oe.itemSize,Mt=J.offset;if(oe.isInstancedInterleavedBuffer||oe.isInstancedBufferAttribute){for(let Ne=0;Ne<j.locationSize;Ne++)g(j.location+Ne,oe.meshPerAttribute);k.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let Ne=0;Ne<j.locationSize;Ne++)m(j.location+Ne);s.bindBuffer(s.ARRAY_BUFFER,q);for(let Ne=0;Ne<j.locationSize;Ne++)S(j.location+Ne,fe/j.locationSize,ae,ie,je*ge,(Mt+fe/j.locationSize*Ne)*ge,Ee)}else{if(J.isInstancedBufferAttribute){for(let oe=0;oe<j.locationSize;oe++)g(j.location+oe,J.meshPerAttribute);k.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let oe=0;oe<j.locationSize;oe++)m(j.location+oe);s.bindBuffer(s.ARRAY_BUFFER,q);for(let oe=0;oe<j.locationSize;oe++)S(j.location+oe,fe/j.locationSize,ae,ie,fe*ge,fe/j.locationSize*oe*ge,Ee)}}else if(z!==void 0){let ie=z[V];if(ie!==void 0)switch(ie.length){case 2:s.vertexAttrib2fv(j.location,ie);break;case 3:s.vertexAttrib3fv(j.location,ie);break;case 4:s.vertexAttrib4fv(j.location,ie);break;default:s.vertexAttrib1fv(j.location,ie)}}}}x()}function w(){R();for(let k in a){let N=a[k];for(let I in N){let P=N[I];for(let F in P){let L=P[F];for(let z in L)l(L[z].object),delete L[z];delete P[F]}}delete a[k]}}function M(k){if(a[k.id]===void 0)return;let N=a[k.id];for(let I in N){let P=N[I];for(let F in P){let L=P[F];for(let z in L)l(L[z].object),delete L[z];delete P[F]}}delete a[k.id]}function v(k){for(let N in a){let I=a[N];for(let P in I){let F=I[P];if(F[k.id]===void 0)continue;let L=F[k.id];for(let z in L)l(L[z].object),delete L[z];delete F[k.id]}}}function _(k){for(let N in a){let I=a[N],P=k.isInstancedMesh===!0?k.id:0,F=I[P];if(F!==void 0){for(let L in F){let z=F[L];for(let V in z)l(z[V].object),delete z[V];delete F[L]}delete I[P],Object.keys(I).length===0&&delete a[N]}}}function R(){E(),r=!0,n!==i&&(n=i,h(n.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:M,releaseStatesOfObject:_,releaseStatesOfProgram:v,initAttributes:b,enableAttribute:m,disableUnusedAttributes:x}}function em(s,e,t){let a;function i(c){a=c}function n(c,h){s.drawArrays(a,c,h),t.update(h,a,1)}function r(c,h,l){l!==0&&(s.drawArraysInstanced(a,c,h,l),t.update(h,a,l))}function o(c,h,l){if(l===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(a,c,0,h,0,l);let p=0;for(let f=0;f<l;f++)p+=h[f];t.update(p,a,1)}this.setMode=i,this.render=n,this.renderInstances=r,this.renderMultiDraw=o}function tm(s,e,t,a){let i;function n(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let v=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(v){return!(v!==na&&a.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){let _=v===ia&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==pa&&v!==Wt&&!_&&a.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=t.precision!==void 0?t.precision:"highp",l=c(h);l!==h&&(ke("WebGLRenderer:",h,"not supported, using",l,"instead."),h=l);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&ke("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),u=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:n,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:p,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:u,maxTextureSize:b,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:x,maxVaryings:S,maxFragmentUniforms:y,maxSamples:w,samples:M}}function am(s){let e=this,t=null,a=0,i=!1,n=!1,r=new La,o=new Be,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,p){let f=d.length!==0||p||a!==0||i;return i=p,a=d.length,f},this.beginShadows=function(){n=!0,l(null)},this.endShadows=function(){n=!1},this.setGlobalState=function(d,p){t=l(d,p,0)},this.setState=function(d,p,f){let u=d.clippingPlanes,b=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!i||u===null||u.length===0||n&&!m)n?l(null):h();else{let x=n?0:a,S=x*4,y=g.clippingState||null;c.value=y,y=l(u,p,S,f);for(let w=0;w!==S;++w)y[w]=t[w];g.clippingState=y,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=x}};function h(){c.value!==t&&(c.value=t,c.needsUpdate=a>0),e.numPlanes=a,e.numIntersection=0}function l(d,p,f,u){let b=d!==null?d.length:0,m=null;if(b!==0){if(m=c.value,u!==!0||m===null){let g=f+b*4,x=p.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,y=f;S!==b;++S,y+=4)r.copy(d[S]).applyMatrix4(x,o),r.normal.toArray(m,y),m[y+3]=r.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}var Td=256,im=3,nm=20,Xd=256,Jd=16,sm=3,rm=new O,om=new $e,Do=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Po(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,a=.1,i=100,n={}){let{size:r=256,position:o=rm}=n,c=this._renderer;this._setSize(r);let h=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,p=c.autoClearColor,f=c.autoClearDepth,u=c.autoClearStencil,b=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,b===null&&(e.background=c.getClearColor(om));let m=new An(a,i,l);return m.position.copy(o),m.update(c,e),c.autoClear=d,c.autoClearColor=p,c.autoClearDepth=f,c.autoClearStencil=u,e.background=b,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(h,t)),this._applyPMREM(h),h}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Td,Ro(e))}_fromTexture(e,t){e.mapping===ui||e.mapping===Ti?this._setSize(e.image.length===0?Td:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let a=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(a),a}_allocateTarget(){let e=this._cubeSize,t=No(e,!1,!1),a=Math.log2(e)-im;for(let i=0;i<=a;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,a=this._sourceTarget;return(a===null||a.width!==t||e&&a.depthBuffer===!1)&&(a!==null&&a.dispose(),this._sourceTarget=No(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=cm(),this._integrationMaterial=hm());let t=this._cubeSize,a=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let n=this._integrationMaterial.uniforms;n.envMap.value=this._sourceTarget.texture,n.sourceLod.value=Math.log2(t/Jd);for(let r=0;r<=a;r++){let o=s.lodToRoughness(r,a);if(r>a-sm)n.roughness.value=o,this._cubeMapGenerator.render(e,r,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Xd*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=c,this._cubeMapGenerator.render(e,r,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=lm());let a=this._blurMaterial,i=a.uniforms,n=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=n.texture,this._cubeMapGenerator.render(e,0,a),i.envMap.value=e.texture,this._cubeMapGenerator.render(n,0,a)}};function cm(){return Cn("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Xd}u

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
	`)}function hm(){return Cn("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Jd}},`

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
	`)}function lm(){return Cn("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${nm}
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
	`)}function dm(s){let e=new WeakMap,t=new WeakMap,a=null;function i(p,f=!1){return p==null?null:f?r(p):n(p)}function n(p){if(p&&p.isTexture){let f=p.mapping;if(f===ps||f===ms)if(e.has(p)){let u=e.get(p).texture;return o(u,p.mapping)}else{let u=p.image;if(u&&u.height>0){let b=new Es(u.height);return b.fromEquirectangularTexture(s,p),e.set(p,b),p.addEventListener("dispose",h),o(b.texture,p.mapping)}else return null}}return p}function r(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){let f=p.mapping,u=f===ps||f===ms,b=f===ui||f===Ti;if(u||b){let m=t.get(p),g=m!==void 0?m.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==g)return a===null&&(a=new Do(s)),m=u?a.fromEquirectangular(p,m):a.fromCubemap(p,m),m.texture.pmremVersion=p.pmremVersion,t.set(p,m),m.texture;if(m!==void 0)return m.texture;{let x=p.image;return u&&x&&x.height>0||b&&x&&c(x)?(a===null&&(a=new Do(s)),m=u?a.fromEquirectangular(p):a.fromCubemap(p),m.texture.pmremVersion=p.pmremVersion,t.set(p,m),p.addEventListener("dispose",l),m.texture):null}}}return p}function o(p,f){return f===ps?p.mapping=ui:f===ms&&(p.mapping=Ti),p}function c(p){let f=0,u=6;for(let b=0;b<u;b++)p[b]!==void 0&&f++;return f===u}function h(p){let f=p.target;f.removeEventListener("dispose",h);let u=e.get(f);u!==void 0&&(e.delete(f),u.dispose())}function l(p){let f=p.target;f.removeEventListener("dispose",l);let u=t.get(f);u!==void 0&&(t.delete(f),u.dispose())}function d(){e=new WeakMap,t=new WeakMap,a!==null&&(a.dispose(),a=null)}return{get:i,dispose:d}}function fm(s){let e={};function t(a){if(e[a]!==void 0)return e[a];let i=s.getExtension(a);return e[a]=i,i}return{has:function(a){return t(a)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(a){let i=t(a);return i===null&&Xa("WebGLRenderer: "+a+" extension not supported."),i}}}function um(s,e,t,a){let i={},n=new WeakMap,r=new FinalizationRegistry(u=>delete i[u]);function o(u){c(u.target)}function c(u){u.index!==null&&e.remove(u.index);for(let m in u.attributes)e.remove(u.attributes[m]);u.removeEventListener("dispose",o),delete i[u.id],r.unregister(u);let b=n.get(u);b&&(e.remove(b),n.delete(u)),a.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function h(u,b){return i[b.id]!==void 0||(b.addEventListener("dispose",o),i[b.id]=new WeakRef(b),r.register(b,b.id,b),t.memory.geometries++),b}function l(u){let b=u.attributes;for(let m in b)e.update(b[m],s.ARRAY_BUFFER)}function d(u){let b=u.index,m=u.attributes.position,g=0;if(m===void 0)return;let x=b!==null?b.count:m.count-1,S=m.count>=65535?as:ts,y=new S(Math.ceil(x/3)*6,1),w=y.array;if(b!==null){let v=b.array;g=b.version;for(let _=0,R=0;_<x;_+=3){let E=v[_+0],k=v[_+1],N=v[_+2];w[R++]=E,w[R++]=k,w[R++]=k,w[R++]=N,w[R++]=N,w[R++]=E}}else{g=m.version;for(let v=0,_=0;v<x;v+=3){let R=v+0,E=v+1,k=v+2;w[_++]=R,w[_++]=E,w[_++]=E,w[_++]=k,w[_++]=k,w[_++]=R}}y.version=g;let M=n.get(u);M&&e.remove(M),n.set(u,y)}function p(u){let b=n.get(u);if(b){let m=u.index;m!==null&&b.version<m.version&&d(u)}else d(u);return n.get(u)}function f(){for(let u in i){let b=i[u].deref();b!==void 0&&c(b)}}return{get:h,update:l,getWireframeAttribute:p,dispose:f}}function bm(s,e,t){let a;function i(d){a=d}let n,r;function o(d){n=d.type,r=d.bytesPerElement}function c(d,p){s.drawElements(a,p,n,d*r),t.update(p,a,1)}function h(d,p,f){f!==0&&(s.drawElementsInstanced(a,p,n,d*r,f),t.update(p,a,f))}function l(d,p,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(a,p,0,n,d,0,f);let b=0;for(let m=0;m<f;m++)b+=p[m];t.update(b,a,1)}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=l}function pm(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function a(n,r,o){switch(t.calls++,r){case s.TRIANGLES:t.triangles+=o*(n/3);break;case s.LINES:t.lines+=o*(n/2);break;case s.LINE_STRIP:t.lines+=o*(n-1);break;case s.LINE_LOOP:t.lines+=o*n;break;case s.POINTS:t.points+=o*n;break;default:ze("WebGLInfo: Unknown draw mode:",r);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:a}}function mm(s,e,t){let a=new WeakMap,i=new Re;function n(r,o,c){let h=r.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=l!==void 0?l.length:0,p=a.get(o);if(p===void 0||p.count!==d){let R=function(){v.dispose(),a.delete(o),o.removeEventListener("dispose",R)};p!==void 0&&p.texture.dispose();let f=o.morphAttributes.position!==void 0,u=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],S=0;f===!0&&(S=1),u===!0&&(S=2),b===!0&&(S=3);let y=o.attributes.position.count*S,w=1;y>e.maxTextureSize&&(w=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let M=new Float32Array(y*w*4*d),v=new Qn(M,y,w,d);v.type=Wt,v.needsUpdate=!0;let _=S*4;for(let E=0;E<d;E++){let k=m[E],N=g[E],I=x[E],P=y*w*4*E;for(let F=0;F<k.count;F++){let L=F*_;f===!0&&(i.fromBufferAttribute(k,F),M[P+L+0]=i.x,M[P+L+1]=i.y,M[P+L+2]=i.z,M[P+L+3]=0),u===!0&&(i.fromBufferAttribute(N,F),M[P+L+4]=i.x,M[P+L+5]=i.y,M[P+L+6]=i.z,M[P+L+7]=0),b===!0&&(i.fromBufferAttribute(I,F),M[P+L+8]=i.x,M[P+L+9]=i.y,M[P+L+10]=i.z,M[P+L+11]=I.itemSize===4?i.w:1)}}p={count:d,texture:v,size:new xe(y,w)},a.set(o,p),o.addEventListener("dispose",R)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",r.morphTexture,t);else{let f=0;for(let b=0;b<h.length;b++)f+=h[b];let u=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",u),c.getUniforms().setValue(s,"morphTargetInfluences",h)}c.getUniforms().setValue(s,"morphTargetsTexture",p.texture,t),c.getUniforms().setValue(s,"morphTargetsTextureSize",p.size)}return{update:n}}function gm(s,e,t,a,i){let n=new WeakMap;function r(h){let l=i.render.frame,d=h.geometry,p=e.get(h,d);if(n.get(p)!==l&&(e.update(p),n.set(p,l)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),n.get(h)!==l&&(t.update(h.instanceMatrix,s.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,s.ARRAY_BUFFER),n.set(h,l))),h.isSkinnedMesh){let f=h.skeleton;n.get(f)!==l&&(f.update(),n.set(f,l))}return p}function o(){n=new WeakMap}function c(h){let l=h.target;l.removeEventListener("dispose",c),a.releaseStatesOfObject(l),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var vm={[Jc]:"LINEAR_TONE_MAPPING",[Kc]:"REINHARD_TONE_MAPPING",[Yc]:"CINEON_TONE_MAPPING",[Zc]:"ACES_FILMIC_TONE_MAPPING",[$c]:"AGX_TONE_MAPPING",[eh]:"NEUTRAL_TONE_MAPPING",[Qc]:"CUSTOM_TONE_MAPPING"};function xm(s,e,t,a,i,n){let r=new Zt(e,t,{type:s,depthBuffer:i,stencilBuffer:n,samples:a?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,h=null,l=new at;l.setAttribute("position",new Qe([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Qe([0,2,0,0,2,0],2));let d=new Tr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),p=new Ie(l,d),f=new En(-1,1,1,-1,0,1),u=null,b=null,m=!1,g,x=null,S=[],y=!1,w=performance.now();this.setSize=function(M,v){r.setSize(M,v),o!==null&&o.setSize(M,v),c!==null&&c.setSize(M,v);for(let _=0;_<S.length;_++){let R=S[_];R.setSize&&R.setSize(M,v)}},this.setEffects=function(M){S=M,y=S.length>0&&S[0].isRenderPass===!0;let v=r.width,_=r.height;S.length>0&&o===null&&(o=new Zt(v,_,{type:ia,depthBuffer:!1,stencilBuffer:!1}),c=new Zt(v,_,{type:ia,depthBuffer:!1,stencilBuffer:!1}));let R=i===!0&&S.some(E=>E.needsDepthTexture===!0);R!==(r.depthTexture!==null)&&(R===!0&&h===null&&(h=new Ua(v,_),n===!0&&(h.format=Za,h.type=Wi)),r.dispose(),r.depthTexture=R?h:null,r.resolveDepthBuffer=R,r.storeMultisampledDepthBuffer=R);for(let E=0;E<S.length;E++){let k=S[E];k.setSize&&k.setSize(v,_),R&&k.needsDepthTexture===!0&&k.setDepthTexture&&k.setDepthTexture(h)}},this.begin=function(M,v){if(m||M.toneMapping===Ra&&S.length===0)return!1;if(x=v,v!==null){let _=v.width,R=v.height;(r.width!==_||r.height!==R)&&this.setSize(_,R)}return y===!1&&M.setRenderTarget(r),g=M.toneMapping,M.toneMapping=Ra,!0},this.hasRenderPass=function(){return y},this.end=function(M){M.toneMapping=g,m=!0;let v=performance.now(),_=(v-w)/1e3;w=v;let R=r,E=o;for(let k=0;k<S.length;k++){let N=S[k];N.enabled!==!1&&(N.render(M,E,R,_),N.needsSwap!==!1&&(R=E,E=E===o?c:o))}if(u!==M.outputColorSpace||b!==M.toneMapping){u=M.outputColorSpace,b=M.toneMapping,d.defines={},Ze.getTransfer(u)===nt&&(d.defines.SRGB_TRANSFER="");let k=vm[b];k&&(d.defines[k]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(x),M.render(p,f),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h!==null&&h.dispose(),l.dispose(),d.dispose()}}var Kd=new Lt,Yd=new Ua(1,1),Zd=new ss(1),Qd=new Qn,$d=new _r,ef=new ns,Rd=[],kd=[],Id=new Float32Array(16),Cd=new Float32Array(9),Pd=new Float32Array(4);function Pn(s,e,t){let a=s[0];if(a<=0||a>0)return s;let i=e*t,n=Rd[i];if(n===void 0&&(n=new Float32Array(i),Rd[i]=n),e!==0){a.toArray(n,0);for(let r=1,o=0;r!==e;++r)o+=t,s[r].toArray(n,o)}return n}function It(s,e){if(s.length!==e.length)return!1;for(let t=0,a=s.length;t<a;t++)if(s[t]!==e[t])return!1;return!0}function Ct(s,e){for(let t=0,a=e.length;t<a;t++)s[t]=e[t]}function zo(s,e){let t=kd[e];t===void 0&&(t=new Int32Array(e),kd[e]=t);for(let a=0;a!==e;++a)t[a]=s.allocateTextureUnit();return t}function ym(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Mm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;s.uniform2fv(this.addr,e),Ct(t,e)}}function wm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(It(t,e))return;s.uniform3fv(this.addr,e),Ct(t,e)}}function _m(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;s.uniform4fv(this.addr,e),Ct(t,e)}}function Sm(s,e){let t=this.cache,a=e.elements;if(a===void 0){if(It(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Ct(t,e)}else{if(It(t,a))return;Pd.set(a),s.uniformMatrix2fv(this.addr,!1,Pd),Ct(t,a)}}function Em(s,e){let t=this.cache,a=e.elements;if(a===void 0){if(It(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Ct(t,e)}else{if(It(t,a))return;Cd.set(a),s.uniformMatrix3fv(this.addr,!1,Cd),Ct(t,a)}}function Am(s,e){let t=this.cache,a=e.elements;if(a===void 0){if(It(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Ct(t,e)}else{if(It(t,a))return;Id.set(a),s.uniformMatrix4fv(this.addr,!1,Id),Ct(t,a)}}function Tm(s,e){let t=this.cache;e=Number(e),t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function Rm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;s.uniform2iv(this.addr,e),Ct(t,e)}}function km(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;s.uniform3iv(this.addr,e),Ct(t,e)}}function Im(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;s.uniform4iv(this.addr,e),Ct(t,e)}}function Cm(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Pm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;s.uniform2uiv(this.addr,e),Ct(t,e)}}function Nm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;s.uniform3uiv(this.addr,e),Ct(t,e)}}function Dm(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;s.uniform4uiv(this.addr,e),Ct(t,e)}}function Lo(s){return s.version===0&&(s.compareFunction=fh,s.needsUpdate=!0),s}function Fm(s,e,t){let a=this.cache,i=t.allocateTextureUnit();a[0]!==i&&(s.uniform1i(this.addr,i),a[0]=i);let n;this.type===s.SAMPLER_2D_SHADOW?n=Lo(Yd):n=Kd,t.setTexture2D(e||n,i)}function zm(s,e,t){let a=this.cache,i=t.allocateTextureUnit();a[0]!==i&&(s.uniform1i(this.addr,i),a[0]=i),t.setTexture3D(e||$d,i)}function Lm(s,e,t){let a=this.cache,i=t.allocateTextureUnit();a[0]!==i&&(s.uniform1i(this.addr,i),a[0]=i);let n;this.type===s.SAMPLER_CUBE_SHADOW?n=Lo(Zd):n=ef,t.setTextureCube(e||n,i)}function Um(s,e,t){let a=this.cache,i=t.allocateTextureUnit();a[0]!==i&&(s.uniform1i(this.addr,i),a[0]=i),t.setTexture2DArray(e||Qd,i)}function Om(s){switch(s){case 5126:return ym;case 35664:return Mm;case 35665:return wm;case 35666:return _m;case 35674:return Sm;case 35675:return Em;case 35676:return Am;case 5124:case 35670:return Tm;case 35667:case 35671:return Rm;case 35668:case 35672:return km;case 35669:case 35673:return Im;case 5125:return Cm;case 36294:return Pm;case 36295:return Nm;case 36296:return Dm;case 35678:case 36198:case 36298:case 36306:case 35682:return Fm;case 35679:case 36299:case 36307:return zm;case 35680:case 36300:case 36308:case 36293:return Lm;case 36289:case 36303:case 36311:case 36292:return Um}}function Bm(s,e){s.uniform1fv(this.addr,e)}function jm(s,e){let t=Pn(e,this.size,2);s.uniform2fv(this.addr,t)}function Hm(s,e){let t=Pn(e,this.size,3);s.uniform3fv(this.addr,t)}function Gm(s,e){let t=Pn(e,this.size,4);s.uniform4fv(this.addr,t)}function Vm(s,e){let t=Pn(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function Wm(s,e){let t=Pn(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function qm(s,e){let t=Pn(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Xm(s,e){s.uniform1iv(this.addr,e)}function Jm(s,e){s.uniform2iv(this.addr,e)}function Km(s,e){s.uniform3iv(this.addr,e)}function Ym(s,e){s.uniform4iv(this.addr,e)}function Zm(s,e){s.uniform1uiv(this.addr,e)}function Qm(s,e){s.uniform2uiv(this.addr,e)}function $m(s,e){s.uniform3uiv(this.addr,e)}function eg(s,e){s.uniform4uiv(this.addr,e)}function tg(s,e,t){let a=this.cache,i=e.length,n=zo(t,i);It(a,n)||(s.uniform1iv(this.addr,n),Ct(a,n));let r;this.type===s.SAMPLER_2D_SHADOW?r=Lo(Yd):r=Kd;for(let o=0;o!==i;++o)t.setTexture2D(e[o]||r,n[o])}function ag(s,e,t){let a=this.cache,i=e.length,n=zo(t,i);It(a,n)||(s.uniform1iv(this.addr,n),Ct(a,n));for(let r=0;r!==i;++r)t.setTexture3D(e[r]||$d,n[r])}function ig(s,e,t){let a=this.cache,i=e.length,n=zo(t,i);It(a,n)||(s.uniform1iv(this.addr,n),Ct(a,n));let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Lo(Zd):r=ef;for(let o=0;o!==i;++o)t.setTextureCube(e[o]||r,n[o])}function ng(s,e,t){let a=this.cache,i=e.length,n=zo(t,i);It(a,n)||(s.uniform1iv(this.addr,n),Ct(a,n));for(let r=0;r!==i;++r)t.setTexture2DArray(e[r]||Qd,n[r])}function sg(s){switch(s){case 5126:return Bm;case 35664:return jm;case 35665:return Hm;case 35666:return Gm;case 35674:return Vm;case 35675:return Wm;case 35676:return qm;case 5124:case 35670:return Xm;case 35667:case 35671:return Jm;case 35668:case 35672:return Km;case 35669:case 35673:return Ym;case 5125:return Zm;case 36294:return Qm;case 36295:return $m;case 36296:return eg;case 35678:case 36198:case 36298:case 36306:case 35682:return tg;case 35679:case 36299:case 36307:return ag;case 35680:case 36300:case 36308:case 36293:return ig;case 36289:case 36303:case 36311:case 36292:return ng}}var _h=class{constructor(e,t,a){this.id=e,this.addr=a,this.cache=[],this.type=t.type,this.setValue=Om(t.type)}},Sh=class{constructor(e,t,a){this.id=e,this.addr=a,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=sg(t.type)}},Eh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,a){let i=this.seq;for(let n=0,r=i.length;n!==r;++n){let o=i[n];o.setValue(e,t[o.id],a)}}},yh=/(\w+)(\])?(\[|\.)?/g;function Nd(s,e){s.seq.push(e),s.map[e.id]=e}function rg(s,e,t){let a=s.name,i=a.length;for(yh.lastIndex=0;;){let n=yh.exec(a),r=yh.lastIndex,o=n[1],c=n[2]==="]",h=n[3];if(c&&(o=o|0),h===void 0||h==="["&&r+2===i){Nd(t,h===void 0?new _h(o,s,e):new Sh(o,s,e));break}else{let d=t.map[o];d===void 0&&(d=new Eh(o),Nd(t,d)),t=d}}}var In=class{constructor(e,t){this.seq=[],this.map={};let a=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<a;++r){let o=e.getActiveUniform(t,r),c=e.getUniformLocation(t,o.name);rg(o,c,this)}let i=[],n=[];for(let r of this.seq)r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(r):n.push(r);i.length>0&&(this.seq=i.concat(n))}setValue(e,t,a,i){let n=this.map[t];n!==void 0&&n.setValue(e,a,i)}setOptional(e,t,a){let i=t[a];i!==void 0&&this.setValue(e,a,i)}static upload(e,t,a,i){for(let n=0,r=t.length;n!==r;++n){let o=t[n],c=a[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){let a=[];for(let i=0,n=e.length;i!==n;++i){let r=e[i];r.id in t&&a.push(r)}return a}};function Dd(s,e,t){let a=s.createShader(e);return s.shaderSource(a,t),s.compileShader(a),a}var og=37297,cg=0;function hg(s,e){let t=s.split(`
`),a=[],i=Math.max(e-6,0),n=Math.min(e+6,t.length);for(let r=i;r<n;r++){let o=r+1;a.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return a.join(`
`)}var Fd=new Be;function lg(s){Ze._getMatrix(Fd,Ze.workingColorSpace,s);let e=`mat3( ${Fd.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(s)){case Kn:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return ke("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function zd(s,e,t){let a=s.getShaderParameter(e,s.COMPILE_STATUS),n=(s.getShaderInfoLog(e)||"").trim();if(a&&n==="")return"";let r=/ERROR: 0:(\d+)/.exec(n);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+n+`

`+hg(s.getShaderSource(e),o)}else return n}function dg(s,e){let t=lg(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var fg={[Jc]:"Linear",[Kc]:"Reinhard",[Yc]:"Cineon",[Zc]:"ACESFilmic",[$c]:"AgX",[eh]:"Neutral",[Qc]:"Custom"};function ug(s,e){let t=fg[e];return t===void 0?(ke("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Co=new O;function bg(){Ze.getLuminanceCoefficients(Co);let s=Co.x.toFixed(4),e=Co.y.toFixed(4),t=Co.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function pg(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ss).join(`
`)}function mg(s){let e=[];for(let t in s){let a=s[t];a!==!1&&e.push("#define "+t+" "+a)}return e.join(`
`)}function gg(s,e){let t={},a=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<a;i++){let n=s.getActiveAttrib(e,i),r=n.name,o=1;n.type===s.FLOAT_MAT2&&(o=2),n.type===s.FLOAT_MAT3&&(o=3),n.type===s.FLOAT_MAT4&&(o=4),t[r]={type:n.type,location:s.getAttribLocation(e,r),locationSize:o}}return t}function Ss(s){return s!==""}function Ld(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Ud(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var vg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ah(s){return s.replace(vg,xg)}function xg(s,e){let t=qe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ah(t)}var yg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Od(s){return s.replace(yg,Mg)}function Mg(s,e,t,a){let i="";for(let n=parseInt(e);n<parseInt(t);n++)i+=a.replace(/\[\s*i\s*\]/g,"[ "+n+" ]").replace(/UNROLLED_LOOP_INDEX/g,n);return i}function Bd(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var wg={[fs]:"SHADOWMAP_TYPE_PCF",[Tn]:"SHADOWMAP_TYPE_VSM"};function _g(s){return wg[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Sg={[Ti]:"ENVMAP_MODE_REFRACTION"};function Eg(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Sg[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Ag={[Xc]:"ENVMAP_BLENDING_MULTIPLY",[ad]:"ENVMAP_BLENDING_MIX",[id]:"ENVMAP_BLENDING_ADD"};function Tg(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Ag[s.combine]||"ENVMAP_BLENDING_NONE"}function Rg(s,e,t,a){let i=s.getContext(),n=t.defines,r=t.vertexShader,o=t.fragmentShader,c=_g(t),h=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",l=Eg(t),d=Tg(t),p=pg(t),f=mg(n),u=i.createProgram(),b,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(b=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ss).join(`
`),b.length>0&&(b+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ss).join(`
`),m.length>0&&(m+=`
`)):(b=[Bd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ss).join(`
`),m=[Bd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ra?"#define TONE_MAPPING":"",t.toneMapping!==Ra?qe.tonemapping_pars_fragment:"",t.toneMapping!==Ra?ug("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qe.colorspace_pars_fragment,dg("linearToOutputTexel",t.outputColorSpace),bg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ss).join(`
`)),r=Ah(r),r=Ld(r,t),r=Ud(r,t),o=Ah(o),o=Ld(o,t),o=Ud(o,t),r=Od(r),o=Od(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,b=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+b,m=["#define varying in",t.glslVersion===ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=g+b+r,S=g+m+o,y=Dd(i,i.VERTEX_SHADER,x),w=Dd(i,i.FRAGMENT_SHADER,S);i.attachShader(u,y),i.attachShader(u,w),t.index0AttributeName!==void 0?i.bindAttribLocation(u,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(u,0,"position"),i.linkProgram(u);function M(E){if(s.debug.checkShaderErrors){let k=i.getProgramInfoLog(u)||"",N=i.getShaderInfoLog(y)||"",I=i.getShaderInfoLog(w)||"",P=k.trim(),F=N.trim(),L=I.trim(),z=!0,V=!0;if(i.getProgramParameter(u,i.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,u,y,w);else{let j=zd(i,y,"vertex"),J=zd(i,w,"fragment");ze("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(u,i.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+P+`
`+j+`
`+J)}else P!==""?ke("WebGLProgram: Program Info Log:",P):(F===""||L==="")&&(V=!1);V&&(E.diagnostics={runnable:z,programLog:P,vertexShader:{log:F,prefix:b},fragmentShader:{log:L,prefix:m}})}i.deleteShader(y),i.deleteShader(w),v=new In(i,u),_=gg(i,u)}let v;this.getUniforms=function(){return v===void 0&&M(this),v};let _;this.getAttributes=function(){return _===void 0&&M(this),_};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(u,og)),R},this.destroy=function(){a.releaseStatesOfProgram(this),i.deleteProgram(u),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=cg++,this.cacheKey=e,this.usedTimes=1,this.program=u,this.vertexShader=y,this.fragmentShader=w,this}var kg=0,Th=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,a){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(a)===!1&&(i.add(a),a.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let a of t)a.usedTimes--,a.usedTimes===0&&this.shaderCache.delete(a.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,a=t.get(e);return a===void 0&&(a=new Set,t.set(e,a)),a}_getShaderStage(e){let t=this.shaderCache,a=t.get(e);return a===void 0&&(a=new Rh(e),t.set(e,a)),a}},Rh=class{constructor(e){this.id=kg++,this.code=e,this.usedTimes=0}};function Ig(s){return s===Ri||s===Ms||s===ws}function Cg(s,e,t,a,i,n){let r=new $n,o=new Th,c=new Set,h=[],l=new Map,d=a.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function u(v,_,R,E,k,N){let I=E.fog,P=k.geometry,F=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?E.environment:null,L=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,z=e.get(v.envMap||F,L),V=p[v.type],j=a.precision;v.precision!==null&&(j=a.getMaxPrecision(v.precision),j!==v.precision&&ke("WebGLProgram.getParameters:",v.precision,"not supported, using",j,"instead."));let J=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,ie=J!==void 0?J.length:0,fe=0;P.morphAttributes.position!==void 0&&(fe=1),P.morphAttributes.normal!==void 0&&(fe=2),P.morphAttributes.color!==void 0&&(fe=3);let Ue,q,ae,ge;if(V){let pe=$a[V];Ue=pe.vertexShader,q=pe.fragmentShader}else{Ue=v.vertexShader,q=v.fragmentShader;let pe=o.getVertexShaderStage(v),We=o.getFragmentShaderStage(v);o.update(v,pe,We),ae=pe.id,ge=We.id}let Ee=s.getRenderTarget(),oe=s.state.buffers.depth.getReversed(),je=k.isInstancedMesh===!0,Mt=k.isBatchedMesh===!0,Ne=!!v.map,st=!!v.matcap,pt=!!z,Ke=pt&&z.isPMREMTexture===!0,Ft=!!v.aoMap,xt=!!v.lightMap,xa=!!v.bumpMap&&v.wireframe===!1,mt=!!v.normalMap,Ia=!!v.displacementMap,zt=!!v.emissiveMap,oa=!!v.metalnessMap,ya=!!v.roughnessMap,Ma=v.anisotropy>0,B=v.clearcoat>0,wa=v.diffuseRoughness>0,gt=v.dispersion>0,vt=v.retroreflectivity>0,ce=v.iridescence>0,Tt=v.sheen>0,De=v.transmission>0,He=Ma&&!!v.anisotropyMap,C=B&&!!v.clearcoatMap,A=B&&!!v.clearcoatNormalMap,H=B&&!!v.clearcoatRoughnessMap,$=wa&&!!v.diffuseRoughnessMap,Q=ce&&!!v.iridescenceMap,se=ce&&!!v.iridescenceThicknessMap,he=Tt&&!!v.sheenColorMap,Y=Tt&&!!v.sheenRoughnessMap,Z=!!v.specularMap,re=!!v.specularColorMap,ye=!!v.specularIntensityMap,D=De&&!!v.transmissionMap,K=De&&!!v.thicknessMap,ee=!!v.gradientMap,ne=!!v.alphaMap,ue=v.alphaTest>0,be=!!v.alphaHash,Fe=!!v.extensions,te=Ra;v.toneMapped&&(Ee===null||Ee.isXRRenderTarget===!0)&&(te=s.toneMapping);let Ve=Ke?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Se={shaderID:V,shaderType:v.type,shaderName:v.name,vertexShader:Ue,fragmentShader:q,defines:v.defines,customVertexShaderID:ae,customFragmentShaderID:ge,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:j,batching:Mt,batchingColor:Mt&&k._colorsTexture!==null,instancing:je,instancingColor:je&&k.instanceColor!==null,instancingMorph:je&&k.morphTexture!==null,outputColorSpace:Ee===null?s.outputColorSpace:Ee.isXRRenderTarget===!0?Ee.texture.colorSpace:Ze.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Ne,matcap:st,envMap:pt,envMapMode:pt&&z.mapping,envMapPMREM:Ke,envMapMaxLod:Ke?Ve.length-1:null,envMapSize:Ke?Ve[0].width:null,aoMap:Ft,lightMap:xt,bumpMap:xa,normalMap:mt,displacementMap:Ia,emissiveMap:zt,normalMapObjectSpace:mt&&v.normalMapType===od,normalMapTangentSpace:mt&&v.normalMapType===hh,packedNormalMap:mt&&v.normalMapType===hh&&Ig(v.normalMap.format),metalnessMap:oa,roughnessMap:ya,anisotropy:Ma,anisotropyMap:He,clearcoat:B,clearcoatMap:C,clearcoatNormalMap:A,clearcoatRoughnessMap:H,diffuseRoughness:wa,diffuseRoughnessMap:$,dispersion:gt,retroreflection:vt,iridescence:ce,iridescenceMap:Q,iridescenceThicknessMap:se,sheen:Tt,sheenColorMap:he,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:re,specularIntensityMap:ye,transmission:De,transmissionMap:D,thicknessMap:K,gradientMap:ee,opaque:v.transparent===!1&&v.blending===Rn&&v.alphaToCoverage===!1,alphaMap:ne,alphaTest:ue,alphaHash:be,combine:v.combine,mapUv:Ne&&f(v.map.channel),aoMapUv:Ft&&f(v.aoMap.channel),lightMapUv:xt&&f(v.lightMap.channel),bumpMapUv:xa&&f(v.bumpMap.channel),normalMapUv:mt&&f(v.normalMap.channel),displacementMapUv:Ia&&f(v.displacementMap.channel),emissiveMapUv:zt&&f(v.emissiveMap.channel),metalnessMapUv:oa&&f(v.metalnessMap.channel),roughnessMapUv:ya&&f(v.roughnessMap.channel),anisotropyMapUv:He&&f(v.anisotropyMap.channel),clearcoatMapUv:C&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:A&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:$&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:se&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:he&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:Y&&f(v.sheenRoughnessMap.channel),specularMapUv:Z&&f(v.specularMap.channel),specularColorMapUv:re&&f(v.specularColorMap.channel),specularIntensityMapUv:ye&&f(v.specularIntensityMap.channel),transmissionMapUv:D&&f(v.transmissionMap.channel),thicknessMapUv:K&&f(v.thicknessMap.channel),alphaMapUv:ne&&f(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(mt||Ma),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!P.attributes.uv&&(Ne||ne),fog:!!I,useFog:v.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&mt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:oe,skinning:k.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:fe,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(pe=>pe.texture!==null).length,numClippingPlanes:n.numPlanes,numClipIntersection:n.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:te,decodeVideoTexture:Ne&&v.map.isVideoTexture===!0&&Ze.getTransfer(v.map.colorSpace)===nt,decodeVideoTextureEmissive:zt&&v.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(v.emissiveMap.colorSpace)===nt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===ut,flipSided:v.side===Nt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Fe&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&v.extensions.multiDraw===!0||Mt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Se.vertexUv1s=c.has(1),Se.vertexUv2s=c.has(2),Se.vertexUv3s=c.has(3),c.clear(),Se}function b(v){let _=[];if(v.shaderID?_.push(v.shaderID):(_.push(v.customVertexShaderID),_.push(v.customFragmentShaderID)),v.defines!==void 0)for(let R in v.defines)_.push(R),_.push(v.defines[R]);return v.isRawShaderMaterial===!1&&(m(_,v),g(_,v)),_.push(v.customProgramCacheKey),_.join()}function m(v,_){v.push(_.precision),v.push(_.outputColorSpace),v.push(_.envMapMode),v.push(_.envMapPMREM),v.push(_.envMapMaxLod),v.push(_.envMapSize),v.push(_.mapUv),v.push(_.alphaMapUv),v.push(_.lightMapUv),v.push(_.aoMapUv),v.push(_.bumpMapUv),v.push(_.normalMapUv),v.push(_.displacementMapUv),v.push(_.emissiveMapUv),v.push(_.metalnessMapUv),v.push(_.roughnessMapUv),v.push(_.anisotropyMapUv),v.push(_.clearcoatMapUv),v.push(_.clearcoatNormalMapUv),v.push(_.clearcoatRoughnessMapUv),v.push(_.diffuseRoughnessMapUv),v.push(_.iridescenceMapUv),v.push(_.iridescenceThicknessMapUv),v.push(_.sheenColorMapUv),v.push(_.sheenRoughnessMapUv),v.push(_.specularMapUv),v.push(_.specularColorMapUv),v.push(_.specularIntensityMapUv),v.push(_.transmissionMapUv),v.push(_.thicknessMapUv),v.push(_.combine),v.push(_.fogExp2),v.push(_.sizeAttenuation),v.push(_.morphTargetsCount),v.push(_.numSunLights),v.push(_.numDirLights),v.push(_.numPointLights),v.push(_.numSpotLights),v.push(_.numSpotLightMaps),v.push(_.numHemiLights),v.push(_.numRectAreaLights),v.push(_.numSunLightShadows),v.push(_.numDirLightShadows),v.push(_.numPointLightShadows),v.push(_.numSpotLightShadows),v.push(_.numSpotLightShadowsWithMaps),v.push(_.numLightProbeGrids),v.push(_.shadowMapType),v.push(_.toneMapping),v.push(_.numClippingPlanes),v.push(_.numClipIntersection),v.push(_.depthPacking)}function g(v,_){r.disableAll(),_.instancing&&r.enable(0),_.instancingColor&&r.enable(1),_.instancingMorph&&r.enable(2),_.matcap&&r.enable(3),_.envMap&&r.enable(4),_.normalMapObjectSpace&&r.enable(5),_.normalMapTangentSpace&&r.enable(6),_.clearcoat&&r.enable(7),_.iridescence&&r.enable(8),_.alphaTest&&r.enable(9),_.vertexColors&&r.enable(10),_.vertexAlphas&&r.enable(11),_.vertexUv1s&&r.enable(12),_.vertexUv2s&&r.enable(13),_.vertexUv3s&&r.enable(14),_.vertexTangents&&r.enable(15),_.anisotropy&&r.enable(16),_.alphaHash&&r.enable(17),_.batching&&r.enable(18),_.dispersion&&r.enable(19),_.retroreflection&&r.enable(24),_.diffuseRoughness&&r.enable(25),_.batchingColor&&r.enable(20),_.gradientMap&&r.enable(21),_.packedNormalMap&&r.enable(22),_.vertexNormals&&r.enable(23),v.push(r.mask),r.disableAll(),_.fog&&r.enable(0),_.useFog&&r.enable(1),_.flatShading&&r.enable(2),_.logarithmicDepthBuffer&&r.enable(3),_.reversedDepthBuffer&&r.enable(4),_.skinning&&r.enable(5),_.morphTargets&&r.enable(6),_.morphNormals&&r.enable(7),_.morphColors&&r.enable(8),_.premultipliedAlpha&&r.enable(9),_.shadowMapEnabled&&r.enable(10),_.doubleSided&&r.enable(11),_.flipSided&&r.enable(12),_.useDepthPacking&&r.enable(13),_.dithering&&r.enable(14),_.transmission&&r.enable(15),_.sheen&&r.enable(16),_.opaque&&r.enable(17),_.pointsUvs&&r.enable(18),_.decodeVideoTexture&&r.enable(19),_.decodeVideoTextureEmissive&&r.enable(20),_.alphaToCoverage&&r.enable(21),_.numLightProbeGrids>0&&r.enable(22),_.hasPositionAttribute&&r.enable(23),v.push(r.mask)}function x(v){let _=p[v.type],R;if(_){let E=$a[_];R=Md.clone(E.uniforms)}else R=v.uniforms;return R}function S(v,_){let R=l.get(_);return R!==void 0?++R.usedTimes:(R=new Rg(s,_,v,i),h.push(R),l.set(_,R)),R}function y(v){if(--v.usedTimes===0){let _=h.indexOf(v);h[_]=h[h.length-1],h.pop(),l.delete(v.cacheKey),v.destroy()}}function w(v){o.remove(v)}function M(){o.dispose()}return{getParameters:u,getProgramCacheKey:b,getUniforms:x,acquireProgram:S,releaseProgram:y,releaseShaderCache:w,programs:h,dispose:M}}function Pg(){let s=new WeakMap;function e(r){return s.has(r)}function t(r){let o=s.get(r);return o===void 0&&(o={},s.set(r,o)),o}function a(r){s.delete(r)}function i(r,o,c){s.get(r)[o]=c}function n(){s=new WeakMap}return{has:e,get:t,remove:a,update:i,dispose:n}}function Ng(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function jd(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Hd(){let s=[],e=0,t=[],a=[],i=[];function n(){e=0,t.length=0,a.length=0,i.length=0}function r(p){let f=0;return p.isInstancedMesh&&(f+=2),p.isSkinnedMesh&&(f+=1),f}function o(p,f,u,b,m,g){let x=s[e];return x===void 0?(x={id:p.id,object:p,geometry:f,material:u,materialVariant:r(p),groupOrder:b,renderOrder:p.renderOrder,z:m,group:g},s[e]=x):(x.id=p.id,x.object=p,x.geometry=f,x.material=u,x.materialVariant=r(p),x.groupOrder=b,x.renderOrder=p.renderOrder,x.z=m,x.group=g),e++,x}function c(p,f,u,b,m,g,x){x.reversedDepth===!0&&(m=-m);let S=o(p,f,u,b,m,g);u.transmission>0?a.push(S):u.transparent===!0?i.push(S):t.push(S)}function h(p,f,u,b,m,g){let x=o(p,f,u,b,m,g);u.transmission>0?a.unshift(x):u.transparent===!0?i.unshift(x):t.unshift(x)}function l(p,f){t.length>1&&t.sort(p||Ng),a.length>1&&a.sort(f||jd),i.length>1&&i.sort(f||jd)}function d(){for(let p=e,f=s.length;p<f;p++){let u=s[p];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:t,transmissive:a,transparent:i,init:n,push:c,unshift:h,finish:d,sort:l}}function Dg(){let s=new WeakMap;function e(a,i){let n=s.get(a),r;return n===void 0?(r=new Hd,s.set(a,[r])):i>=n.length?(r=new Hd,n.push(r)):r=n[i],r}function t(){s=new WeakMap}return{get:e,dispose:t}}function Fg(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new $e};break;case"SpotLight":t={position:new O,direction:new O,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new O,halfWidth:new O,halfHeight:new O};break}return s[e.id]=t,t}}}function zg(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var Lg=0;function Ug(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function Og(s){let e=new Fg,t=zg(),a={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new O,n=new Ae,r=new Ae;function o(h){let l=0,d=0,p=0,f=0,u=0,b=0,m=0,g=0,x=0,S=0,y=0,w=0,M=0,v=0,_=0,R=0;h.sort(Ug);for(let k=0,N=h.length;k<N;k++){let I=h[k],P=I.color,F=I.intensity,L=I.distance,z=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Ri?z=I.shadow.map.texture:z=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)l+=P.r*F,d+=P.g*F,p+=P.b*F;else if(I.isSunLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,J=t.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),a.sunShadow[u]=J,a.sunShadowMap[u]=z;let ie=j.getViewportCount();for(let fe=0;fe<ie;fe++)a.sunShadowMatrix[b+fe]=j.getMatrix(fe),a.sunShadowCascade[b+fe]=j._cascadeData[fe];b+=ie,u++}a.sun[f]=V,f++}else if(I.isDirectionalLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,J=t.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,a.directionalShadow[m]=J,a.directionalShadowMap[m]=z,a.directionalShadowMatrix[m]=I.shadow.matrix,w++}a.directional[m]=V,m++}else if(I.isSpotLight){let V=e.get(I);V.position.setFromMatrixPosition(I.matrixWorld),V.color.copy(P).multiplyScalar(F),V.distance=L,V.coneCos=Math.cos(I.angle),V.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),V.decay=I.decay,a.spot[x]=V;let j=I.shadow;if(I.map&&(a.spotLightMap[_]=I.map,_++,j.updateMatrices(I),I.castShadow&&R++),a.spotLightMatrix[x]=j.matrix,I.castShadow){let J=t.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,a.spotShadow[x]=J,a.spotShadowMap[x]=z,v++}x++}else if(I.isRectAreaLight){let V=e.get(I);V.color.copy(P).multiplyScalar(F),V.halfWidth.set(I.width*.5,0,0),V.halfHeight.set(0,I.height*.5,0),a.rectArea[S]=V,S++}else if(I.isPointLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),V.distance=I.distance,V.decay=I.decay,I.castShadow){let j=I.shadow,J=t.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,J.shadowCameraNear=j.camera.near,J.shadowCameraFar=j.camera.far,a.pointShadow[g]=J,a.pointShadowMap[g]=z,a.pointShadowMatrix[g]=I.shadow.matrix,M++}a.point[g]=V,g++}else if(I.isHemisphereLight){let V=e.get(I);V.skyColor.copy(I.color).multiplyScalar(F),V.groundColor.copy(I.groundColor).multiplyScalar(F),a.hemi[y]=V,y++}}S>0&&(s.has("OES_texture_float_linear")===!0?(a.rectAreaLTC1=me.LTC_FLOAT_1,a.rectAreaLTC2=me.LTC_FLOAT_2):(a.rectAreaLTC1=me.LTC_HALF_1,a.rectAreaLTC2=me.LTC_HALF_2)),a.ambient[0]=l,a.ambient[1]=d,a.ambient[2]=p;let E=a.hash;(E.sunLength!==f||E.directionalLength!==m||E.pointLength!==g||E.spotLength!==x||E.rectAreaLength!==S||E.hemiLength!==y||E.numSunShadows!==u||E.numDirectionalShadows!==w||E.numPointShadows!==M||E.numSpotShadows!==v||E.numSpotMaps!==_)&&(a.sun.length=f,a.directional.length=m,a.spot.length=x,a.rectArea.length=S,a.point.length=g,a.hemi.length=y,a.sunShadow.length=u,a.sunShadowMap.length=u,a.sunShadowMatrix.length=b,a.sunShadowCascade.length=b,a.directionalShadow.length=w,a.directionalShadowMap.length=w,a.directionalShadowMatrix.length=w,a.pointShadow.length=M,a.pointShadowMap.length=M,a.pointShadowMatrix.length=M,a.spotShadow.length=v,a.spotShadowMap.length=v,a.spotLightMatrix.length=v+_-R,a.spotLightMap.length=_,a.numSpotLightShadowsWithMaps=R,E.sunLength=f,E.directionalLength=m,E.pointLength=g,E.spotLength=x,E.rectAreaLength=S,E.hemiLength=y,E.numSunShadows=u,E.numDirectionalShadows=w,E.numPointShadows=M,E.numSpotShadows=v,E.numSpotMaps=_,a.version=Lg++)}function c(h,l){let d=0,p=0,f=0,u=0,b=0,m=0,g=l.matrixWorldInverse;for(let x=0,S=h.length;x<S;x++){let y=h[x];if(y.isSunLight){let w=a.sun[d];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),d++}else if(y.isDirectionalLight){let w=a.directional[p];w.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(g),p++}else if(y.isSpotLight){let w=a.spot[u];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(g),u++}else if(y.isRectAreaLight){let w=a.rectArea[b];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),r.identity(),n.copy(y.matrixWorld),n.premultiply(g),r.extractRotation(n),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),b++}else if(y.isPointLight){let w=a.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let w=a.hemi[m];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:a}}function Gd(s){let e=new Og(s),t=[],a=[],i=[];function n(d){l.camera=d,t.length=0,a.length=0,i.length=0}function r(d){d.isLightProbeGrid?i.push(d):t.push(d)}function o(d){a.push(d)}function c(){e.setup(t),i.sort((d,p)=>d.priority-p.priority||d.id-p.id)}function h(d){e.setupView(t,d)}let l={lightsArray:t,shadowsArray:a,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:n,state:l,setupLights:c,setupLightsView:h,pushLight:r,pushShadow:o}}function Bg(s){let e=new WeakMap;function t(i,n=0){let r=e.get(i),o;return r===void 0?(o=new Gd(s),e.set(i,[o])):n>=r.length?(o=new Gd(s),r.push(o)):o=r[n],o}function a(){e=new WeakMap}return{get:t,dispose:a}}var jg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Hg=`uniform sampler2D shadow_pass;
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
}`,Gg=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Vg=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Vd=new Ae,_s=new O,Mh=new O;function Wg(s,e,t){let a=new li,i=new xe,n=new xe,r=new Re,o=new Rr,c=new kr,h={},l=t.maxTextureSize,d={[Ya]:Nt,[Nt]:Ya,[ut]:ut},p=new Ce({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xe},radius:{value:4}},vertexShader:jg,fragmentShader:Hg}),f=p.clone();f.defines.HORIZONTAL_PASS=1;let u=new at;u.setAttribute("position",new Ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Ie(u,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fs;let g=this.type;this.render=function(M,v,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===Hl&&(ke("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fs);let R=s.getRenderTarget(),E=s.getActiveCubeFace(),k=s.getActiveMipmapLevel(),N=s.state;N.setBlending(Vi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let I=g!==this.type;I&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(F=>F.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,F=M.length;P<F;P++){let L=M[P],z=L.shadow;if(z===void 0){ke("WebGLShadowMap:",L,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let V=z.getFrameExtents();i.multiply(V),n.copy(z.mapSize),(i.x>l||i.y>l)&&(i.x>l&&(n.x=Math.floor(l/V.x),i.x=n.x*V.x,z.mapSize.x=n.x),i.y>l&&(n.y=Math.floor(l/V.y),i.y=n.y*V.y,z.mapSize.y=n.y));let j=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=j,z.map===null||I===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Tn){if(L.isPointLight){ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Zt(i.x,i.y,{format:Ri,type:ia,minFilter:St,magFilter:St,generateMipmaps:!1}),z.map.texture.name=L.name+".shadowMap",z.map.depthTexture=new Ua(i.x,i.y,Wt),z.map.depthTexture.name=L.name+".shadowMapDepth",z.map.depthTexture.format=Aa,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=tt,z.map.depthTexture.magFilter=tt}else L.isPointLight?(z.map=new Es(i.x),z.map.depthTexture=new ss(i.x,ma)):(z.map=new Zt(i.x,i.y),z.map.depthTexture=new Ua(i.x,i.y,ma)),z.map.depthTexture.name=L.name+".shadowMap",z.map.depthTexture.format=Aa,this.type===fs?(z.map.depthTexture.compareFunction=j?dh:lh,z.map.depthTexture.minFilter=St,z.map.depthTexture.magFilter=St):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=tt,z.map.depthTexture.magFilter=tt);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==i.x||z.map.height!==i.y)&&z.map.setSize(i.x,i.y);let J=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();L.isPointLight!==!0&&z.updateMatrices(L,_);let ie=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:_.layers;for(let fe=0;fe<J;fe++){let Ue=z.getCamera(fe);if(L.isPointLight){let q=z.camera,ae=z.matrix,ge=L.distance||q.far;ge!==q.far&&(q.far=ge,q.updateProjectionMatrix()),_s.setFromMatrixPosition(L.matrixWorld),q.position.copy(_s),Mh.copy(q.position),Mh.add(Gg[fe]),q.up.copy(Vg[fe]),q.lookAt(Mh),q.updateMatrixWorld(),ae.makeTranslation(-_s.x,-_s.y,-_s.z),Vd.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Vd,q.coordinateSystem,q.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,fe),s.clear();else{fe===0&&(s.setRenderTarget(z.map),s.clear());let q=z.getViewport(fe);r.set(n.x*q.x,n.y*q.y,n.x*q.z,n.y*q.w),N.viewport(r)}a=z.getFrustum(fe),y(v,_,Ue,L,ie,this.type)}z.isPointLightShadow!==!0&&this.type===Tn&&x(z,_),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(R,E,k)};function x(M,v){let _=e.update(b);p.defines.VSM_SAMPLES!==M.blurSamples&&(p.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new Zt(i.x,i.y,{format:Ri,type:ia}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),p.uniforms.shadow_pass.value=M.map.depthTexture,p.uniforms.resolution.value.set(M.map.width,M.map.height),p.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(v,null,_,p,b,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(v,null,_,f,b,null)}function S(M,v,_,R){let E=null,k=_.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(k!==void 0)E=k;else if(E=_.isPointLight===!0?c:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let N=E.uuid,I=v.uuid,P=h[N];P===void 0&&(P={},h[N]=P);let F=P[I];F===void 0&&(F=E.clone(),P[I]=F,v.addEventListener("dispose",w)),E=F}if(E.visible=v.visible,E.wireframe=v.wireframe,R===Tn?E.side=v.shadowSide!==null?v.shadowSide:v.side:E.side=v.shadowSide!==null?v.shadowSide:d[v.side],E.alphaMap=v.alphaMap,E.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,E.map=v.map,E.clipShadows=v.clipShadows,E.clippingPlanes=v.clippingPlanes,E.clipIntersection=v.clipIntersection,E.displacementMap=v.displacementMap,E.displacementScale=v.displacementScale,E.displacementBias=v.displacementBias,E.wireframeLinewidth=v.wireframeLinewidth,E.linewidth=v.linewidth,_.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let N=s.properties.get(E);N.light=_}return E}function y(M,v,_,R,E,k){if(M.visible===!1)return;if(M.layers.test(E)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&k===Tn)&&(!M.frustumCulled||M.intersectsFrustum(a))){M.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,M.matrixWorld);let P=e.update(M),F=M.material;if(Array.isArray(F)){let L=P.groups;for(let z=0,V=L.length;z<V;z++){let j=L[z],J=F[j.materialIndex];if(J&&J.visible){let ie=S(M,J,R,k);M.onBeforeShadow(s,M,v,_,P,ie,j),s.renderBufferDirect(_,null,P,ie,M,j),M.onAfterShadow(s,M,v,_,P,ie,j)}}}else if(F.visible){let L=S(M,F,R,k);M.onBeforeShadow(s,M,v,_,P,L,null),s.renderBufferDirect(_,null,P,L,M,null),M.onAfterShadow(s,M,v,_,P,L,null)}}let I=M.children;for(let P=0,F=I.length;P<F;P++)y(I[P],v,_,R,E,k)}function w(M){M.target.removeEventListener("dispose",w);for(let _ in h){let R=h[_],E=M.target.uuid;E in R&&(R[E].dispose(),delete R[E])}}}function qg(s,e){function t(){let D=!1,K=new Re,ee=null,ne=new Re(0,0,0,0);return{setMask:function(ue){ee!==ue&&!D&&(s.colorMask(ue,ue,ue,ue),ee=ue)},setLocked:function(ue){D=ue},setClear:function(ue,be,Fe,te,Ve){Ve===!0&&(ue*=te,be*=te,Fe*=te),K.set(ue,be,Fe,te),ne.equals(K)===!1&&(s.clearColor(ue,be,Fe,te),ne.copy(K))},reset:function(){D=!1,ee=null,ne.set(-1,0,0,0)}}}function a(){let D=!1,K=!1,ee=null,ne=null,ue=null;return{setReversed:function(be){if(K!==be){let Fe=e.get("EXT_clip_control");be?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),K=be;let te=ue;ue=null,this.setClear(te)}},getReversed:function(){return K},setTest:function(be){be?oe(s.DEPTH_TEST):je(s.DEPTH_TEST)},setMask:function(be){ee!==be&&!D&&(s.depthMask(be),ee=be)},setFunc:function(be){if(K&&(be=gd[be]),ne!==be){switch(be){case fr:s.depthFunc(s.NEVER);break;case un:s.depthFunc(s.ALWAYS);break;case ur:s.depthFunc(s.LESS);break;case bn:s.depthFunc(s.LEQUAL);break;case br:s.depthFunc(s.EQUAL);break;case pr:s.depthFunc(s.GEQUAL);break;case mr:s.depthFunc(s.GREATER);break;case gr:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ne=be}},setLocked:function(be){D=be},setClear:function(be){ue!==be&&(ue=be,K&&(be=1-be),s.clearDepth(be))},reset:function(){D=!1,ee=null,ne=null,ue=null,K=!1}}}function i(){let D=!1,K=null,ee=null,ne=null,ue=null,be=null,Fe=null,te=null,Ve=null;return{setTest:function(Se){D||(Se?oe(s.STENCIL_TEST):je(s.STENCIL_TEST))},setMask:function(Se){K!==Se&&!D&&(s.stencilMask(Se),K=Se)},setFunc:function(Se,pe,We){(ee!==Se||ne!==pe||ue!==We)&&(s.stencilFunc(Se,pe,We),ee=Se,ne=pe,ue=We)},setOp:function(Se,pe,We){(be!==Se||Fe!==pe||te!==We)&&(s.stencilOp(Se,pe,We),be=Se,Fe=pe,te=We)},setLocked:function(Se){D=Se},setClear:function(Se){Ve!==Se&&(s.clearStencil(Se),Ve=Se)},reset:function(){D=!1,K=null,ee=null,ne=null,ue=null,be=null,Fe=null,te=null,Ve=null}}}let n=new t,r=new a,o=new i,c={},h=new WeakMap,l={},d={},p={},f=new WeakMap,u=[],b=null,m=!1,g=null,x=null,S=null,y=null,w=null,M=null,v=null,_=new $e(0,0,0),R=0,E=!1,k=null,N=null,I=null,P=null,F=null,L=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,V=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(j)[1]),z=V>=1):j.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),z=V>=2);let J=null,ie={},fe=s.getParameter(s.SCISSOR_BOX),Ue=s.getParameter(s.VIEWPORT),q=new Re().fromArray(fe),ae=new Re().fromArray(Ue);function ge(D,K,ee,ne){let ue=new Uint8Array(4),be=s.createTexture();s.bindTexture(D,be),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Fe=0;Fe<ee;Fe++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(K,0,s.RGBA,1,1,ne,0,s.RGBA,s.UNSIGNED_BYTE,ue):s.texImage2D(K+Fe,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ue);return be}let Ee={};Ee[s.TEXTURE_2D]=ge(s.TEXTURE_2D,s.TEXTURE_2D,1),Ee[s.TEXTURE_CUBE_MAP]=ge(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ee[s.TEXTURE_2D_ARRAY]=ge(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ee[s.TEXTURE_3D]=ge(s.TEXTURE_3D,s.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),o.setClear(0),oe(s.DEPTH_TEST),r.setFunc(bn),mt(!1),Ia(Gc),oe(s.CULL_FACE),xt(Vi);function oe(D){l[D]!==!0&&(s.enable(D),l[D]=!0)}function je(D){l[D]!==!1&&(s.disable(D),l[D]=!1)}function Mt(D,K){return D===s.FRAMEBUFFER?p[s.DRAW_FRAMEBUFFER]===K&&p[s.READ_FRAMEBUFFER]===K?!1:(s.bindFramebuffer(s.FRAMEBUFFER,K),p[s.DRAW_FRAMEBUFFER]=K,p[s.READ_FRAMEBUFFER]=K,!0):p[D]===K?!1:(s.bindFramebuffer(D,K),p[D]=K,!0)}function Ne(D){return D===s.FRAMEBUFFER&&(D=s.DRAW_FRAMEBUFFER),p[D]||null}function st(D,K){let ee=u,ne=!1;if(D){ee=f.get(K),ee===void 0&&(ee=[],f.set(K,ee));let ue=D.textures;if(ee.length!==ue.length||ee[0]!==s.COLOR_ATTACHMENT0){for(let be=0,Fe=ue.length;be<Fe;be++)ee[be]=s.COLOR_ATTACHMENT0+be;ee.length=ue.length,ne=!0}}else ee[0]!==s.BACK&&(ee[0]=s.BACK,ne=!0);ne&&s.drawBuffers(ee)}function pt(D){return b!==D?(s.useProgram(D),b=D,!0):!1}let Ke={[Oa]:s.FUNC_ADD,[Gl]:s.FUNC_SUBTRACT,[Vl]:s.FUNC_REVERSE_SUBTRACT};Ke[Wl]=s.MIN,Ke[jr]=s.MAX;let Ft={[us]:s.ZERO,[bt]:s.ONE,[Hr]:s.SRC_COLOR,[qc]:s.SRC_ALPHA,[Zl]:s.SRC_ALPHA_SATURATE,[Kl]:s.DST_COLOR,[Xl]:s.DST_ALPHA,[ql]:s.ONE_MINUS_SRC_COLOR,[bs]:s.ONE_MINUS_SRC_ALPHA,[Yl]:s.ONE_MINUS_DST_COLOR,[Jl]:s.ONE_MINUS_DST_ALPHA,[Ql]:s.CONSTANT_COLOR,[$l]:s.ONE_MINUS_CONSTANT_COLOR,[ed]:s.CONSTANT_ALPHA,[td]:s.ONE_MINUS_CONSTANT_ALPHA};function xt(D,K,ee,ne,ue,be,Fe,te,Ve,Se){if(D===Vi){m===!0&&(je(s.BLEND),m=!1);return}if(m===!1&&(oe(s.BLEND),m=!0),D!==ba){if(D!==g||Se!==E){if((x!==Oa||w!==Oa)&&(s.blendEquation(s.FUNC_ADD),x=Oa,w=Oa),Se)switch(D){case Rn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case aa:s.blendFunc(s.ONE,s.ONE);break;case Vc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Wc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:ze("WebGLState: Invalid blending: ",D);break}else switch(D){case Rn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case aa:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Vc:ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Wc:ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ze("WebGLState: Invalid blending: ",D);break}S=null,y=null,M=null,v=null,_.set(0,0,0),R=0,g=D,E=Se}return}ue=ue||K,be=be||ee,Fe=Fe||ne,(K!==x||ue!==w)&&(s.blendEquationSeparate(Ke[K],Ke[ue]),x=K,w=ue),(ee!==S||ne!==y||be!==M||Fe!==v)&&(s.blendFuncSeparate(Ft[ee],Ft[ne],Ft[be],Ft[Fe]),S=ee,y=ne,M=be,v=Fe),(te.equals(_)===!1||Ve!==R)&&(s.blendColor(te.r,te.g,te.b,Ve),_.copy(te),R=Ve),g=D,E=!1}function xa(D,K){D.side===ut?je(s.CULL_FACE):oe(s.CULL_FACE);let ee=D.side===Nt;K&&(ee=!ee),mt(ee),D.blending===Rn&&D.transparent===!1?xt(Vi):xt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),r.setFunc(D.depthFunc),r.setTest(D.depthTest),r.setMask(D.depthWrite),n.setMask(D.colorWrite);let ne=D.stencilWrite;o.setTest(ne),ne&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),oa(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?oe(s.SAMPLE_ALPHA_TO_COVERAGE):je(s.SAMPLE_ALPHA_TO_COVERAGE)}function mt(D){k!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),k=D)}function Ia(D){D!==Bl?(oe(s.CULL_FACE),D!==N&&(D===Gc?s.cullFace(s.BACK):D===jl?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):je(s.CULL_FACE),N=D}function zt(D){D!==I&&(z&&s.lineWidth(D),I=D)}function oa(D,K,ee){D?(oe(s.POLYGON_OFFSET_FILL),(P!==K||F!==ee)&&(P=K,F=ee,r.getReversed()&&(K=-K,ee=-ee),s.polygonOffset(K,ee))):je(s.POLYGON_OFFSET_FILL)}function ya(D){D?oe(s.SCISSOR_TEST):je(s.SCISSOR_TEST)}function Ma(D){D===void 0&&(D=s.TEXTURE0+L-1),J!==D&&(s.activeTexture(D),J=D)}function B(D,K,ee){ee===void 0&&(J===null?ee=s.TEXTURE0+L-1:ee=J);let ne=ie[ee];ne===void 0&&(ne={type:void 0,texture:void 0},ie[ee]=ne),(ne.type!==D||ne.texture!==K)&&(J!==ee&&(s.activeTexture(ee),J=ee),s.bindTexture(D,K||Ee[D]),ne.type=D,ne.texture=K)}function wa(){let D=ie[J];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function gt(){try{s.compressedTexImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function vt(){try{s.compressedTexImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function ce(){try{s.texSubImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function Tt(){try{s.texSubImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function De(){try{s.compressedTexSubImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function He(){try{s.compressedTexSubImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function C(){try{s.texStorage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function A(){try{s.texStorage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function H(){try{s.texImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function $(){try{s.texImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function Q(D){return d[D]!==void 0?d[D]:s.getParameter(D)}function se(D,K){d[D]!==K&&(s.pixelStorei(D,K),d[D]=K)}function he(D){q.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),q.copy(D))}function Y(D){ae.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),ae.copy(D))}function Z(D,K){let ee=h.get(K);ee===void 0&&(ee=new WeakMap,h.set(K,ee));let ne=ee.get(D);ne===void 0&&(ne=s.getUniformBlockIndex(K,D.name),s.uniformBlockBinding(K,ne,ne),ee.set(D,ne))}function re(D,K,ee){let ue=h.get(K).get(D);c[ue]!==ee&&(s.bindBufferBase(s.UNIFORM_BUFFER,ue,ee),c[ue]=ee)}function ye(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),l={},d={},J=null,ie={},p={},c={},f=new WeakMap,u=[],b=null,m=!1,g=null,x=null,S=null,y=null,w=null,M=null,v=null,_=new $e(0,0,0),R=0,E=!1,k=null,N=null,I=null,P=null,F=null,q.set(0,0,s.canvas.width,s.canvas.height),ae.set(0,0,s.canvas.width,s.canvas.height),n.reset(),r.reset(),o.reset()}return{buffers:{color:n,depth:r,stencil:o},enable:oe,disable:je,bindFramebuffer:Mt,getBoundFramebuffer:Ne,drawBuffers:st,useProgram:pt,setBlending:xt,setMaterial:xa,setFlipSided:mt,setCullFace:Ia,setLineWidth:zt,setPolygonOffset:oa,setScissorTest:ya,activeTexture:Ma,bindTexture:B,unbindTexture:wa,compressedTexImage2D:gt,compressedTexImage3D:vt,texImage2D:H,texImage3D:$,pixelStorei:se,getParameter:Q,updateUBOMapping:Z,uniformBlockBinding:re,texStorage2D:C,texStorage3D:A,texSubImage2D:ce,texSubImage3D:Tt,compressedTexSubImage2D:De,compressedTexSubImage3D:He,scissor:he,viewport:Y,reset:ye}}function Xg(s,e,t,a,i,n,r){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new xe,l=new WeakMap,d=new Set,p,f=new WeakMap,u=new Set,b=new FinalizationRegistry(C=>u.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,A){return m?new OffscreenCanvas(C,A):pn("canvas")}function x(C,A,H){let $=1,Q=He(C);if((Q.width>H||Q.height>H)&&($=H/Math.max(Q.width,Q.height)),$<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let se=Math.floor($*Q.width),he=Math.floor($*Q.height);p===void 0&&(p=g(se,he));let Y=A?g(se,he):p;return Y.width=se,Y.height=he,Y.getContext("2d").drawImage(C,0,0,se,he),ke("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+se+"x"+he+")."),Y}else return"data"in C&&ke("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),C;return C}function S(C){return C.type===Wt&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function y(C){s.generateMipmap(C)}function w(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(C,A,H,$,Q,se=!1){if(C!==null){if(s[C]!==void 0)return s[C];ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let he;$&&(he=e.get("EXT_texture_norm16"),he||ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=A;if(A===s.RED&&(H===s.FLOAT&&(Y=s.R32F),H===s.HALF_FLOAT&&(Y=s.R16F),H===s.UNSIGNED_BYTE&&(Y=s.R8),H===s.UNSIGNED_SHORT&&he&&(Y=he.R16_EXT),H===s.SHORT&&he&&(Y=he.R16_SNORM_EXT)),A===s.RED_INTEGER&&(H===s.UNSIGNED_BYTE&&(Y=s.R8UI),H===s.UNSIGNED_SHORT&&(Y=s.R16UI),H===s.UNSIGNED_INT&&(Y=s.R32UI),H===s.BYTE&&(Y=s.R8I),H===s.SHORT&&(Y=s.R16I),H===s.INT&&(Y=s.R32I)),A===s.RG&&(H===s.FLOAT&&(Y=s.RG32F),H===s.HALF_FLOAT&&(Y=s.RG16F),H===s.UNSIGNED_BYTE&&(Y=s.RG8),H===s.UNSIGNED_SHORT&&he&&(Y=he.RG16_EXT),H===s.SHORT&&he&&(Y=he.RG16_SNORM_EXT)),A===s.RG_INTEGER&&(H===s.UNSIGNED_BYTE&&(Y=s.RG8UI),H===s.UNSIGNED_SHORT&&(Y=s.RG16UI),H===s.UNSIGNED_INT&&(Y=s.RG32UI),H===s.BYTE&&(Y=s.RG8I),H===s.SHORT&&(Y=s.RG16I),H===s.INT&&(Y=s.RG32I)),A===s.RGB_INTEGER&&(H===s.UNSIGNED_BYTE&&(Y=s.RGB8UI),H===s.UNSIGNED_SHORT&&(Y=s.RGB16UI),H===s.UNSIGNED_INT&&(Y=s.RGB32UI),H===s.BYTE&&(Y=s.RGB8I),H===s.SHORT&&(Y=s.RGB16I),H===s.INT&&(Y=s.RGB32I)),A===s.RGBA_INTEGER&&(H===s.UNSIGNED_BYTE&&(Y=s.RGBA8UI),H===s.UNSIGNED_SHORT&&(Y=s.RGBA16UI),H===s.UNSIGNED_INT&&(Y=s.RGBA32UI),H===s.BYTE&&(Y=s.RGBA8I),H===s.SHORT&&(Y=s.RGBA16I),H===s.INT&&(Y=s.RGBA32I)),A===s.RGB&&(H===s.UNSIGNED_SHORT&&he&&(Y=he.RGB16_EXT),H===s.SHORT&&he&&(Y=he.RGB16_SNORM_EXT),H===s.UNSIGNED_INT_5_9_9_9_REV&&(Y=s.RGB9_E5),H===s.UNSIGNED_INT_10F_11F_11F_REV&&(Y=s.R11F_G11F_B10F)),A===s.RGBA){let Z=se?Kn:Ze.getTransfer(Q);H===s.FLOAT&&(Y=s.RGBA32F),H===s.HALF_FLOAT&&(Y=s.RGBA16F),H===s.UNSIGNED_BYTE&&(Y=Z===nt?s.SRGB8_ALPHA8:s.RGBA8),H===s.UNSIGNED_SHORT&&he&&(Y=he.RGBA16_EXT),H===s.SHORT&&he&&(Y=he.RGBA16_SNORM_EXT),H===s.UNSIGNED_SHORT_4_4_4_4&&(Y=s.RGBA4),H===s.UNSIGNED_SHORT_5_5_5_1&&(Y=s.RGB5_A1)}return(Y===s.R16F||Y===s.R32F||Y===s.RG16F||Y===s.RG32F||Y===s.RGBA16F||Y===s.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function v(C,A){let H;return C?A===null||A===ma||A===Wi?H=s.DEPTH24_STENCIL8:A===Wt?H=s.DEPTH32F_STENCIL8:A===kn&&(H=s.DEPTH24_STENCIL8,ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ma||A===Wi?H=s.DEPTH_COMPONENT24:A===Wt?H=s.DEPTH_COMPONENT32F:A===kn&&(H=s.DEPTH_COMPONENT16),H}function _(C,A){return S(C)===!0||C.isFramebufferTexture&&C.minFilter!==tt&&C.minFilter!==St?Math.log2(Math.max(A.width,A.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?A.mipmaps.length:1}function R(C){let A=new WeakRef(C);a.get(C).__ref=A,u.add(A),b.register(C,A,A)}function E(C){let A=a.get(C).__ref;A!==void 0&&(u.delete(A),b.unregister(A))}function k(C){I(C.target)}function N(C){P(C.target)}function I(C){C.removeEventListener("dispose",k),E(C),L(C),C.isVideoTexture&&l.delete(C),C.isHTMLTexture&&d.delete(C)}function P(C){C.removeEventListener("dispose",N),E(C),V(C)}function F(){for(let C of u){let A=C.deref();A!==void 0&&(A.isRenderTarget===!0?P(A):I(A))}u.clear(),d.clear()}function L(C){let A=a.get(C);if(A.__webglInit===void 0)return;let H=C.source,$=f.get(H);if($){let Q=$[A.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&z(C),Object.keys($).length===0&&f.delete(H)}a.remove(C)}function z(C){let A=a.get(C);s.deleteTexture(A.__webglTexture);let H=C.source,$=f.get(H);delete $[A.__cacheKey],r.memory.textures--}function V(C){let A=a.get(C);A.__depthDisposeCallback&&A.__depthDisposeCallback();let H=C.depthTexture;if(H&&H.renderTarget===C&&I(H),C.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(A.__webglFramebuffer[Q]))for(let se=0;se<A.__webglFramebuffer[Q].length;se++)s.deleteFramebuffer(A.__webglFramebuffer[Q][se]);else s.deleteFramebuffer(A.__webglFramebuffer[Q]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[Q])}else{if(Array.isArray(A.__webglFramebuffer))for(let Q=0;Q<A.__webglFramebuffer.length;Q++)s.deleteFramebuffer(A.__webglFramebuffer[Q]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let Q=0;Q<A.__webglColorRenderbuffer.length;Q++)A.__webglColorRenderbuffer[Q]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[Q]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let $=C.textures;for(let Q=0,se=$.length;Q<se;Q++){let he=a.get($[Q]);he.__webglTexture&&(s.deleteTexture(he.__webglTexture),r.memory.textures--),a.remove($[Q])}a.remove(C)}let j=0;function J(){j=0}function ie(){return j}function fe(C){j=C}function Ue(){let C=j;return C>=i.maxTextures&&ke("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,C}function q(C){let A=[];return A.push(C.wrapS),A.push(C.wrapT),A.push(C.wrapR||0),A.push(C.magFilter),A.push(C.minFilter),A.push(C.anisotropy),A.push(C.internalFormat),A.push(C.format),A.push(C.type),A.push(C.generateMipmaps),A.push(C.mipmapsAutoUpdate),A.push(C.premultiplyAlpha),A.push(C.flipY),A.push(C.unpackAlignment),A.push(C.colorSpace),A.join()}function ae(C,A){let H=a.get(C);if(C.isVideoTexture&&Tt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&H.__version!==C.version){let $=C.image;if($===null)ke("WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)ke("WebGLRenderer: Texture marked for update but image is incomplete");else{xt(H,C,A);return}}else C.isExternalTexture&&(H.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,H.__webglTexture,s.TEXTURE0+A)}function ge(C,A){let H=a.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&H.__version!==C.version){xt(H,C,A);return}else C.isExternalTexture&&(H.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,H.__webglTexture,s.TEXTURE0+A)}function Ee(C,A){let H=a.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&H.__version!==C.version){xt(H,C,A);return}t.bindTexture(s.TEXTURE_3D,H.__webglTexture,s.TEXTURE0+A)}function oe(C,A){let H=a.get(C);if(C.version>0&&H.__version!==C.version){xa(H,C,A);return}t.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+A)}let je={[hi]:s.REPEAT,[Sa]:s.CLAMP_TO_EDGE,[vr]:s.MIRRORED_REPEAT},Mt={[tt]:s.NEAREST,[Gr]:s.NEAREST_MIPMAP_NEAREST,[ah]:s.NEAREST_MIPMAP_LINEAR,[St]:s.LINEAR,[sd]:s.LINEAR_MIPMAP_NEAREST,[Ba]:s.LINEAR_MIPMAP_LINEAR},Ne={[hd]:s.NEVER,[fh]:s.ALWAYS,[ld]:s.LESS,[lh]:s.LEQUAL,[dd]:s.EQUAL,[dh]:s.GEQUAL,[fd]:s.GREATER,[ud]:s.NOTEQUAL};function st(C,A){let H=A.magFilter,$=A.minFilter;if(A.type===Wt&&A.format!==Aa&&A.format!==Za&&e.has("OES_texture_float_linear")===!1&&((H!==tt||$!==tt&&$!==Gr)&&Xa("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=tt,$=$!==tt&&$!==St&&A.mipmaps.length>0?Gr:tt),s.texParameteri(C,s.TEXTURE_WRAP_S,je[A.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,je[A.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,je[A.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,Mt[H]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,Mt[$]),A.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,Ne[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===tt||A.minFilter!==ah&&A.minFilter!==Ba||A.type===Wt&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||a.get(A).__currentAnisotropy){let Q=e.get("EXT_texture_filter_anisotropic");s.texParameterf(C,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),a.get(A).__currentAnisotropy=A.anisotropy}}}function pt(C,A){let H=!1;C.__webglInit===void 0&&(C.__webglInit=!0,A.addEventListener("dispose",k),R(A));let $=A.source,Q=f.get($);Q===void 0&&(Q={},f.set($,Q));let se=q(A);if(se!==C.__cacheKey){Q[se]===void 0&&(Q[se]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,H=!0),Q[se].usedTimes++;let he=Q[C.__cacheKey];he!==void 0&&(Q[C.__cacheKey].usedTimes--,he.usedTimes===0&&z(A)),C.__cacheKey=se,C.__webglTexture=Q[se].texture}return H}function Ke(C,A,H){return Math.floor(Math.floor(C/H)/A)}function Ft(C,A,H,$){let se=C.updateRanges;if(se.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,A.width,A.height,H,$,A.data);else{se.sort((ye,D)=>ye.start-D.start);let he=0;for(let ye=1;ye<se.length;ye++){let D=se[he],K=se[ye],ee=D.start+D.count,ne=Ke(K.start,A.width,4),ue=Ke(D.start,A.width,4);K.start<=ee+1&&ne===ue&&Ke(K.start+K.count-1,A.width,4)===ne?D.count=Math.max(D.count,K.start+K.count-D.start):(++he,se[he]=K)}se.length=he+1;let Y=t.getParameter(s.UNPACK_ROW_LENGTH),Z=t.getParameter(s.UNPACK_SKIP_PIXELS),re=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,A.width);for(let ye=0,D=se.length;ye<D;ye++){let K=se[ye],ee=Math.floor(K.start/4),ne=Math.ceil(K.count/4),ue=ee%A.width,be=Math.floor(ee/A.width),Fe=ne,te=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(s.UNPACK_SKIP_ROWS,be),t.texSubImage2D(s.TEXTURE_2D,0,ue,be,Fe,te,H,$,A.data)}C.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,Y),t.pixelStorei(s.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(s.UNPACK_SKIP_ROWS,re)}}function xt(C,A,H){let $=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&($=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&($=s.TEXTURE_3D);let Q=pt(C,A),se=A.source;t.bindTexture($,C.__webglTexture,s.TEXTURE0+H);let he=a.get(se);if(se.version!==he.__version||Q===!0){if(t.activeTexture(s.TEXTURE0+H),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let te=Ze.getPrimaries(Ze.workingColorSpace),Ve=A.colorSpace===ja?null:Ze.getPrimaries(A.colorSpace),Se=A.colorSpace===ja||te===Ve?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se)}t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment);let Z=x(A.image,!1,i.maxTextureSize);Z=De(A,Z);let re=n.convert(A.format,A.colorSpace),ye=n.convert(A.type),D=M(A.internalFormat,re,ye,A.normalized,A.colorSpace,A.isVideoTexture);st($,A);let K,ee=A.mipmaps,ne=A.isVideoTexture!==!0,ue=he.__version===void 0||Q===!0,be=se.dataReady,Fe=_(A,Z);if(A.isDepthTexture)D=v(A.format===Za,A.type),ue&&(ne?t.texStorage2D(s.TEXTURE_2D,1,D,Z.width,Z.height):t.texImage2D(s.TEXTURE_2D,0,D,Z.width,Z.height,0,re,ye,null));else if(A.isDataTexture)if(ee.length>0){ne&&ue&&t.texStorage2D(s.TEXTURE_2D,Fe,D,ee[0].width,ee[0].height);for(let te=0,Ve=ee.length;te<Ve;te++)K=ee[te],ne?be&&t.texSubImage2D(s.TEXTURE_2D,te,0,0,K.width,K.height,re,ye,K.data):t.texImage2D(s.TEXTURE_2D,te,D,K.width,K.height,0,re,ye,K.data);A.generateMipmaps=!1}else ne?(ue&&t.texStorage2D(s.TEXTURE_2D,Fe,D,Z.width,Z.height),be&&Ft(A,Z,re,ye)):t.texImage2D(s.TEXTURE_2D,0,D,Z.width,Z.height,0,re,ye,Z.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){ne&&ue&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Fe,D,ee[0].width,ee[0].height,Z.depth);for(let te=0,Ve=ee.length;te<Ve;te++)if(K=ee[te],A.format!==na)if(re!==null)if(ne){if(be)if(A.layerUpdates.size>0){let Se=xh(K.width,K.height,A.format,A.type);for(let pe of A.layerUpdates){let We=K.data.subarray(pe*Se/K.data.BYTES_PER_ELEMENT,(pe+1)*Se/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,te,0,0,pe,K.width,K.height,1,re,We)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,te,0,0,0,K.width,K.height,Z.depth,re,K.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,te,D,K.width,K.height,Z.depth,0,K.data,0,0);else ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ne?be&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,te,0,0,0,K.width,K.height,Z.depth,re,ye,K.data):t.texImage3D(s.TEXTURE_2D_ARRAY,te,D,K.width,K.height,Z.depth,0,re,ye,K.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{ne&&ue&&t.texStorage2D(s.TEXTURE_2D,Fe,D,ee[0].width,ee[0].height);for(let te=0,Ve=ee.length;te<Ve;te++)K=ee[te],A.format!==na?re!==null?ne?be&&t.compressedTexSubImage2D(s.TEXTURE_2D,te,0,0,K.width,K.height,re,K.data):t.compressedTexImage2D(s.TEXTURE_2D,te,D,K.width,K.height,0,K.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?be&&t.texSubImage2D(s.TEXTURE_2D,te,0,0,K.width,K.height,re,ye,K.data):t.texImage2D(s.TEXTURE_2D,te,D,K.width,K.height,0,re,ye,K.data)}else if(A.isDataArrayTexture)if(ne){if(ue&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Fe,D,Z.width,Z.height,Z.depth),be)if(A.layerUpdates.size>0){let te=xh(Z.width,Z.height,A.format,A.type);for(let Ve of A.layerUpdates){let Se=Z.data.subarray(Ve*te/Z.data.BYTES_PER_ELEMENT,(Ve+1)*te/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Ve,Z.width,Z.height,1,re,ye,Se)}A.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,re,ye,Z.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,D,Z.width,Z.height,Z.depth,0,re,ye,Z.data);else if(A.isData3DTexture)ne?(ue&&t.texStorage3D(s.TEXTURE_3D,Fe,D,Z.width,Z.height,Z.depth),be&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,re,ye,Z.data)):t.texImage3D(s.TEXTURE_3D,0,D,Z.width,Z.height,Z.depth,0,re,ye,Z.data);else if(A.isFramebufferTexture){if(ue)if(ne)t.texStorage2D(s.TEXTURE_2D,Fe,D,Z.width,Z.height);else{let te=Z.width,Ve=Z.height;for(let Se=0;Se<Fe;Se++)t.texImage2D(s.TEXTURE_2D,Se,D,te,Ve,0,re,ye,null),te>>=1,Ve>>=1}}else if(A.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let te=s.canvas;if(te.getAttribute("content")!=="drawable"&&te.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==te){te.appendChild(Z),d.add(A),te.onpaint=We=>{let wt=We.changedElements;for(let Ca of d)wt.includes(Ca.image)&&(Ca.needsUpdate=!0)},te.requestPaint();return}let Ve;try{Ve=te.getElementImageDefaultSize(Z)}catch(We){if(We.name!=="InvalidStateError")throw We;te.requestPaint();return}let Se=Math.ceil(Ve.width),pe=Math.ceil(Ve.height);if(Se===0||pe===0)return;(ue||C.__width!==Se||C.__height!==pe)&&(t.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Se,pe,0,s.RGBA,s.UNSIGNED_BYTE,null),C.__width=Se,C.__height=pe),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,Z,{width:Se,height:pe}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ee.length>0){if(ne&&ue){let te=He(ee[0]);t.texStorage2D(s.TEXTURE_2D,Fe,D,te.width,te.height)}for(let te=0,Ve=ee.length;te<Ve;te++)K=ee[te],ne?be&&t.texSubImage2D(s.TEXTURE_2D,te,0,0,re,ye,K):t.texImage2D(s.TEXTURE_2D,te,D,re,ye,K);A.generateMipmaps=!1}else if(ne){if(ue){let te=He(Z);t.texStorage2D(s.TEXTURE_2D,Fe,D,te.width,te.height)}be&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,re,ye,Z)}else t.texImage2D(s.TEXTURE_2D,0,D,re,ye,Z);S(A)&&A.mipmapsAutoUpdate===!0&&y($),he.__version=se.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function xa(C,A,H){if(A.image.length!==6)return;let $=pt(C,A),Q=A.source;t.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+H);let se=a.get(Q);if(Q.version!==se.__version||$===!0){t.activeTexture(s.TEXTURE0+H);let he=Ze.getPrimaries(Ze.workingColorSpace),Y=A.colorSpace===ja?null:Ze.getPrimaries(A.colorSpace),Z=A.colorSpace===ja||he===Y?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let re=A.isCompressedTexture||A.image[0].isCompressedTexture,ye=A.image[0]&&A.image[0].isDataTexture,D=[];for(let pe=0;pe<6;pe++)!re&&!ye?D[pe]=x(A.image[pe],!0,i.maxCubemapSize):D[pe]=ye?A.image[pe].image:A.image[pe],D[pe]=De(A,D[pe]);let K=D[0],ee=n.convert(A.format,A.colorSpace),ne=n.convert(A.type),ue=M(A.internalFormat,ee,ne,A.normalized,A.colorSpace),be=A.isVideoTexture!==!0,Fe=se.__version===void 0||$===!0,te=Q.dataReady,Ve=_(A,K);st(s.TEXTURE_CUBE_MAP,A);let Se;if(A.isDepthTexture){if(ue=v(A.format===Za,A.type),Fe)if(be)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,ue,K.width,K.height);else for(let pe=0;pe<6;pe++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,K.width,K.height,0,ee,ne,null)}else if(re){be&&Fe&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Ve,ue,K.width,K.height);for(let pe=0;pe<6;pe++){Se=D[pe].mipmaps;for(let We=0;We<Se.length;We++){let wt=Se[We];A.format!==na?ee!==null?be?te&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We,0,0,wt.width,wt.height,ee,wt.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We,ue,wt.width,wt.height,0,wt.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):be?te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We,0,0,wt.width,wt.height,ee,ne,wt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We,ue,wt.width,wt.height,0,ee,ne,wt.data)}}}else{if(Se=A.mipmaps,be&&Fe){Se.length>0&&Ve++;let pe=He(D[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Ve,ue,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(ye){be?te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,D[pe].width,D[pe].height,ee,ne,D[pe].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,D[pe].width,D[pe].height,0,ee,ne,D[pe].data);for(let We=0;We<Se.length;We++){let Ca=Se[We].image[pe].image;be?te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We+1,0,0,Ca.width,Ca.height,ee,ne,Ca.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We+1,ue,Ca.width,Ca.height,0,ee,ne,Ca.data)}}else{be?te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ee,ne,D[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,ee,ne,D[pe]);for(let We=0;We<Se.length;We++){let wt=Se[We];be?te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We+1,0,0,ee,ne,wt.image[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,We+1,ue,ee,ne,wt.image[pe])}}}S(A)&&A.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),se.__version=Q.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function mt(C,A,H,$,Q,se){let he=n.convert(H.format,H.colorSpace),Y=n.convert(H.type),Z=M(H.internalFormat,he,Y,H.normalized,H.colorSpace),re=a.get(A),ye=a.get(H);if(ye.__renderTarget=A,!re.__hasExternalTextures){let D=Math.max(1,A.width>>se),K=Math.max(1,A.height>>se);Q===s.TEXTURE_3D||Q===s.TEXTURE_2D_ARRAY?t.texImage3D(Q,se,Z,D,K,A.depth,0,he,Y,null):t.texImage2D(Q,se,Z,D,K,0,he,Y,null)}t.bindFramebuffer(s.FRAMEBUFFER,C),ce(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,$,Q,ye.__webglTexture,0,vt(A)):(Q===s.TEXTURE_2D||Q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,$,Q,ye.__webglTexture,se),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ia(C,A,H){if(s.bindRenderbuffer(s.RENDERBUFFER,C),A.depthBuffer){let $=A.depthTexture,Q=$&&$.isDepthTexture?$.type:null,se=v(A.stencilBuffer,Q),he=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ce(A)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,vt(A),se,A.width,A.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,vt(A),se,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,se,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,he,s.RENDERBUFFER,C)}else{let $=A.textures;for(let Q=0;Q<$.length;Q++){let se=$[Q],he=n.convert(se.format,se.colorSpace),Y=n.convert(se.type),Z=M(se.internalFormat,he,Y,se.normalized,se.colorSpace);ce(A)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,vt(A),Z,A.width,A.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,vt(A),Z,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,Z,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function zt(C,A,H){let $=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,C),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=a.get(A.depthTexture);Q.__renderTarget=A;let se=$?A.depthTexture.image[0]:A.depthTexture.image;(!Q.__webglTexture||se.width!==A.width||se.height!==A.height)&&(se.width=A.width,se.height=A.height,A.depthTexture.needsUpdate=!0),$?oe(A.depthTexture,0):ae(A.depthTexture,0);let he=Q.__webglTexture,Y=vt(A),Z=$?s.TEXTURE_CUBE_MAP_POSITIVE_X+H:s.TEXTURE_2D,re=A.depthTexture.format===Za?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(A.depthTexture.format===Aa)ce(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,re,Z,he,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,re,Z,he,0);else if(A.depthTexture.format===Za)ce(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,re,Z,he,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,re,Z,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function oa(C){let A=a.get(C),H=C.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==C.depthTexture){let $=C.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),$){let Q=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,$.removeEventListener("dispose",Q)};$.addEventListener("dispose",Q),A.__depthDisposeCallback=Q}A.__boundDepthTexture=$}if(C.depthTexture&&!A.__autoAllocateDepthBuffer)if(H)for(let $=0;$<6;$++)zt(A.__webglFramebuffer[$],C,$);else C.texture.mipmaps.length>0?zt(A.__webglFramebuffer[0],C,0):zt(A.__webglFramebuffer,C,0);else if(H){A.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[$]),A.__webglDepthbuffer[$]===void 0)A.__webglDepthbuffer[$]=s.createRenderbuffer(),Ia(A.__webglDepthbuffer[$],C,!1);else{let Q=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,se=A.__webglDepthbuffer[$];s.bindRenderbuffer(s.RENDERBUFFER,se),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,se)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),Ia(A.__webglDepthbuffer,C,!1);else{let Q=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,se=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,se),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,se)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function ya(C,A,H){let $=a.get(C);A!==void 0&&mt($.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),H!==void 0&&oa(C)}function Ma(C){let A=C.texture,H=a.get(C),$=a.get(A);C.addEventListener("dispose",N),R(C);let Q=C.textures,se=C.isWebGLCubeRenderTarget===!0,he=Q.length>1;if(he||($.__webglTexture===void 0&&($.__webglTexture=s.createTexture()),$.__version=A.version,r.memory.textures++),se){H.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(A.mipmaps.length>0){H.__webglFramebuffer[Y]=[];for(let Z=0;Z<A.mipmaps.length;Z++)H.__webglFramebuffer[Y][Z]=s.createFramebuffer()}else H.__webglFramebuffer[Y]=s.createFramebuffer()}else{if(A.mipmaps.length>0){H.__webglFramebuffer=[];for(let Y=0;Y<A.mipmaps.length;Y++)H.__webglFramebuffer[Y]=s.createFramebuffer()}else H.__webglFramebuffer=s.createFramebuffer();if(he)for(let Y=0,Z=Q.length;Y<Z;Y++){let re=a.get(Q[Y]);re.__webglTexture===void 0&&(re.__webglTexture=s.createTexture(),r.memory.textures++)}if(C.samples>0&&ce(C)===!1){H.__webglMultisampledFramebuffer=s.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let Y=0;Y<Q.length;Y++){let Z=Q[Y];H.__webglColorRenderbuffer[Y]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,H.__webglColorRenderbuffer[Y]);let re=n.convert(Z.format,Z.colorSpace),ye=n.convert(Z.type),D=M(Z.internalFormat,re,ye,Z.normalized,Z.colorSpace,C.isXRRenderTarget===!0),K=vt(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,K,D,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Y,s.RENDERBUFFER,H.__webglColorRenderbuffer[Y])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(H.__webglDepthRenderbuffer=s.createRenderbuffer(),Ia(H.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(se){t.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),st(s.TEXTURE_CUBE_MAP,A);for(let Y=0;Y<6;Y++)if(A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)mt(H.__webglFramebuffer[Y][Z],C,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else mt(H.__webglFramebuffer[Y],C,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);S(A)?y(s.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(he){for(let Y=0,Z=Q.length;Y<Z;Y++){let re=Q[Y],ye=a.get(re),D=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(D=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(D,ye.__webglTexture),st(D,re),mt(H.__webglFramebuffer,C,re,s.COLOR_ATTACHMENT0+Y,D,0),S(re)&&y(D)}t.unbindTexture()}else{let Y=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Y=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(Y,$.__webglTexture),st(Y,A),A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)mt(H.__webglFramebuffer[Z],C,A,s.COLOR_ATTACHMENT0,Y,Z);else mt(H.__webglFramebuffer,C,A,s.COLOR_ATTACHMENT0,Y,0);S(A)?y(Y):A.mipmaps.length>0&&s.texParameteri(Y,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&oa(C)}function B(C){let A=C.textures;for(let H=0,$=A.length;H<$;H++){let Q=A[H];if(S(Q)&&Q.mipmapsAutoUpdate===!0){let se=w(C),he=a.get(Q).__webglTexture;t.bindTexture(se,he),y(se),t.unbindTexture()}}}let wa=[];function gt(C){if(C.samples>0){if(ce(C)===!1){let A=C.textures,H=C.width,$=C.height,Q=s.COLOR_BUFFER_BIT,se=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,he=a.get(C),Y=A.length>1;if(Y)for(let re=0;re<A.length;re++)t.bindFramebuffer(s.FRAMEBUFFER,he.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+re,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,he.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+re,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let re=0;re<A.length;re++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(Q|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(Q|=s.STENCIL_BUFFER_BIT)),Y){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,he.__webglColorRenderbuffer[re]);let ye=a.get(A[re]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,ye,0)}s.blitFramebuffer(0,0,H,$,0,0,H,$,Q,s.NEAREST),c===!0&&(wa.length=0,wa.push(s.COLOR_ATTACHMENT0+re),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&wa.push(se),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,wa))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Y)for(let re=0;re<A.length;re++){t.bindFramebuffer(s.FRAMEBUFFER,he.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+re,s.RENDERBUFFER,he.__webglColorRenderbuffer[re]);let ye=a.get(A[re]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,he.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+re,s.TEXTURE_2D,ye,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let A=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function vt(C){return Math.min(i.maxSamples,C.samples)}function ce(C){let A=a.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Tt(C){let A=r.render.frame;l.get(C)!==A&&(l.set(C,A),C.update())}function De(C,A){let H=C.colorSpace,$=C.format,Q=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||H!==Hi&&H!==ja&&(Ze.getTransfer(H)===nt?($!==na||Q!==pa)&&ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ze("WebGLTextures: Unsupported texture color space:",H)),A}function He(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(h.width=C.naturalWidth||C.width,h.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(h.width=C.displayWidth,h.height=C.displayHeight):(h.width=C.width,h.height=C.height),h}this.allocateTextureUnit=Ue,this.resetTextureUnits=J,this.getTextureUnits=ie,this.setTextureUnits=fe,this.setTexture2D=ae,this.setTexture2DArray=ge,this.setTexture3D=Ee,this.setTextureCube=oe,this.rebindTextures=ya,this.setupRenderTarget=Ma,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=oa,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=ce,this.dispose=F}function Jg(s,e){function t(a,i=ja){let n,r=Ze.getTransfer(i);if(a===pa)return s.UNSIGNED_BYTE;if(a===Wr)return s.UNSIGNED_SHORT_4_4_4_4;if(a===qr)return s.UNSIGNED_SHORT_5_5_5_1;if(a===sh)return s.UNSIGNED_INT_5_9_9_9_REV;if(a===rh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(a===ih)return s.BYTE;if(a===nh)return s.SHORT;if(a===kn)return s.UNSIGNED_SHORT;if(a===Vr)return s.INT;if(a===ma)return s.UNSIGNED_INT;if(a===Wt)return s.FLOAT;if(a===ia)return s.HALF_FLOAT;if(a===oh)return s.ALPHA;if(a===ch)return s.RGB;if(a===na)return s.RGBA;if(a===Aa)return s.DEPTH_COMPONENT;if(a===Za)return s.DEPTH_STENCIL;if(a===Xr)return s.RED;if(a===Jr)return s.RED_INTEGER;if(a===Ri)return s.RG;if(a===Kr)return s.RG_INTEGER;if(a===Yr)return s.RGBA_INTEGER;if(a===gs||a===vs||a===xs||a===ys)if(r===nt)if(n=e.get("WEBGL_compressed_texture_s3tc_srgb"),n!==null){if(a===gs)return n.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(a===vs)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(a===xs)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(a===ys)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(n=e.get("WEBGL_compressed_texture_s3tc"),n!==null){if(a===gs)return n.COMPRESSED_RGB_S3TC_DXT1_EXT;if(a===vs)return n.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(a===xs)return n.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(a===ys)return n.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(a===Zr||a===Qr||a===$r||a===eo)if(n=e.get("WEBGL_compressed_texture_pvrtc"),n!==null){if(a===Zr)return n.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(a===Qr)return n.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(a===$r)return n.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(a===eo)return n.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(a===to||a===ao||a===io||a===no||a===so||a===Ms||a===ro)if(n=e.get("WEBGL_compressed_texture_etc"),n!==null){if(a===to||a===ao)return r===nt?n.COMPRESSED_SRGB8_ETC2:n.COMPRESSED_RGB8_ETC2;if(a===io)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:n.COMPRESSED_RGBA8_ETC2_EAC;if(a===no)return n.COMPRESSED_R11_EAC;if(a===so)return n.COMPRESSED_SIGNED_R11_EAC;if(a===Ms)return n.COMPRESSED_RG11_EAC;if(a===ro)return n.COMPRESSED_SIGNED_RG11_EAC}else return null;if(a===oo||a===co||a===ho||a===lo||a===fo||a===uo||a===bo||a===po||a===mo||a===go||a===vo||a===xo||a===yo||a===Mo)if(n=e.get("WEBGL_compressed_texture_astc"),n!==null){if(a===oo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:n.COMPRESSED_RGBA_ASTC_4x4_KHR;if(a===co)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:n.COMPRESSED_RGBA_ASTC_5x4_KHR;if(a===ho)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:n.COMPRESSED_RGBA_ASTC_5x5_KHR;if(a===lo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:n.COMPRESSED_RGBA_ASTC_6x5_KHR;if(a===fo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:n.COMPRESSED_RGBA_ASTC_6x6_KHR;if(a===uo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:n.COMPRESSED_RGBA_ASTC_8x5_KHR;if(a===bo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:n.COMPRESSED_RGBA_ASTC_8x6_KHR;if(a===po)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:n.COMPRESSED_RGBA_ASTC_8x8_KHR;if(a===mo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:n.COMPRESSED_RGBA_ASTC_10x5_KHR;if(a===go)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:n.COMPRESSED_RGBA_ASTC_10x6_KHR;if(a===vo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:n.COMPRESSED_RGBA_ASTC_10x8_KHR;if(a===xo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:n.COMPRESSED_RGBA_ASTC_10x10_KHR;if(a===yo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:n.COMPRESSED_RGBA_ASTC_12x10_KHR;if(a===Mo)return r===nt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:n.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(a===wo||a===_o||a===So)if(n=e.get("EXT_texture_compression_bptc"),n!==null){if(a===wo)return r===nt?n.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:n.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(a===_o)return n.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(a===So)return n.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(a===Eo||a===Ao||a===ws||a===To)if(n=e.get("EXT_texture_compression_rgtc"),n!==null){if(a===Eo)return n.COMPRESSED_RED_RGTC1_EXT;if(a===Ao)return n.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(a===ws)return n.COMPRESSED_RED_GREEN_RGTC2_EXT;if(a===To)return n.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return a===Wi?s.UNSIGNED_INT_24_8:s[a]!==void 0?s[a]:null}return{convert:t}}var Kg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yg=`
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

}`,kh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let a=new rs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=a}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,a=new Ce({vertexShader:Kg,fragmentShader:Yg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ie(new fa(20,20),a)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ih=class extends Ka{constructor(e,t){super();let a=this,i=null,n=1,r=null,o="local-floor",c=1,h=null,l=null,d=null,p=null,f=null,u=null,b=typeof XRWebGLBinding<"u",m=new kh,g={},x=t.getContextAttributes(),S=null,y=null,w=[],M=[],v=new xe,_=null,R=null,E=new Yt;E.viewport=new Re;let k=new Yt;k.viewport=new Re;let N=[E,k],I=new Br,P=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ae=w[q];return ae===void 0&&(ae=new vn,w[q]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(q){let ae=w[q];return ae===void 0&&(ae=new vn,w[q]=ae),ae.getGripSpace()},this.getHand=function(q){let ae=w[q];return ae===void 0&&(ae=new vn,w[q]=ae),ae.getHandSpace()};function L(q){let ae=M.indexOf(q.inputSource);if(ae===-1)return;let ge=w[ae];ge!==void 0&&(ge.update(q.inputSource,q.frame,h||r),ge.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){i.removeEventListener("select",L),i.removeEventListener("selectstart",L),i.removeEventListener("selectend",L),i.removeEventListener("squeeze",L),i.removeEventListener("squeezestart",L),i.removeEventListener("squeezeend",L),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",V);for(let q=0;q<w.length;q++){let ae=M[q];ae!==null&&(M[q]=null,w[q].disconnect(ae))}P=null,F=null,m.reset();for(let q in g)delete g[q];if(e.setRenderTarget(S),f=null,p=null,d=null,i=null,y=null,Ue.stop(),a.isPresenting=!1,e.setPixelRatio(_),e.setSize(v.width,v.height,!1),R!==null){let q=R.camera;q.fov=R.fov,q.zoom=R.zoom,q.updateProjectionMatrix(),R=null}a.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){n=q,a.isPresenting===!0&&ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,a.isPresenting===!0&&ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||r},this.setReferenceSpace=function(q){h=q},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return d===null&&b&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return u},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(S=e.getRenderTarget(),i.addEventListener("select",L),i.addEventListener("selectstart",L),i.addEventListener("selectend",L),i.addEventListener("squeeze",L),i.addEventListener("squeezestart",L),i.addEventListener("squeezeend",L),i.addEventListener("end",z),i.addEventListener("inputsourceschange",V),x.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(v),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let ge=null,Ee=null,oe=null;x.depth&&(oe=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ge=x.stencil?Za:Aa,Ee=x.stencil?Wi:ma);let je={colorFormat:t.RGBA8,depthFormat:oe,scaleFactor:n};d=this.getBinding(),p=d.createProjectionLayer(je),i.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),y=new Zt(p.textureWidth,p.textureHeight,{format:na,type:pa,depthTexture:new Ua(p.textureWidth,p.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,ge),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{let ge={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:n};f=new XRWebGLLayer(i,t,ge),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Zt(f.framebufferWidth,f.framebufferHeight,{format:na,type:pa,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),h=null,r=await i.requestReferenceSpace(o),Ue.setContext(i),Ue.start(),a.isPresenting=!0,a.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function V(q){for(let ae=0;ae<q.removed.length;ae++){let ge=q.removed[ae],Ee=M.indexOf(ge);Ee>=0&&(M[Ee]=null,w[Ee].disconnect(ge))}for(let ae=0;ae<q.added.length;ae++){let ge=q.added[ae],Ee=M.indexOf(ge);if(Ee===-1){for(let je=0;je<w.length;je++)if(je>=M.length){M.push(ge),Ee=je;break}else if(M[je]===null){M[je]=ge,Ee=je;break}if(Ee===-1)break}let oe=w[Ee];oe&&oe.connect(ge)}}function j(q,ae){ae===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ae.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let ae=q.near,ge=q.far;m.texture!==null&&(m.depthNear>0&&(ae=m.depthNear),m.depthFar>0&&(ge=m.depthFar)),I.near=k.near=E.near=ae,I.far=k.far=E.far=ge,(P!==I.near||F!==I.far)&&(i.updateRenderState({depthNear:I.near,depthFar:I.far}),P=I.near,F=I.far),I.layers.mask=q.layers.mask|6,E.layers.mask=I.layers.mask&-5,k.layers.mask=I.layers.mask&-3;let Ee=q.parent,oe=I.cameras;j(I,Ee);for(let je=0;je<oe.length;je++)j(oe[je],Ee);I.projectionMatrix.copy(E.projectionMatrix),I.projectionMatrixInverse.copy(E.projectionMatrixInverse),R===null&&q.isPerspectiveCamera&&(R={camera:q,fov:q.fov,zoom:q.zoom}),J(q,I,Ee)};function J(q,ae,ge){ge===null?q.matrix.copy(ae.matrixWorld):(q.matrix.copy(ge.matrixWorld),q.matrix.invert(),q.matrix.multiply(ae.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ae.projectionMatrix),q.projectionMatrixInverse.copy(ae.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=yr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(p===null&&f===null))return c},this.setFoveation=function(q){c=q,p!==null&&(p.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(I)},this.getCameraTexture=function(q){return g[q]};let ie=null;function fe(q,ae){if(l=ae.getViewerPose(h||r),u=ae,l!==null){let ge=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let Ee=!1;ge.length!==I.cameras.length&&(I.cameras.length=0,Ee=!0);for(let Ne=0;Ne<ge.length;Ne++){let st=ge[Ne],pt=null;if(f!==null)pt=f.getViewport(st);else{let Ft=d.getViewSubImage(p,st);pt=Ft.viewport,Ne===0&&(e.setRenderTargetTextures(y,Ft.colorTexture,Ft.depthStencilTexture),e.setRenderTarget(y))}let Ke=N[Ne];Ke===void 0&&(Ke=new Yt,Ke.layers.enable(Ne),Ke.viewport=new Re,N[Ne]=Ke),Ke.matrix.fromArray(st.transform.matrix),Ke.matrix.decompose(Ke.position,Ke.quaternion,Ke.scale),Ke.projectionMatrix.fromArray(st.projectionMatrix),Ke.projectionMatrixInverse.copy(Ke.projectionMatrix).invert(),Ke.viewport.set(pt.x,pt.y,pt.width,pt.height),Ne===0&&(I.matrix.copy(Ke.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Ee===!0&&I.cameras.push(Ke)}let oe=i.enabledFeatures;if(oe&&oe.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&b){d=a.getBinding();let Ne=d.getDepthInformation(ge[0]);Ne&&Ne.isValid&&Ne.texture&&m.init(Ne,i.renderState)}if(oe&&oe.includes("camera-access")&&b){e.state.unbindTexture(),d=a.getBinding();for(let Ne=0;Ne<ge.length;Ne++){let st=ge[Ne].camera;if(st){let pt=g[st];pt||(pt=new rs,g[st]=pt);let Ke=d.getCameraImage(st);pt.sourceTexture=Ke}}}}for(let ge=0;ge<w.length;ge++){let Ee=M[ge],oe=w[ge];Ee!==null&&oe!==void 0&&oe.update(Ee,ae,h||r)}ie&&ie(q,ae),ae.detectedPlanes&&a.dispatchEvent({type:"planesdetected",data:ae}),u=null}let Ue=new Wd;Ue.setAnimationLoop(fe),this.setAnimationLoop=function(q){ie=q},this.dispose=function(){}}},Zg=new Ae,tf=new Be;tf.set(-1,0,0,0,1,0,0,0,1);function Qg(s,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function a(m,g){g.color.getRGB(m.fogColor.value,mh(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,x,S,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?n(m,g):g.isMeshLambertMaterial?(n(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(n(m,g),d(m,g)):g.isMeshPhongMaterial?(n(m,g),l(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(n(m,g),p(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(n(m,g),u(m,g)):g.isMeshDepthMaterial?n(m,g):g.isMeshDistanceMaterial?(n(m,g),b(m,g)):g.isMeshNormalMaterial?n(m,g):g.isLineBasicMaterial?(r(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,x,S):g.isSpriteMaterial?h(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function n(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Nt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Nt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let x=e.get(g),S=x.envMap,y=x.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Zg.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(tf),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function r(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,x,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*x,m.scale.value=S*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function p(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,x){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Nt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function u(m,g){g.matcap&&(m.matcap.value=g.matcap)}function b(m,g){let x=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:a,refreshMaterialUniforms:i}}function $g(s,e,t,a){let i={},n={};function r(x,S){let y=S.program;a.uniformBlockBinding(x,y,i[x.id])}function o(x,S){let y=i[x.id];y===void 0&&(u(x),y=c(x),i[x.id]=y,x.addEventListener("dispose",m));let w=S.program;a.updateUBOMapping(x,w);let M=e.render.frame;n[x.id]!==M&&(h(x),n[x.id]=M)}function c(x){let S=s.createBuffer(),y=x.__size,w=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,y,w),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function h(x){let S=i[x.id],y=x.uniforms,w=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let M=0,v=y.length;M<v;M++){let _=y[M];if(Array.isArray(_))for(let R=0,E=_.length;R<E;R++)l(_[R],M,R,w);else l(_,M,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function l(x,S,y,w){if(p(x,S,y,w)===!0){let M=x.__offset,v=x.value;if(Array.isArray(v)){let _=0;for(let R=0;R<v.length;R++){let E=v[R],k=b(E,!0);d(E,x.__data,_),_+=k.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,x.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,x.__data)}}function d(x,S,y){typeof x=="number"||typeof x=="boolean"?S[y]=x:x.isMatrix3?(S[y]=x.elements[0],S[y+1]=x.elements[1],S[y+2]=x.elements[2],S[y+3]=0,S[y+4]=x.elements[3],S[y+5]=x.elements[4],S[y+6]=x.elements[5],S[y+7]=0,S[y+8]=x.elements[6],S[y+9]=x.elements[7],S[y+10]=x.elements[8],S[y+11]=0):ArrayBuffer.isView(x)?S.set(x.subarray(0,S.length-y),y):x.toArray(S,y)}function p(x,S,y,w){let M=x.value,v=S+"_"+y;if(Array.isArray(M)){w[v]===void 0&&(w[v]=[]);let _=w[v],R=!1;for(let E=0;E<M.length;E++)f(M[E],_,E)===!0&&(R=!0);return R}return f(M,w,v)}function f(x,S,y){if(S[y]===void 0)return typeof x=="number"||typeof x=="boolean"?S[y]=x:ArrayBuffer.isView(x)?S[y]=x.slice():S[y]=x.clone(),!0;{let w=S[y];if(typeof x=="number"||typeof x=="boolean"){if(w!==x)return S[y]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(w.equals(x)===!1)return w.copy(x),!0}}return!1}function u(x){let S=x.uniforms,y=0,w=16;for(let v=0,_=S.length;v<_;v++){let R=Array.isArray(S[v])?S[v]:[S[v]];for(let E=0,k=R.length;E<k;E++){let N=R[E],I=Array.isArray(N.value)?N.value:[N.value],P=Array.isArray(S[v])||Array.isArray(N.value),F=y;for(let z=0,V=I.length;z<V;z++){let j=I[z],J=b(j,P),ie=y%w,fe=ie%J.boundary,Ue=ie+fe;y+=fe,Ue!==0&&w-Ue<J.storage&&(y+=w-Ue),z===0&&(F=y),y+=J.storage}let L=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new L((y-F)/Float32Array.BYTES_PER_ELEMENT),N.__offset=F}}let M=y%w;return M>0&&(y+=w-M),x.__size=y,x.__cache={},this}function b(x,S){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=16,y.storage=48):x.isMatrix4?(y.boundary=16,y.storage=64):x.isTexture?ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(y.boundary=16,y.storage=x.byteLength):ke("WebGLRenderer: Unsupported uniform value type.",x),S===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(x){let S=x.target;S.removeEventListener("dispose",m),s.deleteBuffer(i[S.id]),delete i[S.id],delete n[S.id]}function g(){for(let x in i)s.deleteBuffer(i[x]);i={},n={}}return{bind:r,update:o,dispose:g}}var e0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Qa=null;function t0(){return Qa===null&&(Qa=new wn(e0,16,16,Ri,ia),Qa.name="DFG_LUT",Qa.minFilter=St,Qa.magFilter=St,Qa.wrapS=Sa,Qa.wrapT=Sa,Qa.generateMipmaps=!1,Qa.needsUpdate=!0),Qa}var Fo=class{constructor(e={}){let{canvas:t=bd(),context:a=null,depth:i=!0,stencil:n=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:l="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:p=!1,outputBufferType:f=pa}=e;this.isWebGLRenderer=!0;let u;if(a!==null){if(typeof WebGLRenderingContext<"u"&&a instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=a.getContextAttributes().alpha}else u=r;let b=f,m=new Set([Yr,Kr,Jr]),g=new Set([pa,ma,kn,Wi,Wr,qr]),x=new Uint32Array(4),S=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,M=null,v=[],_=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ra,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,k=!1,N=null,I=null,P=null,F=null;this._outputColorSpace=Kt;let L=0,z=0,V=null,j=-1,J=null,ie=new Re,fe=new Re,Ue=null,q=new $e(0),ae=0,ge=t.width,Ee=t.height,oe=1,je=null,Mt=null,Ne=new Re(0,0,ge,Ee),st=new Re(0,0,ge,Ee),pt=!1,Ke=new li,Ft=new Er,xt=!1,xa=!1,mt=new Ae,Ia=new O,zt=new Re,oa={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ya=!1;function Ma(){return V===null?oe:1}let B=a;function wa(T,U){return t.getContext(T,U)}let gt,vt,ce,Tt,De,He,C,A,H,$,Q,se,he,Y,Z,re,ye,D,K,ee,ne,ue,be;try{let T={alpha:!0,depth:i,stencil:n,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:l,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",Se,!1),t.addEventListener("webglcontextcreationerror",pe,!1),B===null){let U="webgl2";if(B=wa(U,T),B===null)throw wa(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Fe()}catch(T){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Se,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),ze("WebGLRenderer: "+T.message),T}function Fe(){gt=new fm(B),gt.init(),ne=new Jg(B,gt),vt=new tm(B,gt,e,ne),ce=new qg(B,gt),vt.reversedDepthBuffer&&p&&ce.buffers.depth.setReversed(!0),I=B.createFramebuffer(),P=B.createFramebuffer(),F=B.createFramebuffer(),Tt=new pm(B),De=new Pg,He=new Xg(B,gt,ce,De,vt,ne,Tt),C=new dm(E),A=new bu(B),ue=new $p(B,A),H=new um(B,A,Tt,ue),$=new gm(B,H,A,ue,Tt),D=new mm(B,vt,He),Z=new am(De),Q=new Cg(E,C,gt,vt,ue,Z),se=new Qg(E,De),he=new Dg,Y=new Bg(gt),ye=new Qp(E,C,ce,$,u,c),re=new Wg(E,$,vt),be=new $g(B,Tt,vt,ce),K=new em(B,gt,Tt),ee=new bm(B,gt,Tt),Tt.programs=Q.programs,E.capabilities=vt,E.extensions=gt,E.properties=De,E.renderLists=he,E.shadowMap=re,E.state=ce,E.info=Tt}b!==pa&&(R=new xm(b,t.width,t.height,o,i,n));let te=new Ih(E,B);this.xr=te,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let T=gt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=gt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(T){T===void 0||T===oe||(oe=T,this.setSize(ge,Ee,!1))},this.getSize=function(T){return T.set(ge,Ee)},this.setSize=function(T,U,X=!0){if(te.isPresenting){ke("WebGLRenderer: Can't change size while VR device is presenting.");return}ge=T,Ee=U,t.width=Math.floor(T*oe),t.height=Math.floor(U*oe),X===!0&&(t.style.width=T+"px",t.style.height=U+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,U)},this.getDrawingBufferSize=function(T){return T.set(ge*oe,Ee*oe).floor()},this.setDrawingBufferSize=function(T,U,X){ge=T,Ee=U,oe=X,t.width=Math.floor(T*X),t.height=Math.floor(U*X),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,U)},this.setEffects=function(T){if(b===pa){ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let U=0;U<T.length;U++)if(T[U].isOutputPass===!0){ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ie)},this.getViewport=function(T){return T.copy(Ne)},this.setViewport=function(T,U,X,G){T.isVector4?Ne.set(T.x,T.y,T.z,T.w):Ne.set(T,U,X,G),ce.viewport(ie.copy(Ne).multiplyScalar(Ma()).round())},this.getScissor=function(T){return T.copy(st)},this.setScissor=function(T,U,X,G){T.isVector4?st.set(T.x,T.y,T.z,T.w):st.set(T,U,X,G),ce.scissor(fe.copy(st).multiplyScalar(Ma()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(T){ce.setScissorTest(pt=T)},this.setOpaqueSort=function(T){je=T},this.setTransparentSort=function(T){Mt=T},this.getClearColor=function(T){return T.copy(ye.getClearColor())},this.setClearColor=function(){ye.setClearColor(...arguments)},this.getClearAlpha=function(){return ye.getClearAlpha()},this.setClearAlpha=function(){ye.setClearAlpha(...arguments)},this.clear=function(T=!0,U=!0,X=!0){let G=0;if(T){let W=!1;if(V!==null){let le=V.texture.format;W=m.has(le)}if(W){let le=V.texture.type,Me=g.has(le),de=ye.getClearColor(),ve=ye.getClearAlpha(),Te=de.r,Oe=de.g,Ye=de.b;Me?(x[0]=Te,x[1]=Oe,x[2]=Ye,x[3]=ve,B.clearBufferuiv(B.COLOR,0,x)):(S[0]=Te,S[1]=Oe,S[2]=Ye,S[3]=ve,B.clearBufferiv(B.COLOR,0,S))}else G|=B.COLOR_BUFFER_BIT}U&&(G|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(G|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&B.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),N=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Se,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),R!==null&&R.dispose(),ye.dispose(),he.dispose(),Y.dispose(),He.dispose(),De.dispose(),C.dispose(),$.dispose(),H.dispose(),ue.dispose(),be.dispose(),Q.dispose(),te.dispose(),te.removeEventListener("sessionstart",Kh),te.removeEventListener("sessionend",Yh),Di.stop()};function Ve(T){T.preventDefault(),Zn("WebGLRenderer: Context Lost."),k=!0}function Se(){Zn("WebGLRenderer: Context Restored."),k=!1;let T=Tt.autoReset,U=re.enabled,X=re.autoUpdate,G=re.needsUpdate,W=re.type;Fe(),Tt.autoReset=T,re.enabled=U,re.autoUpdate=X,re.needsUpdate=G,re.type=W}function pe(T){ze("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function We(T){let U=T.target;U.removeEventListener("dispose",We),wt(U)}function wt(T){Ca(T),De.remove(T)}function Ca(T){let U=De.get(T).programs;U!==void 0&&(U.forEach(function(X){Q.releaseProgram(X)}),(T.isShaderMaterial||T.isNodeMaterial)&&Q.releaseShaderCache(T))}this.renderBufferDirect=function(T,U,X,G,W,le){U===null&&(U=oa);let Me=W.isMesh&&W.matrixWorld.determinantAffine()<0,de=Ef(T,U,X,G,W);ce.setMaterial(G,Me);let ve=X.index,Te=1;if(G.wireframe===!0){if(ve=H.getWireframeAttribute(X),ve===void 0)return;Te=2}let Oe=X.drawRange,Ye=X.attributes.position,_e=Oe.start*Te,Xe=(Oe.start+Oe.count)*Te;le!==null&&(_e=Math.max(_e,le.start*Te),Xe=Math.min(Xe,(le.start+le.count)*Te)),ve!==null?(_e=Math.max(_e,0),Xe=Math.min(Xe,ve.count)):Ye!=null&&(_e=Math.max(_e,0),Xe=Math.min(Xe,Ye.count));let yt=Xe-_e;if(yt<0||yt===1/0)return;ue.setup(W,G,de,X,ve);let ct,ot=K;if(ve!==null&&(ct=A.get(ve),ot=ee,ot.setIndex(ct)),W.isMesh)G.wireframe===!0?(ce.setLineWidth(G.wireframeLinewidth*Ma()),ot.setMode(B.LINES)):ot.setMode(B.TRIANGLES);else if(W.isLine){let jt=G.linewidth;jt===void 0&&(jt=1),ce.setLineWidth(jt*Ma()),W.isLineSegments?ot.setMode(B.LINES):W.isLineLoop?ot.setMode(B.LINE_LOOP):ot.setMode(B.LINE_STRIP)}else W.isPoints?ot.setMode(B.POINTS):W.isSprite&&ot.setMode(B.TRIANGLES);if(W.isBatchedMesh)if(gt.get("WEBGL_multi_draw"))ot.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let jt=W._multiDrawStarts,we=W._multiDrawCounts,Xt=W._multiDrawCount,it=ve?A.get(ve).bytesPerElement:1,Fi=De.get(G).currentProgram.getUniforms();for(let Ht=0;Ht<Xt;Ht++)Fi.setValue(B,"_gl_DrawID",Ht),ot.render(jt[Ht]/it,we[Ht])}else if(W.isInstancedMesh)ot.renderInstances(_e,yt,W.count);else if(X.isInstancedBufferGeometry){let jt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,we=Math.min(X.instanceCount,jt);ot.renderInstances(_e,yt,we)}else ot.render(_e,yt)};function Jh(T,U,X,G){N!==null&&T.isNodeMaterial&&N.setObject(G,T),xt===!0&&Z.setState(T,X,!1),T.transparent===!0&&T.side===ut&&T.forceSinglePass===!1?(T.side=Nt,T.needsUpdate=!0,On(T,U,G),T.side=Ya,T.needsUpdate=!0,On(T,U,G),T.side=ut):On(T,U,G)}this.compile=function(T,U,X=null){X===null&&(X=T),N!==null&&N.renderStart(T,U,X),M=Y.get(X),M.init(U),_.push(M),X.traverseVisible(function(W){W.isLight&&W.layers.test(U.layers)&&(M.pushLight(W),W.castShadow&&M.pushShadow(W))}),T!==X&&T.traverseVisible(function(W){W.isLight&&W.layers.test(U.layers)&&(M.pushLight(W),W.castShadow&&M.pushShadow(W))}),M.setupLights(),N!==null&&N.updateLights(M.state.lightsArray),xa=this.localClippingEnabled,xt=Z.init(this.clippingPlanes,xa),xt===!0&&Z.setGlobalState(this.clippingPlanes,U),N!==null&&re.render(M.state.shadowsArray,X,U);let G=new Set;return T.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let le=W.material;if(le)if(Array.isArray(le))for(let Me=0;Me<le.length;Me++){let de=le[Me];Jh(de,X,U,W),G.add(de)}else Jh(le,X,U,W),G.add(le)}),M=_.pop(),N!==null&&N.renderEnd(),G},this.compileAsync=function(T,U,X=null){let G=this.compile(T,U,X);return new Promise(W=>{function le(){if(G.forEach(function(Me){let ve=De.get(Me).currentProgram;(ve===void 0||ve.isReady())&&G.delete(Me)}),G.size===0){W(T);return}setTimeout(le,10)}gt.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let cc=null;function _f(T){cc&&cc(T)}function Kh(){Di.stop()}function Yh(){Di.start()}let Di=new Wd;Di.setAnimationLoop(_f),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(T){cc=T,te.setAnimationLoop(T),T===null?Di.stop():Di.start()},te.addEventListener("sessionstart",Kh),te.addEventListener("sessionend",Yh),this.render=function(T,U){if(U!==void 0&&U.isCamera!==!0){ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;N!==null&&N.renderStart(T,U);let X=te.enabled===!0&&te.isPresenting===!0,G=R!==null&&(V===null||X)&&R.begin(E,V);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),te.enabled===!0&&te.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(te.cameraAutoUpdate===!0&&te.updateCamera(U),U=te.getCamera()),T.isScene===!0&&T.onBeforeRender(E,T,U,V),M=Y.get(T,_.length),M.init(U),M.state.textureUnits=He.getTextureUnits(),_.push(M),mt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Ft.setFromArrayCamera(U):Ke.setFromProjectionMatrix(mt,Ea,U.reversedDepth),xa=this.localClippingEnabled,xt=Z.init(this.clippingPlanes,xa),w=he.get(T,v.length),w.init(),v.push(w),this.info.render.frame++,te.enabled===!0&&te.isPresenting===!0){let Me=E.xr.getDepthSensingMesh();Me!==null&&hc(Me,U,-1/0,E.sortObjects)}hc(T,U,0,E.sortObjects),w.finish(),N!==null&&N.updateLights(M.state.lightsArray),E.sortObjects===!0&&w.sort(je,Mt),ya=te.enabled===!1||te.isPresenting===!1||te.hasDepthSensing()===!1,ya&&ye.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),xt===!0&&Z.beginShadows();let W=M.state.shadowsArray;if(re.render(W,T,U),xt===!0&&Z.endShadows(),(G&&R.hasRenderPass())===!1){let Me=w.opaque,de=w.transmissive;if(M.setupLights(),U.isArrayCamera){let ve=U.cameras;if(de.length>0)for(let Te=0,Oe=ve.length;Te<Oe;Te++){let Ye=ve[Te];Qh(Me,de,T,Ye)}ya&&ye.render(T);for(let Te=0,Oe=ve.length;Te<Oe;Te++){let Ye=ve[Te];Zh(w,T,Ye,Ye.viewport)}}else de.length>0&&Qh(Me,de,T,U),ya&&ye.render(T),Zh(w,T,U)}V!==null&&z===0&&(He.updateMultisampleRenderTarget(V),He.updateRenderTargetMipmap(V)),G&&R.end(E),T.isScene===!0&&T.onAfterRender(E,T,U),ue.resetDefaultState(),j=-1,J=null,_.pop(),_.length>0?(M=_[_.length-1],He.setTextureUnits(M.state.textureUnits),xt===!0&&Z.setGlobalState(E.clippingPlanes,M.state.camera)):M=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,N!==null&&N.renderEnd()};function hc(T,U,X,G){if(T.visible===!1)return;if(T.layers.test(U.layers)){if(T.isGroup)X=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(U);else if(T.isLight)M.pushLight(T),T.castShadow&&M.pushShadow(T);else if(T.isSprite){let Me=U.isArrayCamera?Ft:Ke;if(!T.frustumCulled||T.intersectsFrustum(Me)){G&&zt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(mt);let de=$.update(T),ve=T.material;ve.visible&&w.push(T,de,ve,X,zt.z,null,U)}}else if(T.isMesh||T.isLine||T.isPoints){let Me=U.isArrayCamera?Ft:Ke;if(!T.frustumCulled||T.intersectsFrustum(Me)){let de=$.update(T),ve=T.material;if(G&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),zt.copy(T.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),zt.copy(de.boundingSphere.center)),zt.applyMatrix4(T.matrixWorld).applyMatrix4(mt)),Array.isArray(ve)){let Te=de.groups;for(let Oe=0,Ye=Te.length;Oe<Ye;Oe++){let _e=Te[Oe],Xe=ve[_e.materialIndex];Xe&&Xe.visible&&w.push(T,de,Xe,X,zt.z,_e,U)}}else ve.visible&&w.push(T,de,ve,X,zt.z,null,U)}}}let le=T.children;for(let Me=0,de=le.length;Me<de;Me++)hc(le[Me],U,X,G)}function Zh(T,U,X,G){let{opaque:W,transmissive:le,transparent:Me}=T;M.setupLightsView(X),xt===!0&&Z.setGlobalState(E.clippingPlanes,X),G&&ce.viewport(ie.copy(G)),W.length>0&&Ps(W,U,X),le.length>0&&Ps(le,U,X),Me.length>0&&Ps(Me,U,X),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Qh(T,U,X,G){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[G.id]===void 0){let _e=gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[G.id]=new Zt(1,1,{generateMipmaps:!0,type:_e?ia:pa,minFilter:Ba,samples:Math.max(4,vt.samples),stencilBuffer:n,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ze.workingColorSpace})}let le=M.state.transmissionRenderTarget[G.id],Me=G.viewport||ie;le.setSize(Me.z*E.transmissionResolutionScale,Me.w*E.transmissionResolutionScale);let de=E.getRenderTarget(),ve=E.getActiveCubeFace(),Te=E.getActiveMipmapLevel();E.setRenderTarget(le),E.getClearColor(q),ae=E.getClearAlpha(),ae<1&&E.setClearColor(16777215,.5),E.clear(),ya&&ye.render(X);let Oe=E.toneMapping;E.toneMapping=Ra;let Ye=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),M.setupLightsView(G),xt===!0&&Z.setGlobalState(E.clippingPlanes,G),Ps(T,X,G),He.updateMultisampleRenderTarget(le),He.updateRenderTargetMipmap(le),gt.has("WEBGL_multisampled_render_to_texture")===!1){let _e=!1;for(let Xe=0,yt=U.length;Xe<yt;Xe++){let ct=U[Xe],{object:ot,geometry:jt,material:we,group:Xt}=ct;if(we.side===ut&&ot.layers.test(G.layers)){let it=we.side;we.side=Nt,we.needsUpdate=!0,$h(ot,X,G,jt,we,Xt),we.side=it,we.needsUpdate=!0,_e=!0}}_e===!0&&(He.updateMultisampleRenderTarget(le),He.updateRenderTargetMipmap(le))}E.setRenderTarget(de,ve,Te),E.setClearColor(q,ae),Ye!==void 0&&(G.viewport=Ye),E.toneMapping=Oe}function Ps(T,U,X){let G=U.isScene===!0?U.overrideMaterial:null;for(let W=0,le=T.length;W<le;W++){let Me=T[W],{object:de,geometry:ve,group:Te}=Me,Oe=Me.material;Oe.allowOverride===!0&&G!==null&&(Oe=G),de.layers.test(X.layers)&&$h(de,U,X,ve,Oe,Te)}}function $h(T,U,X,G,W,le){N!==null&&W.isNodeMaterial&&N.setObject(T,W),T.onBeforeRender(E,U,X,G,W,le),T.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),W.onBeforeRender(E,U,X,G,T,le),W.transparent===!0&&W.side===ut&&W.forceSinglePass===!1?(W.side=Nt,W.needsUpdate=!0,E.renderBufferDirect(X,U,G,W,T,le),W.side=Ya,W.needsUpdate=!0,E.renderBufferDirect(X,U,G,W,T,le),W.side=ut):E.renderBufferDirect(X,U,G,W,T,le),T.onAfterRender(E,U,X,G,W,le)}function el(T){let U=0;for(let X of T)X.texture!==null&&U++;return U}function On(T,U,X){U.isScene!==!0&&(U=oa);let G=De.get(T),W=M.state.lights,le=M.state.shadowsArray,Me=W.state.version,de=Q.getParameters(T,W.state,le,U,X,M.state.lightProbeGridArray),ve=Q.getProgramCacheKey(de),Te=G.programs;G.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?U.environment:null,G.fog=U.fog;let Oe=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;G.envMap=C.get(T.envMap||G.environment,Oe),G.envMapRotation=G.environment!==null&&T.envMap===null?U.environmentRotation:T.envMapRotation,Te===void 0&&(T.addEventListener("dispose",We),Te=new Map,G.programs=Te,G.programVariants=new Map);let Ye=Te.get(ve);if(Ye!==void 0){if(G.currentProgram===Ye&&G.lightsStateVersion===Me)return al(T,de),Ye}else de.uniforms=Q.getUniforms(T),N!==null&&T.isNodeMaterial&&N.build(T,X,de),T.onBeforeCompile(de,E),Ye=Q.acquireProgram(de,ve),Te.set(ve,Ye),G.uniforms=de.uniforms;let _e=G.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(_e.clippingPlanes=Z.uniform),al(T,de),G.needsLights=Tf(T),G.lightsStateVersion=Me,G.needsLights&&(_e.ambientLightColor.value=W.state.ambient,_e.sunLights.value=W.state.sun,_e.sunLightShadows.value=W.state.sunShadow,_e.directionalLights.value=W.state.directional,_e.directionalLightShadows.value=W.state.directionalShadow,_e.spotLights.value=W.state.spot,_e.spotLightShadows.value=W.state.spotShadow,_e.rectAreaLights.value=W.state.rectArea,_e.ltc_1.value=W.state.rectAreaLTC1,_e.ltc_2.value=W.state.rectAreaLTC2,_e.pointLights.value=W.state.point,_e.pointLightShadows.value=W.state.pointShadow,_e.hemisphereLights.value=W.state.hemi,_e.sunShadowMatrix.value=W.state.sunShadowMatrix,_e.sunShadowCascade.value=W.state.sunShadowCascade,_e.directionalShadowMatrix.value=W.state.directionalShadowMatrix,_e.spotLightMatrix.value=W.state.spotLightMatrix,_e.spotLightMap.value=W.state.spotLightMap,_e.pointShadowMatrix.value=W.state.pointShadowMatrix),G.numLightProbeGrids=el(M.state.lightProbeGridArray),G.currentProgram=Ye,G.uniformsList=null,Ye}function Sf(T,U,X,G,W){let le=De.get(T),Me=le.currentProgram.id+","+G+","+W,de=le.programVariants.get(Me);return de===void 0?(de=On(T,U,X),le.programVariants.set(Me,de)):(le.currentProgram=de,le.uniformsList=null,le.outputColorSpace=G,le.toneMapping=W),de}function tl(T){if(T.uniformsList===null){let U=T.currentProgram.getUniforms();T.uniformsList=In.seqWithValue(U.seq,T.uniforms)}return T.uniformsList}function al(T,U){let X=De.get(T);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function Ef(T,U,X,G,W){U.isScene!==!0&&(U=oa),He.resetTextureUnits();let le=U.fog,Me=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?U.environment:null,de=V===null?E.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:Ze.workingColorSpace,ve=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Te=C.get(G.envMap||Me,ve),Oe=G.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ye=!!X.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),_e=!!X.morphAttributes.position,Xe=!!X.morphAttributes.normal,yt=!!X.morphAttributes.color,ct=Ra;G.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(ct=E.toneMapping);let ot=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,jt=ot!==void 0?ot.length:0,we=De.get(G),Xt=M.state.lights;if(xt===!0&&(xa===!0||T!==J)){let dt=T===J&&G.id===j;Z.setState(G,T,dt)}let it=!1,Fi=!1;G.version===we.__version?we.needsLights&&we.lightsStateVersion!==Xt.state.version||W.isBatchedMesh&&we.batching===!1||!W.isBatchedMesh&&we.batching===!0||W.isBatchedMesh&&we.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&we.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&we.instancing===!1||!W.isInstancedMesh&&we.instancing===!0||W.isSkinnedMesh&&we.skinning===!1||!W.isSkinnedMesh&&we.skinning===!0||W.isInstancedMesh&&we.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&we.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&we.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&we.instancingMorph===!1&&W.morphTexture!==null||we.envMap!==Te||G.fog===!0&&we.fog!==le||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==Z.numPlanes||we.numIntersection!==Z.numIntersection)||we.vertexAlphas!==Oe||we.vertexTangents!==Ye||we.morphTargets!==_e||we.morphNormals!==Xe||we.morphColors!==yt||we.morphTargetsCount!==jt||we.numLightProbeGrids!==el(M.state.lightProbeGridArray)?it=!0:(we.outputColorSpace!==de||we.toneMapping!==ct)&&(Fi=!0):(it=!0,we.__version=G.version);let Ht=we.currentProgram;(it===!0||Fi===!0)&&(Ht=Fi===!0?Sf(G,U,W,de,ct):On(G,U,W),N&&G.isNodeMaterial&&N.onUpdateProgram(G,Ht,we));let Ns=!1,gi=!1,zi=!1,et=Ht.getUniforms(),Pt=we.uniforms;if(ce.useProgram(Ht.program)&&(Ns=!0,gi=!0,zi=!0),G.id!==j&&(j=G.id,gi=!0),Ns||J!==T){ce.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),et.setValue(B,"projectionMatrix",T.projectionMatrix),et.setValue(B,"viewMatrix",T.matrixWorldInverse);let Rt=et.map.cameraPosition;Rt!==void 0&&Rt.setValue(B,Ia.setFromMatrixPosition(T.matrixWorld)),vt.logarithmicDepthBuffer&&et.setValue(B,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&et.setValue(B,"isOrthographic",T.isOrthographicCamera===!0),J!==T&&(J=T,gi=!0,zi=!0)}if(we.needsLights&&(Xt.state.sunShadowMap.length>0&&et.setValue(B,"sunShadowMap",Xt.state.sunShadowMap,He),Xt.state.directionalShadowMap.length>0&&et.setValue(B,"directionalShadowMap",Xt.state.directionalShadowMap,He),Xt.state.spotShadowMap.length>0&&et.setValue(B,"spotShadowMap",Xt.state.spotShadowMap,He),Xt.state.pointShadowMap.length>0&&et.setValue(B,"pointShadowMap",Xt.state.pointShadowMap,He)),W.isSkinnedMesh){et.setOptional(B,W,"bindMatrix"),et.setOptional(B,W,"bindMatrixInverse");let dt=W.skeleton;dt&&(dt.boneTexture===null&&dt.computeBoneTexture(),et.setValue(B,"boneTexture",dt.boneTexture,He))}W.isBatchedMesh&&(et.setOptional(B,W,"batchingTexture"),et.setValue(B,"batchingTexture",W._matricesTexture,He),et.setOptional(B,W,"batchingIdTexture"),et.setValue(B,"batchingIdTexture",W._indirectTexture,He),et.setOptional(B,W,"batchingColorTexture"),W._colorsTexture!==null&&et.setValue(B,"batchingColorTexture",W._colorsTexture,He));let Pa=X.morphAttributes;if((Pa.position!==void 0||Pa.normal!==void 0||Pa.color!==void 0)&&D.update(W,X,Ht),(gi||we.receiveShadow!==W.receiveShadow)&&(we.receiveShadow=W.receiveShadow,et.setValue(B,"receiveShadow",W.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&U.environment!==null&&(Pt.envMapIntensity.value=U.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=t0()),gi){if(et.setValue(B,"toneMappingExposure",E.toneMappingExposure),we.needsLights&&Af(Pt,zi),le&&G.fog===!0&&se.refreshFogUniforms(Pt,le),se.refreshMaterialUniforms(Pt,G,oe,Ee,M.state.transmissionRenderTarget[T.id]),we.needsLights&&we.numLightProbeGrids>0){let dt=y,Rt=0;for(let Va of M.state.lightProbeGridArray)Va.texture!==null&&(dt.textures[Rt]=Va.texture,dt.min[Rt]=Va.boundingBox.min,dt.max[Rt]=Va.boundingBox.max,dt.resolution[Rt]=Va.resolution,dt.intensity[Rt]=Va.intensity,Rt++);for(let Va in dt)dt[Va].length=Rt;Pt.probesSH.value=dt.textures,Pt.probesMin.value=dt.min,Pt.probesMax.value=dt.max,Pt.probesResolution.value=dt.resolution,Pt.probesIntensity.value=dt.intensity}In.upload(B,tl(we),Pt,He)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(In.upload(B,tl(we),Pt,He),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&et.setValue(B,"center",W.center),et.setValue(B,"modelViewMatrix",W.modelViewMatrix),et.setValue(B,"normalMatrix",W.normalMatrix),et.setValue(B,"modelMatrix",W.matrixWorld),G.uniformsGroups!==void 0){let dt=G.uniformsGroups;for(let Rt=0,Va=dt.length;Rt<Va;Rt++){let nl=dt[Rt];be.update(nl,Ht),be.bind(nl,Ht)}}return Ht}function Af(T,U){T.ambientLightColor.needsUpdate=U,T.sunLights.needsUpdate=U,T.sunLightShadows.needsUpdate=U,T.directionalLights.needsUpdate=U,T.directionalLightShadows.needsUpdate=U,T.pointLights.needsUpdate=U,T.pointLightShadows.needsUpdate=U,T.spotLights.needsUpdate=U,T.spotLightShadows.needsUpdate=U,T.rectAreaLights.needsUpdate=U,T.hemisphereLights.needsUpdate=U}function Tf(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(T,U,X){let G=De.get(T);G.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),De.get(T.texture).__webglTexture=U,De.get(T.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:X,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,U){let X=De.get(T);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(T,U=0,X=0){V=T,L=U,z=X;let G=null,W=!1,le=!1;if(T){let de=De.get(T);if(de.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(B.FRAMEBUFFER,de.__webglFramebuffer),ie.copy(T.viewport),fe.copy(T.scissor),Ue=T.scissorTest,ce.viewport(ie),ce.scissor(fe),ce.setScissorTest(Ue),j=-1;return}else if(de.__webglFramebuffer===void 0)He.setupRenderTarget(T);else if(de.__hasExternalTextures)He.rebindTextures(T,De.get(T.texture).__webglTexture,De.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Oe=T.depthTexture;if(de.__boundDepthTexture!==Oe){if(Oe!==null&&De.has(Oe)&&(T.width!==Oe.image.width||T.height!==Oe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");He.setupDepthRenderbuffer(T)}}let ve=T.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(le=!0);let Te=De.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Te[U])?G=Te[U][X]:G=Te[U],W=!0):T.samples>0&&He.useMultisampledRTT(T)===!1?G=De.get(T).__webglMultisampledFramebuffer:Array.isArray(Te)?G=Te[X]:G=Te,ie.copy(T.viewport),fe.copy(T.scissor),Ue=T.scissorTest}else ie.copy(Ne).multiplyScalar(oe).round(),fe.copy(st).multiplyScalar(oe).round(),Ue=pt;if(X!==0&&(G=I),ce.bindFramebuffer(B.FRAMEBUFFER,G)&&ce.drawBuffers(T,G),ce.viewport(ie),ce.scissor(fe),ce.setScissorTest(Ue),W){let de=De.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+U,de.__webglTexture,X)}else if(le){let de=U;for(let ve=0;ve<T.textures.length;ve++){let Te=De.get(T.textures[ve]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+ve,Te.__webglTexture,X,de)}}else if(T!==null&&X!==0){let de=De.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,de.__webglTexture,X)}j=-1};function il(T){let U=De.get(T);return(U.__readFormat!==T.format||U.__readType!==T.type)&&(U.__readFormat=T.format,U.__readType=T.type,U.__formatReadable=vt.textureFormatReadable(T.format),U.__typeReadable=vt.textureTypeReadable(T.type)),U}this.readRenderTargetPixels=function(T,U,X,G,W,le,Me,de=0){if(!(T&&T.isWebGLRenderTarget)){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Me!==void 0&&(ve=ve[Me]),Array.isArray(ve)&&(ve=ve[0]),ve){let Te=ce.getBoundFramebuffer(B.READ_FRAMEBUFFER);ce.bindFramebuffer(B.READ_FRAMEBUFFER,ve);try{let Oe=T.textures[de],Ye=Oe.format,_e=Oe.type;T.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+de);let Xe=il(Oe);if(Xe.__formatReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Xe.__typeReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=T.width-G&&X>=0&&X<=T.height-W&&B.readPixels(U,X,G,W,ne.convert(Ye),ne.convert(_e),le)}finally{ce.bindFramebuffer(B.READ_FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(T,U,X,G,W,le,Me,de=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Me!==void 0&&(ve=ve[Me]),Array.isArray(ve)&&(ve=ve[0]),ve)if(U>=0&&U<=T.width-G&&X>=0&&X<=T.height-W){let Te=ce.getBoundFramebuffer(B.READ_FRAMEBUFFER);ce.bindFramebuffer(B.READ_FRAMEBUFFER,ve);let Oe=T.textures[de],Ye=Oe.format,_e=Oe.type;T.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+de);let Xe=il(Oe);if(Xe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Xe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let yt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,yt),B.bufferData(B.PIXEL_PACK_BUFFER,le.byteLength,B.STREAM_READ),B.readPixels(U,X,G,W,ne.convert(Ye),ne.convert(_e),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),ce.bindFramebuffer(B.READ_FRAMEBUFFER,Te);let ct=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await md(B,ct,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,yt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,le),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(yt),B.deleteSync(ct),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,U=null,X=0){let G=Math.pow(2,-X),W=Math.floor(T.image.width*G),le=Math.floor(T.image.height*G),Me=U!==null?U.x:0,de=U!==null?U.y:0;He.setTexture2D(T,0),ce.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,X,0,0,Me,de,W,le),ce.unbindTexture()},this.copyTextureToTexture=function(T,U,X=null,G=null,W=0,le=0){let Me,de,ve,Te,Oe,Ye,_e,Xe,yt,ct=T.isCompressedTexture?T.mipmaps[le]:T.image;if(X!==null)Me=X.max.x-X.min.x,de=X.max.y-X.min.y,ve=X.isBox3?X.max.z-X.min.z:1,Te=X.min.x,Oe=X.min.y,Ye=X.isBox3?X.min.z:0;else{let et=Math.pow(2,-W);Me=Math.floor(T.width*et),de=Math.floor(T.height*et),T.isDataArrayTexture?ve=ct.depth:T.isData3DTexture?ve=Math.floor(ct.depth*et):ve=1,Te=0,Oe=0,Ye=0}G!==null?(_e=G.x,Xe=G.y,yt=G.z):(_e=0,Xe=0,yt=0);let ot=ne.convert(U.format),jt=ne.convert(U.type),we;U.isData3DTexture?(He.setTexture3D(U,0),we=B.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(He.setTexture2DArray(U,0),we=B.TEXTURE_2D_ARRAY):(He.setTexture2D(U,0),we=B.TEXTURE_2D),ce.activeTexture(B.TEXTURE0),ce.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,U.flipY),ce.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),ce.pixelStorei(B.UNPACK_ALIGNMENT,U.unpackAlignment);let Xt=ce.getParameter(B.UNPACK_ROW_LENGTH),it=ce.getParameter(B.UNPACK_IMAGE_HEIGHT),Fi=ce.getParameter(B.UNPACK_SKIP_PIXELS),Ht=ce.getParameter(B.UNPACK_SKIP_ROWS),Ns=ce.getParameter(B.UNPACK_SKIP_IMAGES);ce.pixelStorei(B.UNPACK_ROW_LENGTH,ct.width),ce.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ct.height),ce.pixelStorei(B.UNPACK_SKIP_PIXELS,Te),ce.pixelStorei(B.UNPACK_SKIP_ROWS,Oe),ce.pixelStorei(B.UNPACK_SKIP_IMAGES,Ye);let gi=T.isDataArrayTexture||T.isData3DTexture,zi=U.isDataArrayTexture||U.isData3DTexture;if(T.isDepthTexture){let et=De.get(T),Pt=De.get(U),Pa=De.get(et.__renderTarget),dt=De.get(Pt.__renderTarget);ce.bindFramebuffer(B.READ_FRAMEBUFFER,Pa.__webglFramebuffer),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let Rt=0;Rt<ve;Rt++)gi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.get(T).__webglTexture,W,Ye+Rt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.get(U).__webglTexture,le,yt+Rt)),B.blitFramebuffer(Te,Oe,Te+Me,Oe+de,_e,Xe,_e+Me,Xe+de,B.DEPTH_BUFFER_BIT,B.NEAREST);ce.bindFramebuffer(B.READ_FRAMEBUFFER,null),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(W!==0||T.isRenderTargetTexture||De.has(T)){let et=De.get(T),Pt=De.get(U);ce.bindFramebuffer(B.READ_FRAMEBUFFER,P),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,F);for(let Pa=0;Pa<ve;Pa++)gi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,et.__webglTexture,W,Ye+Pa):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,et.__webglTexture,W),zi?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Pt.__webglTexture,le,yt+Pa):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Pt.__webglTexture,le),W!==0?B.blitFramebuffer(Te,Oe,Te+Me,Oe+de,_e,Xe,_e+Me,Xe+de,B.COLOR_BUFFER_BIT,B.NEAREST):zi?B.copyTexSubImage3D(we,le,_e,Xe,yt+Pa,Te,Oe,Me,de):B.copyTexSubImage2D(we,le,_e,Xe,Te,Oe,Me,de);ce.bindFramebuffer(B.READ_FRAMEBUFFER,null),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else zi?T.isDataTexture||T.isData3DTexture?B.texSubImage3D(we,le,_e,Xe,yt,Me,de,ve,ot,jt,ct.data):U.isCompressedArrayTexture?B.compressedTexSubImage3D(we,le,_e,Xe,yt,ct.width,ct.height,ve,ot,ct.data):B.texSubImage3D(we,le,_e,Xe,yt,Me,de,ve,ot,jt,ct):T.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,le,_e,Xe,Me,de,ot,jt,ct.data):T.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,le,_e,Xe,ct.width,ct.height,ot,ct.data):B.texSubImage2D(B.TEXTURE_2D,le,_e,Xe,Me,de,ot,jt,ct);ce.pixelStorei(B.UNPACK_ROW_LENGTH,Xt),ce.pixelStorei(B.UNPACK_IMAGE_HEIGHT,it),ce.pixelStorei(B.UNPACK_SKIP_PIXELS,Fi),ce.pixelStorei(B.UNPACK_SKIP_ROWS,Ht),ce.pixelStorei(B.UNPACK_SKIP_IMAGES,Ns),le===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&B.generateMipmap(we),ce.unbindTexture()},this.initRenderTarget=function(T){De.get(T).__webglFramebuffer===void 0&&He.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?He.setTextureCube(T,0):T.isData3DTexture?He.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?He.setTexture2DArray(T,0):He.setTexture2D(T,0),ce.unbindTexture()},this.resetState=function(){L=0,z=0,V=null,ce.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ea}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}};var a0=(s,e,t)=>{let a=t*Math.PI/180,i=e*Math.cos(a),n=e*Math.sin(a),r=(s+.3963377774*i+.2158037573*n)**3,o=(s-.1055613458*i-.0638541728*n)**3,c=(s-.0894841775*i-1.291485548*n)**3;return new O(4.0767416621*r-3.3077115913*o+.2309699292*c,-1.2684380046*r+2.6097574011*o-.3413193965*c,-.0041960863*r-.7034186147*o+1.707614701*c)},Le={uTime:{value:0},uSunDir:{value:new O(.46,.8,-.39).normalize()},uSunCol:{value:new O(4.2,3.35,2.35)},uLampCol:{value:a0(.86,.105,66).multiplyScalar(1.9)},tCaus:{value:null},tWave:{value:null},tProbeA:{value:null},tProbeB:{value:null},uProbeBox:{value:new Re(-14,-98,28,116)},uDome:{value:new Re(0,-6,-42,78)},uAmbT:{value:new O(1.34,1.06,1.42)},uGrade:{value:new Re(1.25,.28,0,0)},uLamps:{value:[0,1,2,3,4].map(()=>new xe(0,0))},uAwake:{value:0},uPoolRect:{value:[0,1,2,3].map(()=>new Re)},uPoolTile:{value:[0,1,2,3].map(()=>new Re)},uPoolLv:{value:[0,1,2,3].map(()=>new Re)},tShadow:{value:null},uShadowM:{value:new Ae},uShadowOn:{value:1},uHero:{value:new Re(0,0,0,1)},uFocus:{value:new Re(0,0,0,0)},uColA:{value:[0,1,2,3].map(()=>new Re(0,0,-1,0))},uColB:{value:[0,1,2,3].map(()=>new xe)},uAspect:{value:1.33}},Pe=`
precision highp float; precision highp sampler2D;
uniform float uTime; uniform vec3 uSunDir, uSunCol, uLampCol, uAmbT; uniform vec4 uGrade; uniform sampler2D tCaus, tWave, tProbeA, tProbeB; uniform vec4 uProbeBox, uDome; uniform vec2 uLamps[5]; uniform float uAwake;
uniform vec4 uPoolRect[4], uPoolTile[4], uPoolLv[4]; uniform sampler2D tShadow; uniform mat4 uShadowM; uniform float uShadowOn; uniform vec4 uHero; uniform vec4 uFocus; uniform float uAspect;
float sat(float x){return clamp(x,0.,1.);} vec3 sq(vec3 v){return v*v;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
// \u6D77\u306E\u8272\uFF1A\u898B\u4E0A\u3052\u308B\u307B\u3069\u660E\u308B\u3044\u3002\u7A7A\u306E\u304B\u308F\u308A
vec3 seaBase(float y){
  vec3 c=mix(vec3(.012,.075,.110),vec3(.034,.205,.265),smoothstep(-.35,.03,y));
  c=mix(c,vec3(.085,.400,.470),smoothstep(-.02,.32,y)); c=mix(c,vec3(.30,.74,.76),smoothstep(.22,.72,y)); return mix(c,vec3(.72,.98,.92),smoothstep(.62,1.,y));
}
float domeExit(vec3 o,vec3 d){vec3 p=o-uDome.xyz;float b=dot(p,d),c=dot(p,p)-uDome.w*uDome.w;return -b+sqrt(max(b*b-c,0.));}
// \u6CE1\u306E\u5916\u3092\u901A\u3063\u305F\u8DDD\u96E2\u3060\u3051\u3001\u6D77\u306E\u9752\u306B\u5438\u308F\u308C\u308B
vec3 applySea(vec3 col,vec3 wp,vec3 cam){
  vec3 d=wp-cam;float L=length(d);d/=L;float ex=domeExit(cam,d);float w=max(L-ex,0.);
  vec3 fog=seaBase(max(d.y,-.12)*.9+.02);
  col=mix(fog*.55,col,exp(-L*.0042)); vec3 T=exp(-w*vec3(.075,.030,.024)); return col*T+fog*(1.-T);
}
float causAt(vec2 p){return texture2D(tCaus,p).r;}
// \u6D77\u9762\u306E\u3086\u3089\u304E\u304C\u843D\u3068\u3059\u5149\u306E\u7DB2\u3002\u65E5\u306A\u305F\u306E\u6240\u3060\u3051\u306B\u4F7F\u3046
float seaCaustic(vec3 wp){vec2 p=wp.xz-uSunDir.xz/uSunDir.y*wp.y;float a=causAt(p*.115+vec2(uTime*.006,0.)),b=causAt(p.yx*.047-vec2(0.,uTime*.004));return .52+1.25*a*(.45+1.1*b);}
int poolOf(vec3 p){for(int i=0;i<4;i++){vec4 r=uPoolRect[i];if(all(lessThan(abs(p.xz-r.xy),r.zw+.06)))return i;}return -1;}
vec2 poolUV(int i,vec2 xz){vec4 r=uPoolRect[i],t=uPoolTile[i];return t.xy+(clamp((xz-r.xy)/r.zw,-.995,.995)*.5+.5)*t.zw;}
#ifdef USE_WATERLIGHT
// \u6C60\u306E\u8FD1\u304F\uFF1A\u306C\u308C\u30FB\u6C34\u4E2D\u306E\u5149\u306E\u7DB2\u30FB\u6C34\u9762\u304B\u3089\u306E\u7167\u308A\u8FD4\u3057
vec3 waterLight(vec3 wp,vec3 n,inout vec3 alb,inout float rough,float sunV,out float under){
  vec3 add=vec3(0.);under=0.;
  for(int i=0;i<4;i++){vec4 r=uPoolRect[i];vec2 q=abs(wp.xz-r.xy)-r.zw;float d=uPoolLv[i].w>.5?max(length(wp.xz-r.xy)-r.z,0.):length(max(q,0.)); /* \u4E38\u3044\u6C60\u306F\u5186\u3067\u5224\u5B9A\u3002\u56DB\u89D2\u3067\u898B\u308B\u3068\u3001\u5916\u306E\u5E8A\u307E\u3067\u6C34\u4E2D\u306B\u306A\u308B */ float lv=uPoolLv[i].x,act=uPoolLv[i].y,mx=uPoolLv[i].z;
    if(d>5.)continue;
    if(d<.10&&wp.y<mx+.12){
      float wl=texture2D(tWave,poolUV(i,wp.xz)).r; float edge=lv+wl*.8+.035*noise(wp.xz*7.+wp.y*3.);
      float wet=smoothstep(edge+.16,edge-.02,wp.y); float damp=smoothstep(mx+.12,mx-.05,wp.y)*step(.01,act)*.0; wet=max(wet,damp);
      alb*=mix(1.,.62,wet*(1.-step(wp.y,edge)*.35)); rough=mix(rough,.16,wet*.85);
      float dp=edge-wp.y; if(dp>0.){under=1.; alb*=mix(vec3(1.),vec3(.36,.46,.47),smoothstep(.015,.09,alb.r-alb.b)*smoothstep(.0,.30,dp)); /* \u6C34\u306E\u4E2D\u306E\u77F3\u306F\u3001\u306C\u308C\u3066\u6DF1\u3044\u8272\u306B\u6C88\u3080\uFF08\u30E2\u30B6\u30A4\u30AF\u306E\u9752\u306F\u305D\u306E\u307E\u307E\uFF09 */ vec2 o=uSunDir.xz/uSunDir.y*min(dp,2.); vec2 u=poolUV(i,wp.xz+o*.75); vec2 e=uPoolTile[i].zw/(r.zw*2.)*.10;
        float c=texture2D(tWave,u).r*4.-texture2D(tWave,u+vec2(e.x,0)).r-texture2D(tWave,u-vec2(e.x,0)).r-texture2D(tWave,u+vec2(0,e.y)).r-texture2D(tWave,u-vec2(0,e.y)).r;
        float foc=clamp(1.+c*(6.+7.*min(dp,1.5)),.25,3.2); float web=causAt(wp.xz*.21+uTime*.013+c*.4)*causAt(wp.zx*.16-uTime*.010)*2.6; float k=(.35+web*1.5)*foc;
        add+=vec3(.55,.95,.92)*(.10+.42*sunV)*k*act*exp(-dp*.28); }
    }
    // \u6C34\u9762\u304B\u3089\u4E0A\u3078\u306E\u7167\u308A\u8FD4\u3057
    float h=wp.y-lv; if(h>0.&&h<6.){float f=exp(-d*.55)*exp(-h*.42)*act;f*=mix(.25,1.,sat(.65-n.y*.65));if(f>.01){vec2 p=wp.xz+n.xz*h*.6+vec2(wp.y*.5,wp.y*.8);float w=causAt(p*.24+vec2(uTime*.021,-uTime*.014))*causAt(p.yx*.19-vec2(uTime*.017,uTime*.012));add+=vec3(.50,.92,.90)*w*f*.95;}}
  } return add;
}
#endif
#ifdef USE_HEROSHADOW
float heroShadow(vec3 wp,vec3 n){vec4 p=uShadowM*vec4(wp+n*.02,1.);vec3 q=p.xyz/p.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;const float e=1./768.;
  for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*e*.9;s+=step(q.z-.0022,texture2D(tShadow,q.xy+o).r);}return mix(1.,s*.25,uShadowOn);}
float heroAO(vec3 wp,vec3 n){vec3 d=wp-uHero.xyz;float r2=dot(d.xz,d.xz);return 1.-.55*exp(-r2*9.)*smoothstep(.35,0.,abs(d.y))*sat(n.y)*uHero.w;}
#endif
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r;a*=a;float nh=sat(dot(n,h));float d=nh*nh*(a-1.)+1.;float k=(r+1.);k=k*k*.125;float nv=sat(dot(n,v)),nl=sat(dot(n,l));return min(a/(3.14159*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),24.)*nl;}
vec3 probeA(vec2 xz){return sq(texture2D(tProbeA,(xz-uProbeBox.xy)/uProbeBox.zw).rgb)*2.4*uAmbT;} vec3 probeB(vec2 xz){return sq(texture2D(tProbeB,(xz-uProbeBox.xy)/uProbeBox.zw).rgb)*vec3(2.4,2.4,1.2);}
int areaOf(vec3 p){return p.z>-17.4?0:p.z>-42.?1:p.z>-69.5?2:3;}
`,Xi={a2c:!0},Ch=`
// \u59EB\u306E\u624B\u524D\u306B\u6765\u305F\u7269\u306F\u900F\u304B\u3059\u3002\u67F1\u3068\u5C0F\u7269\u306F1\u3064\u307E\u308B\u3054\u3068\u540C\u3058\u6FC3\u3055\u3001\u58C1\u306F\u59EB\u306E\u307E\u308F\u308A\u3060\u3051\u3002
// 4\u500D\u30B5\u30F3\u30D7\u30EB\u306E\u63CF\u753B\u3067\u306F\u30011\u753B\u7D20\u306E\u4E2D\u306E\u8986\u3046\u5272\u5408\u3067\u534A\u900F\u660E\u306B\u3059\u308B\uFF08\u7DB2\u76EE\u304C\u51FA\u306A\u3044\uFF09
uniform vec4 uColA[4]; uniform vec2 uColB[4];
float tube(vec3 p,vec3 cam,float m){vec3 a=uFocus.xyz-cam;float L=length(a);a/=L;vec3 d=p-cam;float t=dot(d,a);float R=.95*clamp(t/L,0.,1.)+.25+m;return smoothstep(R*1.25,R*.55,length(d-a*t))*smoothstep(-.6-m,.1-m,t)*smoothstep(L-.42,L-.95,t);}
float veil(float k,vec4 frag){
  if(k<.02)return 1.; float n=fract(52.9829189*fract(dot(floor(frag.xy),vec2(.06711056,.00583715))));
#ifdef A2C
  if(k>.985)discard; /* \u3059\u3063\u304B\u308A\u6D88\u3048\u305F\u6240\u306F\u5965\u884C\u304D\u306B\u3082\u6B8B\u3055\u306A\u3044\uFF08\u3046\u3057\u308D\u306E\u6C34\u304C\u70B9\u3005\u306B\u306A\u3089\u306A\u3044\uFF09 */ return clamp(1.-k*1.02+(n-.5)*.25*smoothstep(1.,.85,k),0.,1.);
#else
  if(k>.985||n<k*.95)discard; return 1.;
#endif
}
float seeThrough(vec3 wp,vec4 frag,vec3 cam,float wall){ // \u77F3
  if(uFocus.w<.5)return 1.; float k=0.,c=0.;
  for(int i=0;i<4;i++){vec4 A=uColA[i];if(A.z>0.&&length(wp.xz-A.xy)<A.z*1.12&&wp.y>uColB[i].x-.02&&wp.y<uColB[i].y){c=1.;k=min(A.w*1.03,1.)*step(uColB[i].x+.58,wp.y);}}
  if(c<.5){float low=smoothstep(uFocus.y-.46,uFocus.y-.02,wp.y); /* \u8DB3\u3082\u3068\u306E\u4F4E\u3044\u7269\u306F\u900F\u304B\u3055\u306A\u3044 */ k=tube(wp,cam,0.)*low; if(wp.z<-79.85&&wp.z>-82.3&&abs(wp.x)<1.9&&wp.y<9.)k=0.; /* \u796D\u58C7\u306F\u900F\u304B\u3055\u306A\u3044\uFF08\u30AB\u30E1\u30E9\u304C\u4E0A\u3092\u901A\u308B\uFF09 */}
  k=max(k,wall*smoothstep(1.55,.85,length(wp-cam))); if(k>=.02&&!gl_FrontFacing)discard; /* \u900F\u304B\u3057\u305F\u77F3\u306E\u4E2D\u306E\u9762\u306F\u898B\u305B\u306A\u3044 */ return veil(k,frag);
}
float seeThing(vec4 o,float top,vec4 frag,vec3 cam){ // \u5C0F\u7269\u3002o=\u4E2D\u5FC3\u3068\u534A\u5F84\u3001top=\u3066\u3063\u307A\u3093\u306E\u9AD8\u3055\uFF08\u8DB3\u3082\u3068\u306E\u4F4E\u3044\u7269\u306F\u900F\u304B\u3055\u306A\u3044\uFF09
  if(uFocus.w<.5)return 1.; float k=tube(o.xyz,cam,o.w*.30)*smoothstep(uFocus.y-.42,uFocus.y-.12,top); return veil(max(k,smoothstep(o.w+.75,o.w+.30,length(o.xyz-cam))*step(cam.y-.5,top)),frag);
}
`,As=`
struct Lit{vec3 amb;vec3 lamp;float sun;};
Lit probeLit(vec3 wp){vec2 p=wp.xz;float o=step(abs(p.x),13.9)*step(-97.9,p.y)*step(p.y,17.9);vec3 A=probeA(p),B=probeB(p);
#ifdef PROBE_WIDE
  for(int i=0;i<4;i++){vec2 q=p+vec2(i<2?float(i)*2.6-1.3:0.,i<2?0.:float(i-2)*2.6-1.3);A=max(A,probeA(q));B=max(B,probeB(q));}
#endif
 vec2 l=uLamps[areaOf(wp)];Lit L;vec3 oA=vec3(.36,.80,.86)*1.15;
  L.amb=mix(oA,max(A,vec3(.085,.170,.190)),o);L.lamp=uLampCol*(B.r*l.x+B.g*l.y)*o;L.sun=mix(1.,min(B.b/max(uSunDir.y,.1),1.),o);return L;}
`;function rt(s={}){return{...Le,...s}}var ei=s=>Object.entries(s).filter(([,e])=>e).map(([e,t])=>`#define ${e} ${t===!0?"":t}
`).join("");var Nh=O,i0=6,Ph=1.55;function af(s){let e=s.geometry,t=e.index.array,a=e.attributes.position.array,i=t.length/3,n=new Int32Array(i),r=new Map;for(let u=0;u<i;u++){let b=t[u*3]*3,m=t[u*3+1]*3,g=t[u*3+2]*3,x=(a[b]+a[m]+a[g])/3,S=(a[b+2]+a[m+2]+a[g+2])/3,y=Math.floor((S+300)/i0)*4+(x<-5?0:x>5?2:1);n[u]=y,r.set(y,(r.get(y)??0)+1)}let o=[...r.keys()].sort((u,b)=>u-b),c=new Map,h=[],l=0;for(let u of o)c.set(u,l),h.push({s:l*3,n:r.get(u)*3,b:new ea}),l+=r.get(u);let d=new t.constructor(t.length),p=new Nh,f=new Map(o.map((u,b)=>[u,b]));for(let u=0;u<i;u++){let b=c.get(n[u]);c.set(n[u],b+1);let m=h[f.get(n[u])].b;for(let g=0;g<3;g++){let x=t[u*3+g];d[b*3+g]=x,m.expandByPoint(p.set(a[x*3],a[x*3+1],a[x*3+2]))}}return e.setIndex(new Ge(d,1)),s.frustumCulled=!1,s.userData.cells=h,s.userData.key="",s.material=[s.material,s.material.userData.see],s}var Uo=class{constructor(){this.fr=new li,this.m=new Ae,this.d=new Nh,this.c=new Nh,this.e=new ea,this.s=new da}seg(e,t,a){let i=0,n=1;for(let r of["x","y","z"]){let o=e.min[r]-Ph-t[r],c=e.max[r]+Ph-t[r];if(Math.abs(a[r])<1e-6){if(o>0||c<0)return!1;continue}let h=o/a[r],l=c/a[r];if(h>l&&([h,l]=[l,h]),i=Math.max(i,h),n=Math.min(n,l),i>n)return!1}return!0}ball(e,t,a,i){let n=this.c.copy(e.center).sub(t),r=Math.min(1,Math.max(0,n.dot(a)/i)),o=e.radius+Ph;return n.addScaledVector(a,-r).lengthSq()<o*o}update(e,t,a,i,n=[]){this.fr.setFromProjectionMatrix(this.m.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse));let r=t.position,o=this.d.set(a.x,a.y,a.z).sub(r),c=o.lengthSq()||1,h=a.w>.5;for(let l of e.children){let d=l.userData;if(d.cells){let u="";for(let g of d.cells)u+=i??(this.fr.intersectsBox(g.b)?h&&(g.b.max.y>a.y-.46&&this.seg(g.b,r,o)||n.some(x=>x.x>g.b.min.x-x.r&&x.x<g.b.max.x+x.r&&x.z>g.b.min.z-x.r&&x.z<g.b.max.z+x.r))?"1":"0":"-");if(u===d.key)continue;d.key=u;let b=l.geometry;b.clearGroups();let m=0;for(;m<u.length;){let g=u[m],x=m;for(;x+1<u.length&&u[x+1]===g;)x++;if(g!=="-"){let S=d.cells[m],y=d.cells[x];b.addGroup(S.s,y.s+y.n-S.s,+g)}m=x+1}l.visible=b.groups.length>0;continue}let p=l.material?.userData?.pair;if(!p||!l.visible)continue;let f;i!=null?f=!!i:h?l.isInstancedMesh?f=l.boundingSphere?this.ball(l.boundingSphere,r,o,c):!0:(l.geometry.boundingSphere||l.geometry.computeBoundingSphere(),f=this.ball(this.s.copy(l.geometry.boundingSphere).applyMatrix4(l.matrixWorld),r,o,c)):f=!1,l.material=f?p.see:p.plain,f&&!d.ball&&(l.geometry.boundingSphere||l.geometry.computeBoundingSphere(),d.ball=l.isInstancedMesh?(l.geometry.computeBoundingSphere(),l.geometry.boundingSphere.clone()):l.geometry.boundingSphere,l.onBeforeRender=(u,b,m,g,x)=>{let S=x.uniforms?.uBall;S&&(S.value.set(d.ball.center.x,d.ball.center.y,d.ball.center.z,d.ball.radius),d.top===void 0&&(l.geometry.boundingBox||l.geometry.computeBoundingBox(),d.top=l.geometry.boundingBox.max.y),x.uniforms.uBTop.value=d.top,x.uniformsNeedUpdate=!0)})}}},Dh=s=>{let e=s(!1),t=s(!0);return t.uniforms=e.uniforms,e.userData.see=t,e.userData.pair=t.userData.pair={plain:e,see:t},e};var n0="varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",sa=(s,e,t={})=>new Zt(s,e,{type:ia,format:na,minFilter:St,magFilter:St,depthBuffer:!1,...t}),ra=class s{constructor(e,t,a={}){this.m=new Ce({vertexShader:n0,fragmentShader:`precision highp float;varying vec2 vUv;
`+e,uniforms:t,depthTest:!1,depthWrite:!1,...a});let i=new at;i.setAttribute("position",new Ge(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),i.setAttribute("uv",new Ge(new Float32Array([0,0,2,0,0,2]),2)),this.s=new la,this.mesh=new Ie(i,this.m),this.mesh.frustumCulled=!1,this.s.add(this.mesh),this.c=s.cam??=new fi}render(e,t){e.setRenderTarget(t),e.render(this.s,this.c)}get u(){return this.m.uniforms}},Oo=class{constructor(e,t={}){this.opt={msaa:4,scale:1,...t},Xi.a2c=this.opt.msaa>0;let a=this.r=new Fo({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1,preserveDrawingBuffer:!!t.keep});a.outputColorSpace=Hi,a.toneMapping=Ra,a.autoClear=!1,a.info.autoReset=!1,a.setPixelRatio(1),this.opaque=new la,this.trans=new la,this.falls=new la,this.casters=new la;for(let i of[this.opaque,this.trans,this.falls,this.casters])i.matrixWorldAutoUpdate=!0;this.cam=new Yt(42,1.33,.12,420),this.rtCaus=sa(256,256,{type:ia,wrapS:hi,wrapT:hi,generateMipmaps:!0,minFilter:Ba}),Le.tCaus.value=this.rtCaus.texture,this.pCaus=new ra("uniform float uTime; void main(){vec2 p=mod(vUv*6.2831853,6.2831853)-250.;vec2 i=p;float c=1.;float t0=uTime*.55+23.;for(int n=0;n<5;n++){float t=t0*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c/=5.;c=1.17-pow(c,1.4);c=pow(abs(c),8.);gl_FragColor=vec4(min(c,1.6),0.,0.,1.);}",{uTime:Le.uTime}),this.rtSh=sa(768,768,{depthBuffer:!0,minFilter:tt,magFilter:tt}),Le.tShadow.value=this.rtSh.texture,this.shCam=new En(-2.6,2.6,2.6,-2.6,.1,14),this.copy=new ra("uniform sampler2D tC,tD;void main(){gl_FragColor=texture2D(tC,vUv);gl_FragDepth=texture2D(tD,vUv).r;}",{tC:{value:null},tD:{value:null}},{depthWrite:!0,depthTest:!0,depthFunc:un}),this.uScene={tScene:{value:null},tDepth:{value:null},tFalls:{value:null},uRes:{value:new xe},uNF:{value:new xe(.12,420)},uInvPV:{value:new Ae}},this.down=new ra("uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*e).rgb;}c/=8.;if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);c=min(c,vec3(9.));}gl_FragColor=vec4(c,1.);}",{t:{value:null},e:{value:new xe},k:{value:0}}),this.up=new ra("uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*e*.5).rgb*2.;c+=texture2D(t,vUv+vec2(i==0?-1.:i==1?1.:0.,i==2?-1.:i==3?1.:0.)*e).rgb;}gl_FragColor=vec4(c/12.*k,1.);}",{t:{value:null},e:{value:new xe},k:{value:1}},{blending:aa,transparent:!0}),this.fin=new ra(Pe+`uniform sampler2D tC,tB;uniform vec2 e;uniform float uFade,uExp;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      float lu(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
      void main(){ vec3 c=texture2D(tC,vUv).rgb; 
       float a=lu(texture2D(tC,vUv+vec2(-1,-1)*e).rgb),b=lu(texture2D(tC,vUv+vec2(1,-1)*e).rgb),d=lu(texture2D(tC,vUv+vec2(-1,1)*e).rgb),f=lu(texture2D(tC,vUv+vec2(1,1)*e).rgb),m=lu(c);
       vec2 g=vec2(-((a+b)-(d+f)),((a+d)-(b+f)));float mn=min(m,min(min(a,b),min(d,f))),mx=max(m,max(max(a,b),max(d,f)));
       if(mx-mn>max(.035,mx*.13)){float r=1./(min(abs(g.x),abs(g.y))+max((a+b+d+f)*.03,.008));g=clamp(g*r,-6.,6.)*e;vec3 p=.5*(texture2D(tC,vUv+g*(-.1667)).rgb+texture2D(tC,vUv+g*.1667).rgb);vec3 q=p*.5+.25*(texture2D(tC,vUv-g*.5).rgb+texture2D(tC,vUv+g*.5).rgb);float l=lu(q);c=(l<mn||l>mx)?p:q;}
       c+=texture2D(tB,vUv).rgb*.30; vec2 q=vUv-.5; c*=1.-dot(q,q)*.38; c*=uExp;
       c=aces(c*1.05); float L=dot(c,vec3(.25,.65,.10)); c=max(mix(vec3(L),c,uGrade.x),0.); c=mix(c,c*c*(3.-2.*c),uGrade.y); c=mix(vec3(.012,.020,.045),vec3(1.,.992,.975),c);
       c*=uFade; c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.; gl_FragColor=vec4(c,1.);}`,{...Le,tC:{value:null},tB:{value:null},e:{value:new xe},uFade:{value:1},uExp:{value:1.06}}),this.pre=[],this.mid=[],this.stats={},this.view=new Uo,this.force=null}resize(e,t,a){this.css=[e,t],this.dpr=a;let i=this.r;i.setSize(e,t,!1),i.domElement.width=Math.round(e*Math.min(a,this.opt.maxOut??2)),i.domElement.height=Math.round(t*Math.min(a,this.opt.maxOut??2)),this.setScale(this.opt.scale)}setScale(e){this.opt.scale=e;let t=Math.max(16,Math.round(this.css[0]*e)),a=Math.max(16,Math.round(this.css[1]*e));this.W=t,this.H=a;for(let c of["rtA","rtC","rtF",...(this.bl??[]).map((h,l)=>l)])(typeof c=="number"?this.bl[c]:this[c])?.dispose();let i=new Ua(t,a,ma);i.format=Aa,this.rtA=sa(t,a,{depthBuffer:!0,depthTexture:i,samples:this.opt.msaa}),this.rtC=sa(t,a,{depthBuffer:!0}),this.rtF=sa(t>>1,a>>1),this.bl=[];let n=t>>1,r=a>>1;for(let c=0;c<6&&r>8;c++)this.bl.push(sa(n,r)),n>>=1,r>>=1;let o=this.uScene;o.tScene.value=this.rtA.texture,o.tDepth.value=i,o.tFalls.value=this.rtF.texture,o.uRes.value.set(t,a),this.cam.aspect=t/a,Le.uAspect.value=t/a,this.cam.updateProjectionMatrix(),this.r.domElement.width=Math.round(this.css[0]*Math.min(this.dpr,2)),this.r.domElement.height=Math.round(this.css[1]*Math.min(this.dpr,2))}warm(){let e=[],t=this.opt.scale;for(let a of[this.opaque,this.trans,this.falls,this.casters])a.traverse(i=>{e.push([i,i.visible,i.frustumCulled]),i.visible=!0,i.frustumCulled=!1});this.setScale(.12);for(let a of[0,1]){this.force=a;for(let[i]of e)i.visible=!0;this.render()}this.force=null;for(let[a,i,n]of e)a.visible=i,a.frustumCulled=n,a.userData.cells&&(a.userData.key="");this.setScale(t)}render(){let e=this.r,t=e.getContext(),a=this.cam;e.info.reset(),a.updateMatrixWorld(),this.view.update(this.opaque,a,Le.uFocus.value,this.force,this.occl?.on),this.uScene.uInvPV.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse).invert(),this.pCaus.render(e,this.rtCaus);for(let p of this.pre)p(e);let i=Le.uHero.value,n=Le.uSunDir.value,r=this.shCam;r.position.set(i.x+n.x*7,i.y+.8+n.y*7,i.z+n.z*7),r.lookAt(i.x,i.y+.8,i.z),r.updateMatrixWorld(),r.updateProjectionMatrix(),Le.uShadowM.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),e.setRenderTarget(this.rtSh),e.setClearColor(16777215,1),e.clear(),e.render(this.casters,r),e.setRenderTarget(this.rtA),e.setClearColor(401966,1),e.clear(),e.render(this.opaque,a),this.stats.callsA=e.info.render.calls,e.setRenderTarget(this.rtF),e.setClearColor(0,0),e.clear(),this.falls.children.some(p=>p.visible)&&e.render(this.falls,a);for(let p of this.mid)p(e);this.copy.u.tC.value=this.rtA.texture,this.copy.u.tD.value=this.rtA.depthTexture,e.setRenderTarget(this.rtC),e.clear(),this.copy.render(e,this.rtC),e.render(this.trans,a);let o=this.down,c=this.up,h=this.bl,l=this.rtC;for(let p=0;p<h.length;p++)o.u.t.value=l.texture,o.u.e.value.set(1/l.width,1/l.height),o.u.k.value=p===0?1:0,o.render(e,h[p]),l=h[p];for(let p=h.length-1;p>0;p--)c.u.t.value=h[p].texture,c.u.e.value.set(1/h[p].width,1/h[p].height),c.u.k.value=.85,c.render(e,h[p-1]);let d=this.fin;d.u.tC.value=this.rtC.texture,d.u.tB.value=h[0].texture,d.u.e.value.set(1/this.W,1/this.H),e.setRenderTarget(null),e.setViewport(0,0,e.domElement.width,e.domElement.height),d.render(e,null),this.stats.calls=e.info.render.calls,this.stats.tris=e.info.render.triangles}};var s0=`
attribute vec2 uv1; varying vec2 vUv,vUv1; varying vec3 vW,vN;
void main(){vUv=uv;vUv1=uv1;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,r0=`
uniform sampler2D tA,tN,tLA,tLB; uniform vec2 uLamp; uniform float uMetal,uGloss,uNs,uMacro; varying vec2 vUv,vUv1; varying vec3 vW,vN;
vec3 bump(vec3 n,vec3 t){vec3 p1=dFdx(vW),p2=dFdy(vW);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 a=cross(p2,n),b=cross(n,p1);vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(T*k*t.x+B*k*t.y+n*t.z);}
void main(){
  float see=1.;
#ifdef SEEON
  see=seeThrough(vW,gl_FragCoord,cameraPosition,smoothstep(.75,.45,abs(vN.y)));
#endif
  vec3 ng=normalize(vN);
#ifndef ROCK
  vec3 alb=texture2D(tA,vUv).rgb; vec3 nr=texture2D(tN,vUv).rgb; vec2 xy=(nr.xy*2.-1.)*uNs;
#endif
  vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; if(dot(ng,V)<0.&&!gl_FrontFacing)ng=-ng;
#ifdef ROCK
  float xz=vW.x+vW.z; /* \u5C64\u3092\u3086\u308B\u304F\u3046\u306D\u3089\u305B\u308B\uFF1A6m \u3054\u3068\u306E\u304F\u308A\u8FD4\u3057\u304C\u3001\u540C\u3058\u9AD8\u3055\u306B\u4E26\u3070\u306A\u3044 */ vec3 pw=vW/6.;pw.y+=.115*sin(xz*.21+.6)+.045*sin(xz*.47+vW.y*.12);
  /* \u672C\u5F53\u306E\u9762\u3068\u307B\u3068\u3093\u3069\u76F4\u89D2\u306B\u306A\u308B\u8CBC\u308A\u65B9\u306F\u4F7F\u308F\u306A\u3044\uFF08\u7D75\u304C\u5F15\u304D\u306E\u3073\u3066\u3001\u6BDB\u306E\u7B4B\u306B\u898B\u3048\u308B\u306E\u3092\u9632\u3050\uFF09 */ vec3 gn=cross(dFdx(vW),dFdy(vW));gn*=inversesqrt(max(dot(gn,gn),1e-24));
  vec3 dX=dFdx(pw),dY=dFdy(pw),an=normalize(abs(ng)*smoothstep(.10,.50,abs(gn))+1e-4); vec2 u1,u2,x1,y1,x2,y2; vec3 t1,b1,t2,b2; float wa,wb;
  bool ax=an.x>=an.y&&an.x>=an.z, ay=!ax&&an.y>=an.z; const vec3 EX=vec3(1.,0.,0.),EY=vec3(0.,1.,0.),EZ=vec3(0.,0.,1.);
  if(ax){u1=pw.zy;x1=dX.zy;y1=dY.zy;t1=EZ;b1=EY;wa=an.x;}else if(ay){u1=pw.xz;x1=dX.xz;y1=dY.xz;t1=EX;b1=EZ;wa=an.y;}else{u1=pw.xy;x1=dX.xy;y1=dY.xy;t1=EX;b1=EY;wa=an.z;}
  bool sx=!ax&&(ay?an.x>=an.z:an.x>=an.y), sy=!ay&&(ax?an.y>an.z:an.y>an.x);
  if(sx){u2=pw.zy;x2=dX.zy;y2=dY.zy;t2=EZ;b2=EY;wb=an.x;}else if(sy){u2=pw.xz;x2=dX.xz;y2=dY.xz;t2=EX;b2=EZ;wb=an.y;}else{u2=pw.xy;x2=dX.xy;y2=dY.xy;t2=EX;b2=EY;wb=an.z;}
  vec2 wq=clamp((vec2(wa,wb)-.5773)/(1.-.5773)+.02,0.,1.); wq/=wq.x+wq.y; vec3 a1=textureGrad(tA,u1,x1,y1).rgb,a2=textureGrad(tA,u2,x2,y2).rgb,r1=textureGrad(tN,u1,x1,y1).rgb,r2=textureGrad(tN,u2,x2,y2).rgb;
  // 2\u65B9\u5411\u306E\u7D75\u306F\u3001\u51FA\u3063\u3071\u3063\u3066\u3044\u308B\u65B9\u3092\u624B\u524D\u306B\u51FA\u3057\u3066\u5207\u308A\u304B\u3048\u308B\uFF08\u534A\u5206\u305A\u3064\u6DF7\u305C\u308B\u3068\u3001\u307C\u3051\u3066\u6BDB\u306E\u3088\u3046\u306B\u898B\u3048\u308B\uFF09\u3002b \u306F\u9AD8\u3055
  float k2=smoothstep(.34,.66,wq.y+(r2.b-r1.b)*.30); wq=vec2(1.-k2,k2); vec3 alb=a1*wq.x+a2*wq.y; float hh=r1.b*wq.x+r2.b*wq.y;
  vec2 e1=(r1.xy*2.-1.)*uNs*wq.x,e2=(r2.xy*2.-1.)*uNs*wq.y; float flat1=1.-.55*smoothstep(.55,.95,ng.y); vec3 n=normalize(ng+(t1*e1.x+b1*e1.y+t2*e2.x+b2*e2.y)*1.5*flat1); float rough=.93-.10*hh;
  if(dist<7.){ /* \u8FD1\u304F\u3067\u898B\u305F\u6642\u3060\u3051\u3001\u540C\u3058\u7D75\u3092\u7D30\u304B\u304F\u91CD\u306D\u3066\u77F3\u306E\u808C\u3092\u51FA\u3059\u3002\u7D30\u304B\u3044\u7D75\u306F\u3001\u9762\u306E\u672C\u5F53\u306E\u5411\u304D\u3067\u8CBC\u308B\uFF08\u306E\u3073\u306A\u3044\uFF09 */
    float nk=smoothstep(7.,2.5,dist);vec3 ag=abs(gn);bool gx=ag.x>=ag.y&&ag.x>=ag.z,gy=!gx&&ag.y>=ag.z;vec3 q=pw*4.7+.37,qx=dX*4.7,qy=dY*4.7;
    vec3 d=(gx?textureGrad(tN,q.zy,qx.zy,qy.zy):gy?textureGrad(tN,q.xz,qx.xz,qy.xz):textureGrad(tN,q.xy,qx.xy,qy.xy)).rgb;d.xy=(d.xy*2.-1.)*.55*nk;
    n=normalize(n+(gx?EZ:EX)*d.x+(gy?EZ:EY)*d.y);alb*=mix(1.,.66+.68*d.b,nk*.8);}
  // \u5927\u304D\u306A\u8272\u306E\u5C64\uFF1A\u6A2A\u306B\u9577\u304F\u5F15\u304D\u306E\u3070\u3057\u305F\u540C\u3058\u7D75\u3067\u30016m \u3088\u308A\u5927\u304D\u3044\u6FC3\u6DE1\u3092\u4F5C\u308B
  vec3 big=texture2D(tA,vec2(xz*.017+vW.x*.011+.31,pw.y*.36+.12)).rgb; float mac=big.g*1.35;
  alb*=mix(vec3(1.),mix(vec3(big.g/.294),big/vec3(.322,.294,.229),.15),.60);
  // \u4E0A\u3092\u5411\u3044\u305F\u6240\u306B\u306F\u6DE1\u3044\u7802\u3001\u4E0B\u3092\u5411\u3044\u305F\u6240\u3068\u304F\u307C\u307F\u306B\u306F\u9752\u7DD1\u306E\u304B\u3052
  float upk=smoothstep(.30,.80,n.y*.55+ng.y*.55+(hh-.5)*.25), dnk=smoothstep(.05,-.55,ng.y)*.55+smoothstep(.42,.10,hh)*.35;
  alb=mix(alb,vec3(.50,.45,.35)*(.75+.5*big.g/.294*.5),upk*.46); alb*=mix(vec3(1.),vec3(.62,.76,.76),dnk);
#else
  vec3 n=bump(ng,vec3(xy,sqrt(max(1.-dot(xy,xy),.05)))); float rough=nr.b;
  float mac=texture2D(tA,vUv*.173+.31).g;
#endif
  alb*=mix(1.,.62+.85*mac/.42*.42,uMacro); 
  vec3 LA=max(sq(texture2D(tLA,vUv1).rgb)*2.4,vec3(.085,.105,.112))*uAmbT; /* \u5149\u306E\u5C4A\u304B\u306A\u3044\u6240\u3082\u3001\u307E\u3063\u9ED2\u306B\u3057\u306A\u3044 */ vec3 LB=sq(texture2D(tLB,vUv1).rgb)*vec3(2.4,2.4,1.2);
  float occ=sat(dot(LA,vec3(.34))*1.25);
  float under; vec3 wl=vec3(0.);
#ifdef USE_WATERLIGHT
  wl=waterLight(vW,ng,alb,rough,LB.b,under);
#endif
  float gl=max(dot(ng,uSunDir),.12); float ratio=clamp(max(dot(n,uSunDir),0.)/gl,0.,2.2); float sh=heroShadow(vW,ng); float ca=seaCaustic(vW);
  vec3 sun=uSunCol*LB.b*ratio*ca*sh/3.14159; 
  vec3 sky=LA*clamp(1.+(n.y-ng.y)*.75+dot(n-ng,vec3(-.1,0.,.25)),.35,1.7)*heroAO(vW,ng);
  float lk=LB.r*uLamp.x+LB.g*uLamp.y; lk=min(lk,.45)+.50*(1.-exp(-max(lk-.45,0.)/.50)); /* \u706F\u308A\u306E\u3059\u3050\u305D\u3070\u306E\u77F3\u304C\u767D\u304F\u98DB\u3070\u306A\u3044\u3088\u3046\u306B\u3001\u306A\u3060\u3089\u304B\u306B\u982D\u3046\u3061 */ vec3 lamp=uLampCol*lk*clamp(1.+dot(n-ng,V)*.6,.5,1.5);
  vec3 col=alb*(sky+sun+lamp+wl);
  float f0=.04;float fr=f0+(1.-f0)*pow(1.-sat(dot(n,V)),5.)*(1.-rough)*(1.-rough*.6);
  vec3 R=reflect(-V,n); vec3 env=mix(seaBase(R.y*.8+.12),vec3(.16,.33,.36),rough*.8)*(.25+.75*occ)+uLampCol*lk*.35; col+=env*fr*(.4+occ*.8);
  col+=uSunCol*LB.b/gl*sh*ca*ggx(n,V,uSunDir,max(rough,.12))*.35*f0*2.2;
  col=applySea(col,vW,cameraPosition); gl_FragColor=vec4(col,see);
}`;function nf(s,e,t,a={}){let i=rt({tA:{value:s.a},tN:{value:s.n},tLA:{value:e.a},tLB:{value:e.b},uLamp:Le.uLamps.value[t]?{value:Le.uLamps.value[t]}:{value:new xe},uMetal:{value:0},uGloss:{value:0},uNs:{value:a.ns??1},uMacro:{value:a.macro??.55}});return Dh(n=>new Ce({uniforms:i,vertexShader:Pe+s0,fragmentShader:ei({USE_WATERLIGHT:t<4,USE_HEROSHADOW:!0,ROCK:!!a.rock,SEEON:n,A2C:n&&Xi.a2c})+Pe+(n?Ch:"")+r0,side:ut,alphaToCoverage:n&&Xi.a2c}))}var o0=`
attribute vec4 color; varying vec3 vW,vN,vC,vL; varying float vA; varying vec2 vUv;
#ifdef FLOWER
attribute vec4 aux; attribute float open;
#endif
#ifdef CRAB
attribute vec4 aux; attribute float walk;
#endif
#ifdef SWAY
uniform float uSway;
#endif
/*ATTR*/
#ifdef SEEON
uniform vec4 uBall; uniform float uBTop; varying vec4 vO; varying float vT;
#endif
void main(){
  vec3 p=position,n=normal; vC=color.rgb*color.rgb; vA=color.a; vUv=uv; vL=p;
  mat4 M=modelMatrix;
#ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
#endif
  vec3 o=M[3].xyz;
#ifdef SEEON
  vO=vec4((M*vec4(uBall.xyz,1.)).xyz,uBall.w*length(M[0].xyz)); vT=(M*vec4(uBall.x,uBTop,uBall.z,1.)).y;
#endif
#ifdef FLOWER
  float op=open; vA=op;
  if(aux.w>.5){float br=.5+.5*sin(uTime*.9+o.x*2.+o.z);float th=mix(1.50,.24+.50*aux.z+.06*br,op)*(.62+.38*aux.y)+(1.-op)*aux.y*.35;float c=cos(th),s=sin(th);float cl=1.-smoothstep(.18,.78,op),v=aux.y;vec3 bud=vec3(p.x*(.62-.34*v),p.z*(1.16-.16*aux.z),mix(.115,.004,v)+.135*sin(3.14159*pow(v,.80))*(1.-.22*aux.z)-p.x*p.x*2.2),bn=normalize(vec3(p.x*6.,.9*(v-.35),1.)); p=vec3(p.x*mix(.62,1.,op),p.y*c+p.z*s,p.z*c-p.y*s+.10*op+.05);n=vec3(n.x,n.y*c+n.z*s,n.z*c-n.y*s); p=mix(p,bud,cl);n=mix(n,bn,cl);float a=aux.x;float ca=cos(a),sa=sin(a);p=vec3(p.x*ca+p.z*sa,p.y+.23,p.z*ca-p.x*sa);n=vec3(n.x*ca+n.z*sa,n.y,n.z*ca-n.x*sa);}
  p*=mix(.72,1.,op);
#endif
#ifdef CRAB
  if(abs(aux.x)>.5){float ph=uTime*11.+aux.x*2.1;p.y+=max(sin(ph),0.)*.035*walk*step(.16,abs(p.x));p.z+=cos(ph)*.03*walk*step(.16,abs(p.x));} if(abs(aux.y)>.5){p.y+=(.5+.5*sin(uTime*3.+o.x))*.03+walk*.02;}
#endif
  /*HOOK*/
  vec4 w=M*vec4(p,1.);
#ifdef SWAY
  float k=color.a*uSway*length(M[1].xyz); w.x+=k*(sin(uTime*.8+o.x*.7+o.z*.35+w.y*.35)+.4*sin(uTime*1.7+o.z)); w.z+=k*.7*cos(uTime*.67+o.z*.6+w.y*.3);
#endif
  vW=w.xyz; vN=normalize(mat3(M)*n); gl_Position=projectionMatrix*viewMatrix*w;
}`,c0=`
#ifdef SEEON
varying vec4 vO; varying float vT;
#endif
uniform float uRough,uSpec,uIri,uTrans,uGlow,uMetal,uRipple; uniform vec3 uTint; varying vec3 vW,vN,vC,vL; varying float vA; varying vec2 vUv;
#ifdef DETAIL
uniform sampler2D tN; uniform float uDs;
#ifdef DETALB
uniform sampler2D tA;
#endif
#endif
void main(){
  float see=1.;
#ifdef SEEON
  see=seeThing(vO,vT,gl_FragCoord,cameraPosition);
#endif
  vec3 n=normalize(vN); vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; if(dot(n,V)<-.05)n=-n; vec3 alb=vC*uTint;float rough=uRough;
#ifdef DETAIL
  vec3 an=abs(n);vec2 duv=(an.y>.6?vL.xz:(an.x>an.z?vL.zy:vL.xy))*uDs;vec3 d=texture2D(tN,duv).rgb;
#ifdef DETALB
  vec3 da=texture2D(tA,duv).rgb;alb*=mix(vec3(1.),da/vec3(.42,.38,.32),.75);
#endif
 n=normalize(n+(vec3(d.x,d.y,d.x)-.5)*.55*(1.-an*.6)); rough=clamp(rough*(.6+d.b*.6),.12,1.);
#endif
  Lit L=probeLit(vW); float under; vec3 wl=waterLight(vW,n,alb,rough,L.sun*uSunDir.y,under);
  float nl=dot(n,uSunDir); float ca=seaCaustic(vW); float sh=heroShadow(vW,n); float wrap=uTrans*.6; float dif=max((nl+wrap)/(1.+wrap),0.)+uTrans*.35*max(-nl,0.);
  vec3 amb=L.amb*mix(.42,1.12,n.y*.5+.5); vec3 lamp=L.lamp*(.75+.35*sat(dot(n,V)));
  vec3 lit=amb+uSunCol*L.sun*dif*ca*sh/3.14159+lamp+wl; vec3 col=alb*lit*(1.-uMetal*.75);
  vec3 R=reflect(-V,n); float nv=sat(dot(n,V)); vec3 f0=mix(vec3(.04+.05*uIri),alb,uMetal); vec3 F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-rough*.7);
  vec3 env=mix(seaBase(R.y*.85+.10)*1.15,L.amb*.8,rough)+L.lamp*.6; 
  if(uIri>0.){float t=nv*1.6+.35*sin(vL.x*2.1+vL.y*3.)+vL.z*.4;vec3 ir=.5+.5*cos(6.2831*(t+vec3(.0,.33,.60)));col*=mix(vec3(1.),.72+.56*ir,uIri*.55);env*=mix(vec3(1.),.55+.9*ir,uIri);F+=uIri*.10;}
  col+=env*F*uSpec*(.35+.65*sat(L.amb.g)); col+=uSunCol*L.sun*sh*ca*ggx(n,V,uSunDir,max(rough,.10))*F*uSpec*.55;
  col+=alb*uGlow; col=applySea(col,vW,cameraPosition); gl_FragColor=vec4(col,see);
}`;function lt(s={}){let e={uRough:{value:s.rough??.6},uSpec:{value:s.spec??1},uIri:{value:s.iri??0},uTrans:{value:s.trans??0},uGlow:{value:s.glow??0},uMetal:{value:s.metal??0},uRipple:{value:0},uTint:{value:s.tint??new O(1,1,1)},uSway:{value:s.sway??0},uBall:{value:new Re(0,0,0,.5)},uBTop:{value:.5}};s.detail&&(e.tN={value:s.detail},e.uDs={value:s.ds??1}),s.da&&(e.tA={value:s.da});let t=rt({...e,...s.u??{}}),a=i=>new Ce({uniforms:t,vertexShader:ei({FLOWER:s.flower,CRAB:s.crab,SWAY:!!s.sway,SEEON:i})+Pe+o0.replace("/*ATTR*/",s.attr??"").replace("/*HOOK*/",s.hook??""),fragmentShader:ei({USE_WATERLIGHT:!0,USE_HEROSHADOW:!0,DETAIL:!!s.detail,DETALB:!!s.da,SEEON:i,PROBE_WIDE:s.wide,A2C:i&&Xi.a2c})+Pe+(i?Ch:"")+As+c0,side:s.side??ut,alphaToCoverage:i&&Xi.a2c});return s.nosee?a(!1):Dh(a)}function Bo(s,e,t,a=0){let i=n=>n.toFixed(3);return new Ce({uniforms:rt(),transparent:!0,depthWrite:!1,blending:ba,blendEquation:Oa,blendSrc:us,blendDst:Hr,blendSrcAlpha:us,blendDstAlpha:bt,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,vertexShader:Pe+"varying vec2 q;varying vec3 vW;varying float vS;void main(){vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.y=floor(o.y*5.+.05)/5.+.016;q=position.xz;vS=smoothstep(2.0,2.6,length(o.xz-uHero.xz))*step(.01,length(instanceMatrix[0].xyz));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",fragmentShader:Pe+`varying vec2 q;varying vec3 vW;varying float vS;void main(){float sun=sat(probeB(vW.xz).z);float r=length(q/vec2(${i(s)},${i(e)}));float k=${i(t)}*smoothstep(1.25,.25,r)+${i(a)}*sun*vS*smoothstep(1.,.5,r*.71);k*=exp(-length(vW-cameraPosition)*.03);if(k<.004)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.26,.34,.42),k),1.);}`})}function Nn(s={}){return new Ce({uniforms:rt({uLampK:{value:s.lamp??0},uHue:{value:s.hue??0},uSel:{value:1}}),vertexShader:Pe+`
  varying vec3 vW,vN,vL; varying float vG; 
#ifdef USE_INSTANCING
  attribute float glow;
#endif
  void main(){mat4 M=modelMatrix; vG=1.;
#ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix; vG=glow;
#endif
  vec4 w=M*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:Pe+As+`
  uniform float uLampK,uHue; varying vec3 vW,vN,vL; varying float vG;
  void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);Lit L=probeLit(vW);float nv=sat(dot(n,V));vec3 R=reflect(-V,n);
   vec3 ir=.5+.5*cos(6.2831*(nv*.9+uHue+vec3(0.,.30,.62)));vec3 alb=mix(vec3(.90,.86,.80),ir,.20);
   vec3 c=alb*(L.amb*mix(.55,1.1,n.y*.5+.5)+uSunCol*L.sun*max((dot(n,uSunDir)+.3)/1.3,0.)/3.14159+L.lamp);
   c+=seaBase(R.y*.9+.1)*(.10+.75*pow(1.-nv,4.)); c+=uSunCol*L.sun*(ggx(n,V,uSunDir,.18)*.07); vec3 h=normalize(V+vec3(-.2,.9,.4));c+=vec3(1.,.97,.9)*pow(sat(dot(n,h)),90.)*.9;
   float g=uLampK*vG; vec3 em=uLampCol*(.80+.85*pow(nv,1.5))*mix(vec3(1.),.70+.60*ir,.35); c=mix(c,em*.95+c*.30,min(g,1.25));
   gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.);}`})}var tM=(function(){var s="b9H79Tebbbe9ok9Geueu9Geub9Gbb9Gruuuuuuueu9Gvuuuuueu9Gduueu9Gluuuueu9Gvuuuuub9Gouuuuuub9Gluuuub9GiuuueuiE8AdilveoveovrrwrrrDDoDrbqqbelve9Weiiviebeoweuecj:Gdkr:PlCo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8F9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWV9mW4W2be8A9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWVbd8F9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWV9c9V919U9KbiE9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949wWV79P9V9UblY9TW79O9V9Wt9FW9U9J9V9KW69U9KW949c919M9MWVbv8E9TW79O9V9Wt9FW9U9J9V9KW69U9KW949c919M9MWV9c9V919U9Kbo8A9TW79O9V9Wt9FW9U9J9V9KW69U9KW949wWV79P9V9UbrE9TW79O9V9Wt9FW9U9J9V9KW69U9KW949tWG91W9U9JWbwa9TW79O9V9Wt9FW9U9J9V9KW69U9KW949tWG91W9U9JW9c9V919U9KbDL9TW79O9V9Wt9FW9U9J9V9KWS9P2tWV9p9JtbqK9TW79O9V9Wt9FW9U9J9V9KWS9P2tWV9r919HtbkL9TW79O9V9Wt9FW9U9J9V9KWS9P2tWVT949WbxY9TW79O9V9Wt9FW9U9J9V9KWS9P2tWVJ9V29VVbmE9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94J9H9J9OWbza9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94J9H9J9OW9ttV9P9WbHa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9WbOK9TW79O9V9Wt9F79W9Ht9P9H29t9VVt9sW9T9H9WbAl79IV9RbXDwebcekdKYq:Nf8Adbk;wadhud9:8Jjjjjbc;qw9Rgr8KjjjjbcbhwdnaeTmbabcbyd;i:I:cjbaoaocb9iEgDc:GeV86bbarc;adfcbcjdz:xjjjb8AdnaiTmbarc;adfadalz:wjjjb8Akarc;abfalfcbcbcjdal9RalcFe0Ez:xjjjb8Aarc;abfarc;adfalz:wjjjb8Aar9cb83iUar9cb83i8War9cb83iyar9cb83iaar9cb83iKar9cb83izar9cb83iwar9cb83ibcj;abal9Uc;WFbGcjdalca0Ehqdnaicd6mbavcd9imbaDTmbadcefhkaqci2gxal2hmarc;alfclfhParc;qlfceVhsarc;qofclVhzcbhHincdhOcbhAdnavci6mbar9cb83i;Ooar9cb83i;Goar9cb83i;yoar9cb83i;qoadaHfgoybbhCcbhXincbhwcbhQdninaoalfhLaoybbgKaC7aQVhQawcP0meaLhoaKhCawcefgwaXfai6mbkkcbhCarc;qofhwincwhYcwh8AdnaQaC93gocFeGgEcs0mbclh8AaEci0mbcdcbaEEh8Akdnaocw4cFeGgEcs0mbclhYaEci0mbcdcbaEEhYkaYa8AfhEawydbh3cwhYcwh8Adnaocz4cFeGg5cs0mbclh8Aa5ci0mbcdcba5Eh8AkaEa3fhEdnaocFFFFb0mbclhYaocFFF8F0mbcbcdaocjjjw6EhYkawaEa8AfaYfBdbawclfhwaCcefgCcw9hmbkaLhoaKhCaXczfgXai6mbkcbhocehwazhQinawaoaQydbarc;qofaocdtfydb6EhoaQclfhQawcefgwcw9hmbkaoclthAcihOkcbhEarc;qlfcbcjdz:xjjjb8AarcbBd;ilar9cb83i;aladh8Eaqh8Fakh3inarc;qlfadaEaEcb9h9Ral2falz:wjjjb8Aaia8Faia8F6EhadnaqaiaE9RaEaqfai6EgKcsfc9WGgoaK9nmbarc;qofaKfcbaoaK9Rz:xjjjb8AkadaEal2fhhcbhginagaAVcl4hXarc;alfagcdtfh8JaHh8Kcbh8Lina8LaHfhwdndndndndndndnagPlbedibkaKTmvahawfhoarc;qlfawfRbbhQarc;qofhwaahCinawaoRbbgYaQ9RgQcetaQcKtc8F91786bbawcefhwaoalfhoaYhQaEaCcufgC9hmbxvkkaKTmla8Kc9:Ghoa8LcitcwGh8Aarc;qlfawceVfRbbcwtarc;qlfawc9:GfRbbVhQarc;qofhwaahCinawa3aofRbbcwta8EaofRbbVgYaQ9RgQcetaQcztc8F917cFFiGa8A486bbaoalfhoawcefhwaYhQaEaCcufgC9hmbxlkkasa8Kc98GgQfhoa3aQfhYarc;qlfawc98GgQfRbbhCcwhwinaoRbbawtaCVhCaocefhoawcwfgwca9hmbxdkkaKTmdxekaKTmea8Lcith5ahaQfh8AcbhLina8ARbbhQcwhoaYhwinawRbbaotaQVhQawcefhwaocwfgoca9hmbkarc;qofaLfaQaC7aX93a5486bbaYalfhYa8Aalfh8AaQhCaLcefgLaK9hmbkka8Jydbh8AcbhLarc;qofhoincdhQcbhwinaQaoawfRbbcb9hfhQawcefgwcz9hmbkclhCcbhwinaCaoawfRbbcd0fhCawcefgwcz9hmbkcwhYcbhwinaYaoawfRbbcP0fhYawcefgwcz9hmbkaQaCaQaC6EgwaYawaY6Egwczawcz6Ea8Afh8AaoczfhoaLczfgLaK6mbka8Ja8ABdbka8Kcefh8Ka8Lcefg8Lcl9hmbkagcefggaO9hmbka8Eamfh8Ea8Faxfh8Fa3amfh3aEaxfgEai6mbkcbhocehwaPhQinawaoaQydbarc;alfaocdtfydb6EhoaQclfhQaOawcefgw9hmbkaraHcd4faAcdVaoaocdSE86bbaHclfgHal6mbkkabaefhgabcefhoalcd4g8McbaDEhkadcefh8Narc;abfceVhecbhmdndninaiam9nmearc;qofcbcjdz:xjjjb8Aagao9Rak6mdadamal2gwfhxcbhHa8Nawfhzaocbakz:xjjjbg8Fakfh3aqaiam9Ramaqfai6Egscsfgocl4cifcd4hOaoc9WGg8JThPindndndndndndndndndndnaDTmbaraHcd4fRbbgQciGPlbedlbkasTmdaxaHfhoarc;abfaHfRbbhQarc;qofhwashCinawaoRbbgYaQ9RgQcetaQcKtc8F91786bbawcefhwaoalfhoaYhQaCcufgCmbxikkasTmiaHcitcwGh8Aarc;abfaHceVfRbbcwtarc;abfaHc9:GgofRbbVhQaxaofhoarc;qofhwashCinawao8VbbgYaQ9RgQcetaQcztc8F917cFFiGa8A486bbawcefhwaoalfhoaYhQaCcufgCmbxikkaeaHc98Gg8Afhoaza8AfhYarc;abfa8AfRbbhCcwhwinaoRbbawtaCVhCaocefhoawcwfgwca9hmbkasTmdaQcl4hKaHcitcKGhEaxa8Afh8AcbhLina8ARbbhQcwhoaYhwinawRbbaotaQVhQawcefhwaocwfgoca9hmbkarc;qofaLfaQaC7aK93aE486bbaYalfhYa8Aalfh8AaQhCaLcefgLas9hmbkkaDmbcbhoxlka8JTmbcbhodninarc;qofaofgwcwf8Pibaw8Pib:e9qTmeaoczfgoa8J9pmdxbkkdnavmbcehoxikcbh8AaOhLaOhKinarc;qofa8Afgocwf8Pibhyao8Pibh8PcdhQcbhwinaQaoawfRbbcb9hfhQawcefgwcz9hmbkclhCcbhwinaCaoawfRbbcd0fhCawcefgwcz9hmbkcwhYcbhwinaYaoawfRbbcP0fhYawcefgwcz9hmbkaQaCaQaC6EgoaYaoaY6Egoczaocz6EaKfhKaocucbaya8P:e9cb9sEgwaoaw6EaLfhLa8Aczfg8Aa8J9pmdxbkka8FaHcd4fgoaoRbbcdaHcetcoGtV86bbxikdnaLas6mbaKas6mba8FaHcd4fgoaoRbbciaHcetcoGtV86bbaga39Ras6mra3arc;qofasz:wjjjbasfh3xikaLaK9phoka8FaHcd4fgwawRbbaoaHcetcoGtV86bbkaga39RaO6mla3cbaOz:xjjjbgaaOfhKdndna8JmbaPhoxekdnagaK9RcK9pmbaPhoxekaocdtc:q:G:cjbfcj:G:cjbaDEg3ydxghcetc;:FFFeGhAcuhEcuahtcu7cFeGh8Ecbh8Karc;qofhQinarc;qofa8KfhXczh8AdndndnahPDbeeeeeeedekcucbaXcwf8PibaX8Pib:e9cb9sEh8AxekcbhoaAh8Aina8Aa8EaQaofRbb9nfh8Aaocefgocz9hmbkkcih5cbhYinczhwdndndna3aYcdtfydbgLPDbeeeeeeedekcucbaXcwf8PibaX8Pib:e9cb9sEhwxekaLcetc;:FFFeGhwcuaLtcu7cFeGhCcbhoinawaCaQaofRbb9nfhwaocefgocz9hmbkkdndnawa8A6mbaLaE9hmeawa8A9hmea3a5cdtfydbcwSmekaYh5awh8AkaYcefgYci9hmbkaaa8Kco4fgoaoRbba5a8Kci4coGtV86bbdndndna3a5cdtfydbgEPDdbbbbbbbebkdncwaE9Tg5TmbcuaEtcu7hwdndnaEceSmbcbh8LaQhXinaXhoa5hYcbhCinaoRbbg8AawcFeGgLa8AaL6EaCaEtVhCaocefhoaYcufgYmbkaKaC86bbaXa5fhXaKcefhKa8La5fg8Lcz6mbxdkkcbh8LaQhXinaXhoa5hYcbhCinaoRbbg8AawcFeGgLa8AaL6EaCcetVhCaocefhoaYcufgYmbkaKaC:T9cFe:d9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:9ca188bbaXa5fhXaKcefhKa8La5fg8Lcz6mbkkcbhoinaKaQaofRbbgC86bbaKaCawcFeG9pfhKaocefgocz9hmbxikkdnaEceSmbinaKcb86bbaKcefhKxbkkinaKcb86bbaKcefhKxbkkaKaX8Pbw83bwaKaX8Pbb83bbaKczfhKka8Kczfg8Ka8J9pgomeaQczfhQagaK9RcK9pmbkkaoTmlaKh3aKTmlkaHcefgHal9hmbkarc;abfaxascufal2falz:wjjjb8Aasamfhma3hoa3mbkcbhwxdkdnagao9RakalfgwcKcaaDEgQawaQ0EgC9pmbcbhwxdkdnawaQ9pmbaocbaCaw9Rgwz:xjjjbawfhokaoarc;adfalz:wjjjbalfhodnaDTmbaoara8Mz:wjjjba8Mfhokaoab9Rhwxekcbhwkarc;qwf8Kjjjjbawk5babaeadaialcdcbyd;i:I:cjbz:bjjjbk9reduaecd4gdaefgicaaica0Ecj;abae9Uc;WFbGcjdaeca0Egicl4cifcd4aifae2adfabaifcufai9U2fcefkmbcbabBd;i:I:cjbk;HPeLu8Jjjjjbc;ae9Rgl8Kjjjjbcbhvdnaeaici9UgocHf6mbabcbyd;m:I:cjbgrc;GeV86bbalc;abfcFecjez:xjjjb8Aal9cu83iUal9cu83i8Wal9cu83iyal9cu83iaal9cu83iKal9cu83izal9cu83iwal9cu83ibabaefc9WfhwabcefgDaofhednaiTmbcmcsarcb9kgqEhkcbhxcbhmcbhPcbhscbhzindnaeaw9nmbcbhvxikazcufhvadaPcdtfgHydbhOaHcwfydbhAaHclfydbhCcbhXdndndninalc;abfavcsGcitfgoydlhQdndndnaoydbgoaO9hmbaQaCSmekdnaoaC9hmbaQaA9hmbaXcefhXxekaoaA9hmeaQaO9hmeaXcdfhXkaXc870mdascufhvaHaXcdtgAcxGgoyd:4:G:cjbcdtfydbhQaHaoyd:0:G:cjbcdtfydbhCaHaoyd:W:G:cjbcdtfydbhOcbhodnindnalavcsGcdtfydbaQ9hmbaohXxdkcuhXavcufhvaocefgocz9hmbkkaxaQaxSgvaXce9iaXak9oVgoGfhxdndndncbcsavEaXaoEgvcs9hmbarce9imbaQaQamaQcefamSgvEgmcefSmecmcsavEhvkaDavaAc;WeGV86bbavcs9hmeaQam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaQhmxvkcPhvaDaAcPV86bbaQhmkavTmiavak9omicdhocehXazhAxlkavcufhvaXclfgXc;ab9hmbkkdnaHcecdcbaAaxSEaCaxSEcdtgvyd:W:G:cjbcdtfydbgOTaHavyd:0:G:cjbcdtfydbgCceSGaHavyd:4:G:cjbcdtfydbgQcdSGaxcb9hGaqGgLce9hmbal9cu83iUal9cu83i8Wal9cu83iyal9cu83iaal9cu83iKal9cu83izal9cu83iwal9cu83ibcbhxkcbhXascufgvhodnindnalaocsGcdtfydbaC9hmbaXhAxdkcuhAaocufhoaXcefgXcz9hmbkkcbhodnindnalavcsGcdtfydbaQ9hmbaohXxdkcuhXavcufhvaocefgocz9hmbkkaxaOaxSgKfhHdndnaAcm0mbaAcefhAxekcbcsaCaHSgvEhAaHavfhHkdndnaXcm0mbaXcefhXxekcbcsaQaHSgvEhXaHavfhHkc9:cuaKEhYcbhvaXaAcltVg8AcFeGhodndndninavc;q:G:cjbfRbbaoSmeavcefgvcz9hmbxdkkaLaOax9havcm0VVmbaDavc;WeV86bbxekaDaY86bbaea8A86bbaecefhekdnaKmbaOam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaOhmkdnaAcs9hmbaCam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaChmkdnaXcs9hmbaQam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaQhmkalascdtfaOBdbascefcsGhvdndnaAPzbeeeeeeeeeeeeeebekalavcdtfaCBdbascdfcsGhvkdndnaXPzbeeeeeeeeeeeeeebekalavcdtfaQBdbavcefcsGhvkcihoalc;abfazcitfgXaOBdlaXaCBdbazcefcsGhAcdhXavhsaHhxxekcdhoalascdtfaQBdbcehXascefcsGhsazhAkalc;abfaAcitfgvaCBdlavaQBdbalc;abfazaXfcsGcitfgvaQBdlavaOBdbaDcefhDazaofcsGhzaPcifgPai6mbkkdnaeaw9nmbcbhvxekcbhvinaeavfavc;q:G:cjbfRbb86bbavcefgvcz9hmbkaeab9Ravfhvkalc;aef8KjjjjbavkZeeucbhddninadcefgdc8F0meaeceadt0mbkkadcrfcFeGcr9Uci2cdfabci9U2cHfkmbcbabBd;m:I:cjbk:zderu8Jjjjjbcz9Rhlcbhvdnaeaicvf6mbabcbRb;m:I:cjbc;qeV86bbal9cb83iwabcefhvabaefc98fhodnaiTmbcbhecbhrcbhwindnavao6mbcbskadawcdtfydbgDalcwfaraDae9Rgeaec8F91ge7ae9Rc507grcdtfgqydb9Rgec8E91c9:Gaecdt7arVheinavcbcjeaecje6EaecFbGV86bbavcefhvaecr4gembkaqaDBdbaDheawcefgwai9hmbkkdnavao9nmbcbskavcbBbbavab9RclfhvkavkBeeucbhddninadcefgdc8F0meaeceadt0mbkkabadcwfcFeGcr9U2cvfk:dvli99dui99ludnaeTmbcuadcetcuftcu7:Zhvdndncuaicuftcu7:ZgoJbbbZMgr:lJbbb9p9DTmbar:Ohwxekcjjjj94hwkcbhicbhDinalclfIdbgrJbbbbJbbjZalIdbgq:lar:lMalcwfIdbgk:lMgr:varJbbbb9BEgrNhxaqarNhralcxfIdbhqdndnakJbbbb9GTmbaxhkxekJbbjZar:l:tgkak:maxJbbbb9GEhkJbbjZax:l:tgxax:marJbbbb9GEhrkdndnaqJbbj:;aqJbbj:;9GEgxJbbjZaxJbbjZ9FEavNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohmxekcjjjj94hmkdndnakJbbj:;akJbbj:;9GEgqJbbjZaqJbbjZ9FEaoNJbbbZJbbb:;akJbbbb9GEMgq:lJbbb9p9DTmbaq:OhPxekcjjjj94hPkdndnarJbbj:;arJbbj:;9GEgqJbbjZaqJbbjZ9FEaoNJbbbZJbbb:;arJbbbb9GEMgr:lJbbb9p9DTmbar:Ohsxekcjjjj94hskdndnadcl9hmbabaDfgzas86bbazcifam86bbazcdfaw86bbazcefaP86bbxekabaifgzas87ebazcofam87ebazclfaw87ebazcdfaP87ebkaicwfhiaDclfhDalczfhlaecufgembkkk;hlld99eud99eudnaeTmbdndncuaicuftcu7:ZgvJbbbZMgo:lJbbb9p9DTmbao:Ohixekcjjjj94hikaic;8FiGhrinabcofcicdalclfIdb:lalIdb:l9EgialcwfIdb:lalaicdtfIdb:l9EEgialcxfIdb:lalaicdtfIdb:l9EEgiarV87ebdndnJbbj:;JbbjZalaicdtfIdbJbbbb9DEgoalaicd7cdtfIdbJ;Zl:1ZNNgwJbbj:;awJbbj:;9GEgDJbbjZaDJbbjZ9FEavNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohqxekcjjjj94hqkabcdfaq87ebdndnalaicefciGcdtfIdbJ;Zl:1ZNaoNgwJbbj:;awJbbj:;9GEgDJbbjZaDJbbjZ9FEavNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohqxekcjjjj94hqkabaq87ebdndnaoalaicufciGcdtfIdbJ;Zl:1ZNNgoJbbj:;aoJbbj:;9GEgwJbbjZawJbbjZ9FEavNJbbbZJbbb:;aoJbbbb9GEMgo:lJbbb9p9DTmbao:Ohixekcjjjj94hikabclfai87ebabcwfhbalczfhlaecufgembkkk;uvdDue998Jjjjjbcjd9Rgo8Kjjjjbdndndnadcd4grTmbc:CucbavEhwaohdarhDinadawBdbadclfhdaDcufgDmbkavcd9hmbaeTmbarcdthqcbhkalhxinaohdaxhDarhwinadadydbgmaDydbcL4cFeGc:cufgPamaP9kEBdbaDclfhDadclfhdawcufgwmbkaxaqfhxakcefgkae9hmbxdkkaeTmekarcdthxavce9hhqcbhkindndndnaqmbarTmdc:CuhwalhdarhDinawadydbcL4cFeGc:cufgmawam9kEhwadclfhdaDcufgDmbxdkkdndndndnavPleddbdkarTmlaohdalhDarhwinadcbaDydbcL4cFeGgmc:cufgPaPam0EBdbadclfhdaDclfhDawcufgwmbxikkarTmicbhdarhDindnaladfIdbgsJbbbb9Bmbaoadfas:8cL4cFeGgwc8Aawc8A0Ec:cufBdbkadclfhdaDcufgDmbxdkkarTmdkc:CuhwkcbhdarhminawhDdnavceSmbaoadfydbhDkdndnaladfIdbgscjjj;8iaDai9RcefgPcLt9R::NJbbbZJbbb:;asJbbbb9GEMgs:lJbbb9p9DTmbas:OhDxekcjjjj94hDkabadfaDcFFFiaDcFFFi9iEcFFFrGaPcKtVBdbadclfhdamcufgmmbkkabaxfhbalaxfhlakcefgkae9hmbkkaocjdf8Kjjjjbk:Olveue99iue99iudnaeTmbceaicufthvcuaitcu7:Zhocbhradcl9hhwcbhDindndnalcwfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohixekcjjjj94hikdndnalIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkadai9Rcd9TgkaifhidndnalclfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkadai9Rcd9ThddndnalcxfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohxxekcjjjj94hxkadaifhiaxce91avVhxdndnawmbabaDfgmai86bbamcifax86bbamcdfad86bbamcefak86bbxekabarfgmai87ebamcofax87ebamclfad87ebamcdfak87ebkarcwfhraDclfhDalczfhlaecufgembkkk;mqdQui998Jjjjjbc:qd9Rgv8Kjjjjbavc:Sefcbc;Kbz:xjjjb8AdnadTmbaiTmbdndnabaeSmbaehoxekavcuadcdtgradcFFFFi0Ecbyd;q:I:cjbHjjjjbbgoBd:SeavceBd:mdaoaearz:wjjjb8AkavcbBd:Oeav9cb83i:Geavc:Gefaoadaiavc:Sefz:pjjjbavyd:Gehwadci9UgDcbyd;q:I:cjbHjjjjbbheavc:Sefavyd:mdgqcdtfaeBdbavaqcefgrBd:mdaecbaDz:xjjjbhkavc:SefarcdtfcuaicdtaicFFFFi0Ecbyd;q:I:cjbHjjjjbbgxBdbavaqcdfgmBd:mdalc;ebfhPawheaxhrinaralIdbaPaeydbgscwascw6EcdtfIdbMUdbaeclfhearclfhraicufgimbkavc:SefamcdtfcuaDcdtadcFFFF970Ecbyd;q:I:cjbHjjjjbbgmBdbdnadci6mbaoheamhraDhiinaraxaeydbcdtfIdbaxaeclfydbcdtfIdbMaxaecwfydbcdtfIdbMUdbaecxfhearclfhraicufgimbkkaqcifhzalc;ebfhHavc;qbfhOavheavyd:KehAavyd:OehCcbhscbhrcbhXcehQinaehLaoarcx2fgKydbhPaKclfydbhdabaXcx2fgecwfaKcwfydbgYBdbaeclfadBdbaeaPBdbakarfce86bbaOaYBdwaOadBdlaOaPBdbamarcdtfcbBdbcih8AdnasTmbaLhiinaOa8AcdtfaiydbgeBdba8AaeaY9haeaP9haead9hGGfh8AaiclfhiascufgsmbkkaXcefhXcbhsinaCaAaKascdtfydbcdtgifydbcdtfgYheawaifgdydbgPhidnaPTmbdninaeydbarSmeaeclfheaicufgiTmdxbkkaeaYaPcdtfc98fydbBdbadadydbcufBdbkascefgsci9hmbkdndndna8ATmbcuhrJbbbbhEcbhdavyd:KehYavyd:OehKindnawaOadcdtfydbcdtgsfydbgeTmbaxasfgiIdbh3aialcuadadcs0EcdtfclfIdbaHaecwaecw6EcdtfIdbMg5Udba5a3:th5aecdthiaKaYasfydbcdtfheinamaeydbgscdtfgPa5aPIdbMg3Udba3aEaEa39DgPEhEasaraPEhraeclfheaic98fgimbkkadcefgda8A9hmbkarcu9hmekaQaD9pmeindnakaQfRbbmbaQhrxdkaDaQcefgQ9hmbxdkka8Acza8Acz6EhsaOheaLhOarcu9hmekkazTmbaqcdtavc:Seffcwfheinaeydbcbyd;u:I:cjbH:bjjjbbaec98fheazcufgzmbkkavc:qdf8Kjjjjbk:0leoucuaicdtgvaicFFFFi0Egocbyd;q:I:cjbHjjjjbbhralalyd9GgwcdtfarBdbalawcefBd9GabarBdbaocbyd;q:I:cjbHjjjjbbhralalyd9GgocdtfarBdbalaocefBd9GabarBdlcuadcdtadcFFFFi0Ecbyd;q:I:cjbHjjjjbbhralalyd9GgocdtfarBdbalaocefBd9GabarBdwabydbcbavz:xjjjb8AabydbhraehladhvinaralydbcdtfgoaoydbcefBdbalclfhlavcufgvmbkcbhvabydlglhoarhwaihDinaoavBdbaoclfhoawydbavfhvawclfhwaDcufgDmbkadci9Uhqdnadcd9nmbabydwhocbhvinaecwfydbhwaeclfydbhDalaeydbcdtfgbabydbgbcefBdbaoabcdtfavBdbalaDcdtfgDaDydbgDcefBdbaoaDcdtfavBdbalawcdtfgwawydbgwcefBdbaoawcdtfavBdbaecxfheaqavcefgv9hmbkkinalalydbarydb9RBdbarclfhralclfhlaicufgimbkkQbabaeadaic;G:G:cjbz:ojjjbkQbabaeadaic;i:H:cjbz:ojjjbk9DeeuabcFeaicdtz:xjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk:3vioud9:du8Jjjjjbc;Wa9Rgl8Kjjjjbcbhvalcxfcbc;Kbz:xjjjb8AalcuadcitgoadcFFFFe0Ecbyd;q:I:cjbHjjjjbbgrBdxalceBd2araeadaicezNjjjbalcuaoadcjjjjoGEcbyd;q:I:cjbHjjjjbbgwBdzadcdthednadTmbabhiinaiavBdbaiclfhiadavcefgv9hmbkkawaefhDalabBdwalawBdl9cbhqindnadTmbaq9cq9:hkarhvaDhiadheinaiav8Pibak1:NcFrG87ebavcwfhvaicdfhiaecufgembkkalclfaq:NceGcdtfydbhxalclfaq9ce98gq:NceGcdtfydbhmalc;Wbfcbcjaz:xjjjb8AaDhvadhidnadTmbinalc;Wbfav8VebcdtfgeaeydbcefBdbavcdfhvaicufgimbkkcbhvcbhiinalc;WbfavfgeydbhoaeaiBdbaoaifhiavclfgvcja9hmbkadhvdndnadTmbinalc;WbfaDamydbgicetf8VebcdtfgeaeydbgecefBdbaxaecdtfaiBdbamclfhmavcufgvmbkaq9cv9smdcbhvinabawydbcdtfavBdbawclfhwadavcefgv9hmbxdkkaq9cv9smekkcwhvcbhiinalcxfavfc98fydbcbyd;u:I:cjbH:bjjjbbaiceGheclhvcehiaeTmbkalc;Waf8Kjjjjbk:Awliuo99iud9:cbhv8Jjjjjbca9Rgocbyd:4:I:cjbBdKaocb8Pd:W:I:cjb83izaocbyd;e:I:cjbBdwaocb8Pd:8:I:cjb83ibaicd4hrdndnadmbJFFuFhwJFFuuhDJFFuuhqJFFuFhkJFFuuhxJFFuFhmxekarcdthPaehsincbhiinaoczfaifgzasaifIdbgwazIdbgDaDaw9EEUdbaoaifgzawazIdbgDaDaw9DEUdbaiclfgicx9hmbkasaPfhsavcefgvad9hmbkaoIdKhDaoIdwhwaoIdChqaoIdlhkaoIdzhxaoIdbhmkdnadTmbJbbbbJbFu9hJbbbbamax:tgmamJbbbb9DEgmakaq:tgkakam9DEgkawaD:tgwawak9DEgw:vawJbbbb9BEhwdnalmbarcdthoindndnaeclfIdbaq:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:S9cC:ghHdndnaeIdbax:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikaHai:S:ehHdndnaecwfIdbaD:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabaHai:T9cy:g:e83ibaeaofheabcwfhbadcufgdmbxdkkarcdthoindndnaeIdbax:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cv9:9c;j:KM;j:KM;j:Kd:dhOdndnaeclfIdbaq:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cq9:9cM;j:KM;j:KM;jl:daO:ehOdndnaecwfIdbaD:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabaOai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cC9:9c:KM;j:KM;j:KMD:d:e83ibaeaofheabcwfhbadcufgdmbkkk9teiucbcbyd;y:I:cjbgeabcifc98GfgbBd;y:I:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;y:I:cjbgeabcrfc94GfgbBd;y:I:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;y:I:cjbge9Rcifc98GaefgbBd;y:I:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akkk;Sddbcj:Gdk;idbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbbbbbbbbbbbbbbbbebbbdbbbbbbbebbbbbbbbbbbbbbbb4:h9w9N94:P:gW:j9O:ye9Pbbbbbb:l29hZ;69:9kZ;N;76Z;rg97Z;z;o9xZ8J;B85Z;:;u9yZ;b;k9HZ:2;Z9DZ9e:l9mZ59A8KZ:r;T3Z:A:zYZ79OHZ;j4::8::Y:D9V8:bbbb9s:49:Z8R:hBZ9M9M;M8:L;z;o8:;8:PG89q;x:J878R:hQ8::M:B;e87bbbbbbjZbbjZbbjZ:E;V;N8::Y:DsZ9i;H;68:xd;R8:;h0838:;W:NoZbbbb:WV9O8:uf888:9i;H;68:9c9G;L89;n;m9m89;D8Ko8:bbbbf:8tZ9m836ZS:2AZL;zPZZ818EZ9e:lxZ;U98F8:819E;68:FFuuFFuuFFuuFFuFFFuFFFuFbc;i:IdkCebbbebbbebbbdbbb9G:rbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,a=WebAssembly.instantiate(i(s),{}).then(function(f){t=f.instance,t.exports.__wasm_call_ctors(),t.exports.meshopt_encodeVertexVersion(1),t.exports.meshopt_encodeIndexVersion(1)});function i(f){for(var u=new Uint8Array(f.length),b=0;b<f.length;++b){var m=f.charCodeAt(b);u[b]=m>96?m-97:m>64?m-39:m+4}for(var g=0,b=0;b<f.length;++b)u[g++]=u[b]<60?e[u[b]]:(u[b]-60)*64+u[++b];return u.buffer.slice(0,g)}function n(f){if(!f)throw new Error("Assertion failed")}function r(f){return new Uint8Array(f.buffer,f.byteOffset,f.byteLength)}function o(f,u,b,m){var g=t.exports.sbrk,x=g(u.length*4),S=g(b*4),y=new Uint8Array(t.exports.memory.buffer),w=r(u);y.set(w,x),m&&m(x,x,u.length,b);var M=f(S,x,u.length,b);y=new Uint8Array(t.exports.memory.buffer);var v=new Uint32Array(b);new Uint8Array(v.buffer).set(y.subarray(S,S+b*4)),w.set(y.subarray(x,x+u.length*4)),g(x-g(0));for(var _=0;_<u.length;++_)u[_]=v[u[_]];return[v,M]}function c(f,u,b,m){var g=t.exports.sbrk,x=g(b*4),S=g(b*m),y=new Uint8Array(t.exports.memory.buffer);y.set(r(u),S),f(x,S,b,m),y=new Uint8Array(t.exports.memory.buffer);var w=new Uint32Array(b);return new Uint8Array(w.buffer).set(y.subarray(x,x+b*4)),g(x-g(0)),w}function h(f,u,b,m,g,x,S){var y=t.exports.sbrk,w=y(u),M=y(m*g),v=new Uint8Array(t.exports.memory.buffer);v.set(r(b),M);var _=f(w,u,M,m,g,x,S),R=new Uint8Array(_);return R.set(v.subarray(w,w+_)),y(w-y(0)),R}function l(f){for(var u=0,b=0;b<f.length;++b){var m=f[b];u=u<m?m:u}return u}function d(f,u){if(n(u==2||u==4),u==4)return new Uint32Array(f.buffer,f.byteOffset,f.byteLength/4);var b=new Uint16Array(f.buffer,f.byteOffset,f.byteLength/2);return new Uint32Array(b)}function p(f,u,b,m,g,x,S){var y=t.exports.sbrk,w=y(b*m),M=y(b*x),v=new Uint8Array(t.exports.memory.buffer);v.set(r(u),M),f(w,b,m,g,M,S);var _=new Uint8Array(b*m);return _.set(v.subarray(w,w+b*m)),y(w-y(0)),_}return{ready:a,supported:!0,reorderMesh:function(f,u,b){n(f instanceof Uint32Array||f instanceof Int32Array),n(!u||f.length%3==0);var m=u?b?t.exports.meshopt_optimizeVertexCacheStrip:t.exports.meshopt_optimizeVertexCache:void 0;return o(t.exports.meshopt_optimizeVertexFetchRemap,f,l(f)+1,m)},reorderPoints:function(f,u){return n(f instanceof Float32Array),n(f.length%u==0),n(u>=3),c(t.exports.meshopt_spatialSortRemap,f,f.length/u,u*4)},encodeVertexBuffer:function(f,u,b){n(b>0&&b<=256),n(b%4==0);var m=t.exports.meshopt_encodeVertexBufferBound(u,b);return h(t.exports.meshopt_encodeVertexBuffer,m,f,u,b)},encodeVertexBufferLevel:function(f,u,b,m,g){n(b>0&&b<=256),n(b%4==0),n(m>=0&&m<=3),n(g===void 0||g==0||g==1);var x=t.exports.meshopt_encodeVertexBufferBound(u,b);return h(t.exports.meshopt_encodeVertexBufferLevel,x,f,u,b,m,g===void 0?-1:g)},encodeIndexBuffer:function(f,u,b){n(b==2||b==4),n(u%3==0);var m=d(f,b),g=t.exports.meshopt_encodeIndexBufferBound(u,l(m)+1);return h(t.exports.meshopt_encodeIndexBuffer,g,m,u,4)},encodeIndexSequence:function(f,u,b){n(b==2||b==4);var m=d(f,b),g=t.exports.meshopt_encodeIndexSequenceBound(u,l(m)+1);return h(t.exports.meshopt_encodeIndexSequence,g,m,u,4)},encodeGltfBuffer:function(f,u,b,m,g){var x={ATTRIBUTES:this.encodeVertexBufferLevel,TRIANGLES:this.encodeIndexBuffer,INDICES:this.encodeIndexSequence};return n(x[m]),x[m](f,u,b,2,g===void 0?0:g)},encodeFilterOct:function(f,u,b,m){return n(b==4||b==8),n(m>=2&&m<=16),p(t.exports.meshopt_encodeFilterOct,f,u,b,m,16)},encodeFilterQuat:function(f,u,b,m){return n(b==8),n(m>=4&&m<=16),p(t.exports.meshopt_encodeFilterQuat,f,u,b,m,16)},encodeFilterExp:function(f,u,b,m,g){n(b>0&&b%4==0),n(m>=1&&m<=24);var x={Separate:0,SharedVector:1,SharedComponent:2,Clamped:3};return n(!g||g in x),p(t.exports.meshopt_encodeFilterExp,f,u,b,m,b,g?x[g]:1)},encodeFilterColor:function(f,u,b,m){return n(b==4||b==8),n(m>=2&&m<=16),p(t.exports.meshopt_encodeFilterColor,f,u,b,m,16)}}})();var jo=(function(){var s="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),a=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?o(e):o(s),n,r=WebAssembly.instantiate(i,{}).then(function(g){n=g.instance,n.exports.__wasm_call_ctors()});function o(g){for(var x=new Uint8Array(g.length),S=0;S<g.length;++S){var y=g.charCodeAt(S);x[S]=y>96?y-97:y>64?y-39:y+4}for(var w=0,S=0;S<g.length;++S)x[w++]=x[S]<60?a[x[S]]:(x[S]-60)*64+x[++S];return x.buffer.slice(0,w)}function c(g,x,S,y,w,M,v){var _=g.exports.sbrk,R=y+3&-4,E=_(R*w),k=_(M.length),N=new Uint8Array(g.exports.memory.buffer);N.set(M,k);var I=x(E,y,w,k,M.length);if(I==0&&v&&v(E,R,w),S.set(N.subarray(E,E+y*w)),_(E-_(0)),I!=0)throw new Error("Malformed buffer data: "+I)}var h={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},l={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],p=0;function f(g){var x={object:new Worker(g),pending:0,requests:{}};return x.object.onmessage=function(S){var y=S.data;x.pending-=y.count,x.requests[y.id][y.action](y.value),delete x.requests[y.id]},x}function u(g){for(var x="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(i)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+c.toString()+m.toString(),S=new Blob([x],{type:"text/javascript"}),y=URL.createObjectURL(S),w=d.length;w<g;++w)d[w]=f(y);for(var w=g;w<d.length;++w)d[w].object.postMessage({});d.length=g,URL.revokeObjectURL(y)}function b(g,x,S,y,w){for(var M=d[0],v=1;v<d.length;++v)d[v].pending<M.pending&&(M=d[v]);return new Promise(function(_,R){var E=new Uint8Array(S),k=++p;M.pending+=g,M.requests[k]={resolve:_,reject:R},M.object.postMessage({id:k,count:g,size:x,source:E,mode:y,filter:w},[E.buffer])})}function m(g){var x=g.data;self.ready.then(function(S){if(!x.id)return self.close();try{var y=new Uint8Array(x.count*x.size);c(S,S.exports[x.mode],y,x.count,x.size,x.source,S.exports[x.filter]),self.postMessage({id:x.id,count:x.count,action:"resolve",value:y},[y.buffer])}catch(w){self.postMessage({id:x.id,count:x.count,action:"reject",value:w})}})}return{ready:r,supported:!0,useWorkers:function(g){u(g)},decodeVertexBuffer:function(g,x,S,y,w){c(n,n.exports.meshopt_decodeVertexBuffer,g,x,S,y,n.exports[h[w]])},decodeIndexBuffer:function(g,x,S,y){c(n,n.exports.meshopt_decodeIndexBuffer,g,x,S,y)},decodeIndexSequence:function(g,x,S,y){c(n,n.exports.meshopt_decodeIndexSequence,g,x,S,y)},decodeGltfBuffer:function(g,x,S,y,w,M){c(n,n.exports[l[w]],g,x,S,y,n.exports[h[M]])},decodeGltfBufferAsync:function(g,x,S,y,w){return d.length>0?b(g,x,S,l[y],h[w]):r.then(function(){var M=new Uint8Array(g*x);return c(n,n.exports[l[y]],M,g,x,S,n.exports[h[w]]),M})}}})();var nM=(function(){var s="b9H79Tebbbe;veC9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999GDuuuuuuuuueu9Gkuuuuuuuu99uub9Gluuuueu9Gluuuub9Giuuueui3EdilvorlwDiqkrxmPszdHObAAbeAlve9Weiiviebeoweuecj:Gdkr:Sdmo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbmQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bPX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbsP9TW79O9V9Wt9FVW9TW79Obza9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9WbA59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9WbCl79IV9RbXDwebcekdKYq:p:1dElbzOk:Q:tekYue99iuQ99eui99Due99xue9:w998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkdnamcdGTmbalcrfci4cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd;y:L:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:xjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd;C:L:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhKasc:Cefasyd;8egecdtfaKBdbasaKBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd;y:L:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egOcdtfaHBdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhXasc:Cefasyd;8egOcdtfaXBdbasaOcefBd;8eaHaXaialavazasc:Cefz:djjjbalcbyd;y:L:cjbHjjjjbbh5asc:Cefasyd;8egOcdtfa5BdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhOasc:Cefasyd;8egAcdtfaOBdbasaAcefBd;8ea3cbyd;y:L:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaOcFeaez:xjjjbh8EaAcFeaez:xjjjbh8FdnalTmbindnaKa8AgAcefg8AcdtfydbgCaKaAcdtgefydbgOSmbaCaO9RhYaEaOcitfhaa8Faefhha8EaefhLcbhCindndnaaaCcitfydbgQaA9hmbaLaABdbahaABdbxekdnaKaQcdtggfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheinaeydbaASmdaecwfheaOcufgOmbkka8FagfgeaAaQaeydbcuSEBdbaLaQaAaLydbcuSEBdbkaCcefgCaY9hmbkka8Aal9hmbkaHhOaXhAa8EhQa8FhCcbheindndnaeaOydbgL9hmbdnaeaAydbgL9hmbaQydbhLdnaCydbgYcu9hmbaLcu9hmba5aefcb86bbxikdnaYcuSmbaLcuSmbaeaYSmbaHaYcdtfydbaHaLcdtfydb9hmba5aefcd86bbxika5aefhadnaeaYSmbaeaLSmbaace86bbxikaacv86bbxdkdnaeaXaLcdtgYfydb9hmbdnaCydbgacuSmbaeaaSmbaQydbggcuSmbaeagSmba8FaYfydbghcuSmbahaLSmba8EaYfydbgYcuSmbaYaLSmbaHaacdtfydbgLaHaYcdtfydb9hmbaLaHagcdtfydbgYSmbaYaHahcdtfydb9hmba5aefcd86bbxika5aefcv86bbxdka5aefcv86bbxeka5aefa5aLfRbb86bbkaOclfhOaAclfhAaQclfhQaCclfhCalaecefge9hmbkdnamcaGTmbcbh8Jindndna5a8Jfg8KRbbg8Lc9:fPlbeebekdndndnaHa8Jcdtfydbgea8J9hmbcbhYcbh8MaqTmednazTmbcbh8Ma8JheinaqazaecdtgefydbfRbbce4a8MVceGh8MaXaefydbgea8J9hmbxikkcbh8Ma8JheinaqaefRbbce4a8MVceGh8MaXaecdtfydbgea8J9hmbxdkka5aefRbbhexeka8JheindnaKaecdtg8AfgeclfydbgOaeydbgeSmbaOae9RhgaEaecitfhhaHa8AfhacbhLinahaLcitfydbgQhednindnaKaecdtgCfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheaaydbhAdninaHaeydbcdtfydbaASmeaecwfheaOcufgOTmdxbkkcbhexdkaXaCfydbgeaQ9hmbkcehekaYaeVhYaLcefgLag9hmbkkaXa8Afydbgea8J9hmbka8LclciaYceGEa8MEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaHhOalhAindnaqaeydbfRbbceGTmba5aOydbfcv86bbkaeclfheaOclfhOaAcufgAmbxdkkaqheaHhOalhAindnaeRbbceGTmba5aOydbfcv86bbkaecefheaOclfhOaAcufgAmbkkaHhealhAa5hOindna5aeydbfRbbcv9hmbaOcv86bbkaeclfheaOcefhOaAcufgAmbkkamceGTmba5healhOindndnaeRbbcufPlbeebekaecv86bbkaecefheaOcufgOmbkkcbh8Ncualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh8Kasc:Cefasyd;8egecdtfa8KBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Kaialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhaxekcbhaawhecbhOindnaeIdbJbbbb9ETmbasaacdtfaOBdbaacefhakaeclfheaDaOcefgO9hmbkcuaaal2gecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaambcbhaxekarcd4hgdnazTmbaacdthhcbhLa8PhYinaoazaLcdtfydbag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbxdkkaacdthhcbhLa8PhYinaoaLag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbkkcualc8S2gOalc;D;O;f8U0EgCcbyd;y:L:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaOz:xjjjbhIcbh8RcbhgdnaaTmbcbh8NaCcbyd;y:L:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaOz:xjjjb8Acuaaal2gecltgOaecFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaOz:xjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Nasc:Cefasyd;8egOcdtfa8NBdbasaOcefBd;8ea8Ncbaez:xjjjb8AkdnadTmbcbhQabhOina8KaOclfydbgLcx2fgeIdba8KaOydbgYcx2fgAIdbg8S:tgRa8KaOcwfydbghcx2fgCIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaCIdba8S:tg8XN:tg8Ya8YNa8WaCIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaHaYcdtfydbgCc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaHaLcdtfydbgLc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaHahcdtfydbgYc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8NTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8NaCcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8NaLcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8NaYcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaOcxfhOaQcifgQad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhOaHhCazhQaIhea8KhAindnaOaCydb9hmbaOhLdnazTmbaQydbhLka80hRdnaqTmbJbbjZa80aqaLfRbbclGEhRkaecxfgLaLIdbJbbbbMUdbaeczfgLaLIdbJbbbbMUdbaecCfgLaLIdbJbbbbMUdbaeaRaecyfgLIdbg8YNgRaeIdbMUdbaeclfgYaRaYIdbMUdbaecwfgYaRaYIdbMUdbaecKfgYaYIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgYaYIdbaRaAclfIdbg8XN:tUdbaecafgYaYIdbaRa8VN:tUdbaec8KfgYIdbh81aLa8YaRMUdbaYa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaCclfhCaQclfhQaec8SfheaAcxfhAalaOcefgO9hmbkkdnadTmbcbh8AabhLinaba8AcdtfhYcbheindna5aLaefydbgCfRbbgOTmba5aYaec:G:G:cjbfydbcdtfydbgQfRbbcFeGgATmbdnaOclSghmbaOci6mbaAclSmbaAcd0mekdnaOcd0mba8EaCcdtfydbaQ9hmekdnaAcd0mba8FaQcdtfydbaC9hmekdndnahmbaAcl9hmekaOciSmeaAciSmekJbbbZJbbbZJbbacaAcdSEaOcdSEhUdna8KaYaec:K:G:cjbfydbcdtfydbcx2fgOIdwa8KaCcx2fgAIdwg86:tg8Sa8KaQcx2fghIdwa86:tg8Xa8XNahIdbaAIdbg8U:tg80a80NahIdlaAIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaOIdba8U:tg83a80Na8VaOIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaHaCcdtfydbc8S2fgOaOIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaOa8Wa8XaRa8XNg8SNMg83aOIdlMUdlaOa8Ya81aRa81Ng8WNMg8YaOIdwMUdwaOaca8Va8SNMg8SaOIdxMUdxaOaZa8Wa8VNMgUaOIdzMUdzaOa8:a8Xa8WNMg8WaOIdCMUdCaOa87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaOIdKMUdKaOa89a8XaRNMg8XaOId3MUd3aOa85a81aRNMg81aOIdaMUdaaOa88a86aRN:tgRaOId8KMUd8KaOaBaOIdyMUdyaIaHaQcdtfydbc8S2fgOa80aOIdbMUdbaOa83aOIdlMUdlaOa8YaOIdwMUdwaOa8SaOIdxMUdxaOaUaOIdzMUdzaOa8WaOIdCMUdCaOa8VaOIdKMUdKaOa8XaOId3MUd3aOa81aOIdaMUdaaOaRaOId8KMUd8KaOaBaOIdyMUdykaeclfgecx9hmbkaLcxfhLa8Acifg8Aad6mbkkdnamcjeGTmbalTmbcbh9cindnaKa9cgecdtgOfydbghaKaecefg9ccdtfydbg8M9pmba8Kaecx2fhDaIaHaOfydbgCc8S2fh8AindnaHaEahcitfgeydbgLcdtfydbg8JaC0mbaeydlh8LcuhAaLheindnaKaecdtgYfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheindnaHaeydbcdtfydbaC9hmbaAcu9hhQaLhAaQmbaeclfydbhAkaecwfheaOcufgOmbkkaXaYfydbgeaL9hmbkaAaLSmbaAcuSmba8KaLcx2fgeIdbaDIdbg81:tgRa8Ka8Lcx2fgOIdlaDIdlg80:tg8XNaeIdla80:tg8VaOIdba81:tg8YN:tg86a8KaAcx2fgAIdba81:tg8Za8VNaAIdla80:tg83aRN:tg8SNa8VaOIdwaDIdwgB:tg8UNaeIdwaB:tg8Wa8XN:tg85a83a8WNaAIdwaB:tg87a8VN:tgUNa8Wa8YNaRa8UN:tg88a87aRNa8Za8WN:tg89NMMa86a86Na85a85Na88a88NMM:rJ:A:z9z:;Na8Sa8SNaUaUNa89a89NMM:rN9Gmbdna8Ua8Wa8WNaRaRNa8Va8VNMMg8SNa8Wa8Ua8WNa8YaRNa8Va8XNMMg86N:tg8Ua8UNa8Ya8SNaRa86N:tg8Ya8YNa8Xa8SNa8Va86N:tg86a86NMMg8XJbbbb9ETmba8Ua8X:rg8X:vh8Ua86a8X:vh86a8Ya8X:vh8Yka8S:rg8Xa8UaBNa8Ya81Na80a86NMM:mgUNg85aUNhUa8Ua85Nh88a86a85Nh89a8Ya85Nh8:a86a8Xa8UNg85NhZa85a8YNhna8Ya8Xa86NgcNhJa8Ua85Nh8Ua86acNh86a8Ya8Xa8YNNh85dna87a8SNa8Wa87a8WNa8ZaRNa8Va83NMMg8YN:tg8Wa8WNa8Za8SNaRa8YN:tgRaRNa83a8SNa8Va8YN:tg8Va8VNMMg8YJbbbb9ETmba8Wa8Y:rg8Y:vh8Wa8Va8Y:vh8VaRa8Y:vhRka8Aa8AIdba85aRa8XaRNNMg8SMUdba8Aa86a8Va8Xa8VNg8ZNMg86a8AIdlMUdla8Aa8Ua8Wa8Xa8WNg8YNMg8Ua8AIdwMUdwa8AaJaRa8ZNMg8Za8AIdxMUdxa8Aana8YaRNMg83a8AIdzMUdza8AaZa8Va8YNMg85a8AIdCMUdCa8Aa8:aRa8Xa8WaBNaRa81Na80a8VNMMg81:mNg8YNMgRa8AIdKMUdKa8Aa89a8Va8YNMg8Va8AId3MUd3a8Aa88a8Wa8YNMg8Wa8AIdaMUdaa8AaUa81a8YN:tg8Ya8AId8KMUd8Ka8Aa8Xa8XMg8Xa8AIdyMUdyaIa8Jc8S2fgea8SaeIdbMUdbaea86aeIdlMUdlaea8UaeIdwMUdwaea8ZaeIdxMUdxaea83aeIdzMUdzaea85aeIdCMUdCaeaRaeIdKMUdKaea8VaeId3MUd3aea8WaeIdaMUdaaea8YaeId8KMUd8Kaea8XaeIdyMUdykahcefgha8M9hmbkka9cal9hmbkkdnadTmbaaTmbcbhYinJbbbbh80a8KabaYcdtfgeclfydbgLcx2fgOIdwa8Kaeydbghcx2fgAIdwg8Z:tg8Va8VNaOIdbaAIdbg83:tg8Wa8WNaOIdlaAIdlg85:tg8Xa8XNMMg8Sa8Kaecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8Pahaa2g8JcdtfhOa8Pa8Aaa2g8McdtfhAa8PaLaa2gDcdtfhCa8Z:mhJa85:mh9ea83:mhTascjdfheaahQJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aCIdbaOIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRaJa8VNa9ea8WNa8YaTa8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aOclfhOaCclfhCaAclfhAaeczfheaQcufgQmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyagaLc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8JcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8RaDcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8Ra8McltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbkaYcifgYad6mbkkcbhAdndnamcwGgSmbJbbbbh86cbh9hcbh9icbh6xekcbh9ha3cbyd;y:L:cjbHjjjjbbh6asc:Cefasyd;8egecdtfa6BdbasaecefBd;8ecua6alabadaHz:fjjjbgCcltaCcjjjjiGEcbyd;y:L:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ea9iaCa6a8Kalz:gjjjbJFFuuh86aCTmba9iheaChOinaeIdbgRa86a86aR9EEh86aeclfheaOcufgOmbkaCh9hkdnalTmbaKclfheaKydbhCa5hOalhQcbhAincbaeydbgLaC9RaORbbcpeGEaAfhAaOcefhOaeclfheaLhCaQcufgQmbkaAce4hAkcuadaA9Rcifg9kcx2a9kc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ecua9kcdta9kcFFFFi0Ecbyd;y:L:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ea3cbyd;y:L:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8ealcbyd;y:L:cjbHjjjjbbh9oasc:Cefasyd;8egecdtfa9oBdbasaecefBd;8eaxaxNayJbbjZamclGEg9pa9pN:vh87JbbbbhUdnadak9nmbdna9kci6mbamcjdGh9qaaclth9ra0cwfh9sJbbbbh85JbbbbhUinascNefabadalaHz:cjjjbabh8Acbh3cbh9tinaba9tcdtfh8McbheindnaHa8AaefydbgAcdtghfydbgCaHa8Maec:W:G:cjbfydbcdtfydbgOcdtg8JfydbgQSmba5aOfRbbgYco2a5aAfRbbgLfRb;a:G:cjbg8LaLco2aYfgDRb;a:G:cjbg9cVcFeGTmbdnaQaC9nmbaDRb;W:G:cjbcFeGmekdnaLcufcFeGce0mbaYTmba8EahfydbaO9hmekdnaLTmbaYcufcFeGce0mba8Fa8JfydbaA9hmeka0a3cx2fgCaOaAa9ccFeGgQEBdlaCaAaOaQEBdbaCaQa8LGcb9hBdwa3cefh3kaeclfgecx9hmbkdna9tcifg9tad9pmba8Acxfh8Aa3cifa9k9nmekka3TmdcbhDinaIaHa0aDcx2fghydbgLcdtgCfydbg8Jc8S2fgeIdwa8KahydlgYcx2fgOIdwg8WNaeIdzaOIdbg8XNaeIdaMgRaRMMa8WNaeIdlaOIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8Vdndnahydwg8MmbJFFuuhBxekJbbbbJbbjZaIaHaYcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8KaLcx2fgOIdwg81NaeIdzaOIdbg80NaeIdaMgBaBMMa81NaeIdlaOIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNhBka8VaRNh80dnaaTmbagaLc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaYaa2gQcdtfhOa8RaLaa2g8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaYc8S2fgAIdwa8KaLcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8AcdtfhOa8RaQcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBdndndna5aLfRbbc9:fPibeedkdna8Fa8Ea8EaCfydbaYSEaXaCfydbgQcdtfydbgCcu9hmbaXaYcdtfydbhCkagaQc8S2fgAIdwa8KaCcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaCaa2g8AcdtfhOa8RaQaa2g8JcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaCc8S2fgAIdwa8KaQcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8JcdtfhOa8Ra8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBxdkaXaCfydbgCaLSmbaHaYcdtfydbh8Aindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8ASmekdna8FaQfydbgecuSmbaHaecdtfydba8ASmekaYhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbka80aR:lgRa81aRa819DEaRa9qEMh80aXaQfydbgCaL9hmbkkdna5aYfRbbgeciSmbaecl9hmeka8MTmbaXaYcdtfydbgCaYSmbindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8JSmekdna8FaQfydbgecuSmbaHaecdtfydba8JSmekaLhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaBaR:lgRa81aRa819DEaRa9qEMhBaXaQfydbgCaY9hmbkkahaBa80aBa809DgeEUdwahaLaYaea8Mcb9hGgeEBdlahaYaLaeEBdbaDcefgDa39hmbkascjdfcbcj;qbz:xjjjb8Aa9shea3hOinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaOcufgOmbkcbhecbhOinascjdfaefgAydbhCaAaOBdbaCaOfhOaeclfgecj;qb9hmbkcbhea9shOinascjdfaOydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba9maAcdtfaeBdbaOcxfhOa3aecefge9hmbkadak9RgAci9Uh9udnalTmbcbhea9nhOinaOaeBdbaOclfhOalaecefge9hmbkkcbh9va9ocbalz:xjjjbh9caAcO9Uh9wa9uce4h9tcbh8Lcbh8Mdnina0a9ma8Mcdtfydbcx2fg8JIdwgRa879Emea8La9u9pmeJFFuuh8Vdna9ta39pmba0a9ma9tcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9w0mdkdna9caHa8JydlgDcdtg9xfg8AydbgAfg9yRbba9caHa8Jydbghcdtg9zfydbgefg9ARbbVmba5ahfRbbh9BdndnaKaecdtfgOclfydbgCaOydbgOSmbaCaO9RhCa8KaAcx2fhLa8Kaecx2fhYaEaOcitfheindna9naeydbcdtfydbgOaASmba9naeclfydbcdtfydbgQaASmbaOaQSmba8KaQcx2fgQIdba8KaOcx2fgOIdbg8W:tgRaYIdlaOIdlg8X:tg80NaQIdla8X:tg8VaYIdba8W:tgBN:tg8YaRaLIdla8X:tg8SNa8VaLIdba8W:tg8UN:tg8XNa8VaYIdwaOIdwg81:tg8ZNaQIdwa81:tg8Wa80N:tg80a8VaLIdwa81:tg83Na8Wa8SN:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaCcufgCmbkkdndna9Bc99fcFeGce0mba9na9zfaDBdbaXa9zfydbgeahSmeina8AydbhAdndna8EaecdtgOfydbgecuSmbaHaecdtfydbaASmekdna8FaOfydbgecuSmbaHaecdtfydbaASmekaDheka9naOfaeBdbaXaOfydbgeah9hmbxdkkdndna9BcFeGcdSmbaDhexekdna8Fa8Ea8Ea9zfydbaDSEaXa9zfydbghcdtfydbgecu9hmbaXa9xfydbheka9na9zfaDBdbka9nahcdtfaeBdbka9Ace86bba9yce86bba8JIdwgRaUaUaR9DEhUa9vcefh9vcecda9BcFeGceSEa8Lfh8Lxeka9tcefh9tka8Mcefg8Ma39hmbkka9vTmddnalTmbcbhLcbhhindna9nahcdtgefydbgAahSmbaHaAcdtfydbh8AdnahaHaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya8NTmba8Na8Acltfgea8NahcltfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxkaaTmbagaAc8S2fgeagahc8S2g8MfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya9raA2hYa8RhOaahCinaOaYfgeaOaLfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8JmbJbbbbJbbjZaIa8MfgeIdygR:vaRJbbbb9BEaeIdwa8Ka8Acx2fgOIdwgRNaeIdzaOIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaOIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85kaLa9rfhLahcefghal9hmbkcbhOa8EheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8EaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkcbhOa8FheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8FaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkka85aUaaEh85cbhOabhecbhAindnaHa9naeydbcdtfydbgLcdtfydbgCaHa9naeclfydbcdtfydbgYcdtfydbgQSmbaCaHa9naecwfydbcdtfydbg8AcdtfydbghSmbaQahSmbabaOcdtfgCaLBdbaCcwfa8ABdbaCclfaYBdbaOcifhOkaecxfheaAcifgAad6mbkdndnaSmbaOhdxekdnaOak0mbaOhdxekdna86a859FmbaOhdxekJFFuuh86cbhdabhecbhAindna9ia6aeydbgCcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9CabadcdtfgQaCBdbaQclfa9C83dbaRa86a86aR9EEh86adcifhdkaecxfheaAcifgAaO6mbkkadak0mbxdkkascNefabadalaHz:cjjjbkdndnadak0mbadhYxekdnaSmbadhYxekdna86a879FmbadhYxekcehQina86Jbb;aZNgRa87aRa879DEh8WJbbbbhRdna9hTmba9ihea9hhOinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaOcufgOmbkkJFFuuh86cbhYabhecbhOindna9ia6aeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9CabaYcdtfgCaABdbaCclfa9C83dba8Va86a86a8V9EEh86aYcifhYkaecxfheaOcifgOad6mbkdnaQaYad9hVceGmbadhYxdkaRaUaUaR9DEhUaYak9nmecbhQaYhda86a879FmbkkdnamcjjjjdGTmba9ocbalz:xjjjbh8AdnaYTmbabheaYhOina8AaeydbgAfce86bba8AaHaAcdtfydbfce86bbaeclfheaOcufgOmbkkascNefabaYalaHz:cjjjbdndnalTmbcbhCindna8AaCfRbbTmbdna5aCfRbbPlbeebekdnaHaCcdtgLfydbgeaCSmba8KaCcx2fgOa8Kaecx2fgeydwBdwaOae8Pdb83dbxekaIaCc8S2fgQIdygnanJL:3;rUNgRMh87aQIdwgxaRMh8SaQIdlg9DaRMh8UaQIdbg9EaRMh81aQIdag9FaRa8KaCcx2fg8JIdwg88N:th8ZaQId3g9GaRa8JIdlg89N:th83aQIdKg9Ha8JIdbg8:aRN:th80JbbbbhZaQIdCg9IJbbbbMh85aQIdzg9JJbbbbMhBaQIdxg9KJbbbbMh86dndnaaTmbaChAinJbbbba87agaAc8S2fgOIdygR:vaRJbbbb9BEhRa8RaAaa2cltfheaOIdaa87Na8ZMh8ZaOId3a87Na83Mh83aOIdKa87Na80Mh80aOIdCa87Na85Mh85aOIdza87NaBMhBaOIdxa87Na86Mh86aOIdwa87Na8SMh8SaOIdla87Na8UMh8UaOIdba87Na81Mh81aahOina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaOcufgOmbkaXaAcdtfydbgAaC9hmbka8NTmba8NaCcltfgeIdxhTaeIdwhcaeIdlhJaeIdbhRxekJbbbbhTJbbbbhcJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83acaRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vgc:mhJdnJbbbbaRaRa81:vg9eN:ta86acN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80NaT:tMMa86:vhZka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:maZNa8W:ma8ZaZNa83aB:vMgBNa8V:maJaZNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aKaLfgeclfydbgOaeydbge9RhhaEaecitfhLJbbbbhRdnaOaeSg8MmbJbbbbhRaLheahhAina8Kaeclfydbcx2fgOIdwa88:tg8Va8VNaOIdba8::tg8Va8VNaOIdla89:tg8Va8VNMMg8Va8Kaeydbcx2fgOIdwa88:tg8Wa8WNaOIdba8::tg8Wa8WNaOIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaQId8KhZdna8Mmbina8KaLclfydbcx2fgeIdba8KaLydbcx2fgOIdbg8W:tgRa89aOIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aOIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmdaLcwfhLahcufghmbkkJbbbbJbbjZan:vanJbbbb9BEgRaxaBNa9Ja87Na9FMg8Va8VMMaBNa9Da85Na9IaBNa9GMg8Va8VMMa85Na9Ea87Na9Ka85Na9HMg8Va8VMMa87NaZMMM:lNaRaxa88Na9Ja8:Na9FMg8Va8VMMa88Na9Da89Na9Ia88Na9GMg8Va8VMMa89Na9Ea8:Na9Ka89Na9HMg8Va8VMMa8:NaZMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaCcefgCal9hmbkdnaambcbhaxdkcbhQindna8AaQfRbbTmbaHaQcdtgefydbaQ9hmba5aQfhhaXaefh8Ja8KaQcx2fhAa8PaQaa2cdtfh8McbhEincuhCdnahRbbc99fcFeGce0mbaQhCa8JydbgeaQSmba8PaEcdtgOfhLa8MaOfIdbhRaQhCinaChOcuhCdnaLaeaa2cdtfIdbaR9CmbaOcuSmbaOhCagaec8S2fIdyagaOc8S2fIdy9ETmbaehCkaXaecdtfydbgeaQ9hmbkka8PaEcdtfhLa8RaEcltfhKaQheinaLaeaa2cdtfJbbbbJbbjZagaeaCaCcuSEgOc8S2fIdygR:vaRJbbbb9BEaKaOaa2cltfgOIdwaAIdwNaOIdbaAIdbNaOIdlaAIdlNMMaOIdxMNUdbaXaecdtfydbgeaQ9hmbkaEcefgEaa9hmbkkaQcefgQal9hmbxdkkaambcbhakaiavaoarawaaala8Ka8Pazasayasc1efa5a8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaYTmbabhecbhLina5aeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna8EaAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8FaOcdtfydbaASEhCkaeaQaCVaAVBdba5aOfRbbc3thacjjjj94hCcjjjj94hQdna8EaOcdtfydbaHSmbcjjjj94cba8FaHcdtfydbaOSEhQkaKaaaQVaOVBdba5aHfRbbc3thOdna8EaHcdtfydbaASmbcjjjj94cba8FaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaY6mbkkdnazTmbaYTmbaYheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPa9paU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd;C:L:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8KjjjjbaYk;Yieouabydlhvabydbclfcbaicdtz:xjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd;y:L:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:xjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd;C:L:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:xjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbcvSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbcvSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbcvSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbcvSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:vgoque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:xjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd;y:L:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkaqcuavcdtavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgYBdCaqciBd2aqamcbyd;y:L:cjbHjjjjbbgzBdKaqclBd2dnalTmbaPcuf:YhwdnaoTmbcbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxdkkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaqcuaYavazaialz:mjjjbgXc8S2gvaXc;D;O;f8U0Ecbyd;y:L:cjbHjjjjbbgiBd3aqcvBd2aicbavz:xjjjbhOdnadTmbcbhraehiinaxaiclfydbgocx2fgvIdbaxaiydbgPcx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaPcdtfydbgvazaocdtfydbgASavazaYcdtfydbgoSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOaoc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiarcifgrad6mbkkcbhAaqcuaXcdtgvaXcFFFFi0Egicbyd;y:L:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd;y:L:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:xjjjbhPdnalTmbazhHinJbbbbJbbjZaOaHydbgrc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaParcdtgvfgrydbcuSmbaiavfIdbaw9ETmekaraABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaXmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaXcufgXmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgHBdyaHcFeaiz:xjjjbhXdnadTmbavcufhrcbhkcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaPavcdtfydbhAdndnaPaOcdtfydbgvaPaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabakcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavakBdbakcefhkkaxcifgxad6mbkakci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd;C:L:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:0iewuabcFeaecdtz:xjjjbhbdnalmbcbskaecufhvdndnaiTmbcbhocbhrindndndnabaiarcdtgwfydbgDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbceheinaiaxcdtgxfydbaDSmdaqaefhxaecefheabaxavGgqcdtfgkydbgxcu9hmbkkakarBdbaoheaocefhoxekadaxfydbhekadawfaeBdbarcefgral9hmbxdkkcbhocbhDindnabaDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbaxaDSmbceheinabaqaefavGgqcdtfgkydbgxcuSmeaecefheaxaD9hmbkkdndnaxcu9hmbakaDBdbaoheaocefhoxekadaxcdtfydbhekadaDcdtfaeBdbaDcefgDal9hmbkkaok:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkarcualcdtalcFFFFi0EgDcbyd;y:L:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd;y:L:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd;y:L:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd;C:L:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk;lOoDud99oue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:xjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd;y:L:cjbHjjjjbbgxBdzawcdBd2adcd4adfhecehiinaigmcethiamae6mbkcbhPawcuamcdtgsamcFFFFi0Ecbyd;y:L:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohixekcjjjj94hikamcufhAc:bwhCcbhXadhQcbhLinaiaCcufgeaiae9iEaPcefaiaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhKindndnaiIdbaONJbbbZMgY:lJbbb9p9DTmbaY:Oh8Axekcjjjj94h8Aka8AcCth8AdndnaiclfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaEcqta8AVh8AdndnaicwfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaea8AaEVBdbaicxfhiaeclfheaKcufgKmbkazcFeasz:xjjjbh3cbh5cbh8Eindna3axa8Ecdtfydbg8Acm4a8A7c:v;t;h;Ev2gics4ai7aAGgKcdtfgEydbgecuSmbaea8ASmbcehiina3aKaifaAGgKcdtfgEydbgecuSmeaicefhiaea8A9hmbkkaEa8ABdba5aecuSfh5a8Ecefg8Ead9hmbxdkkazcFeasz:xjjjb8Acbh5kdnaQ:ZgYaH:taD:YgOaC:Y:tg8FNaX:Zgaa5:Zgh:tNaaaH:taOaP:Y:tggNahaY:tNMg8JJbbbb9BmbaYaa:taga8FahaH:tNNNa8J:vaOMhOkaPaDa5ar0geEhPaXa5aeEhXdna5arSmbaDaCaeEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohixdkcjjjj94hixekaPaCfcd9Thika5aQaeEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekawakcbyd;y:L:cjbHjjjjbbg8ABdKawclBd2aPcuf:YhYdnadTmbaqhiaxheadhKindndnaiIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcCthEdndnaiclfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3ka3cqtaEVhEdndnaicwfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3kaeaEa3VBdbaicxfhiaeclfheaKcufgKmbkkawcuazama8Aaxadz:mjjjbgDc32giaDc;j:KM;jb0Ecbyd;y:L:cjbHjjjjbbgeBd3awcvBd2aecbaiz:xjjjbh3avcd4hxdnadTmbdnalTmbaxcdth8Ea8AhEaqhealhKadhAina3aEydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaKIdbaiIdxMUdxaiaKclfIdbaiIdzMUdzaiaKcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaEclfhEaecxfheaKa8EfhKaAcufgAmbxdkka8AhKaqheadhEina3aKydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKaKclfhKaecxfheaEcufgEmbkkdnaDTmba3hiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgKaOaKIdbNUdbaicwfgKaOaKIdbNUdbaicxfgKaOaKIdbNUdbaiczfgKaOaKIdbNUdbaicCfgKaOaKIdbNUdbaic3fhiaecufgembkkcbhEawcuaDcdtgCaDcFFFFi0Egicbyd;y:L:cjbHjjjjbbgeBdaawcoBd2awaicbyd;y:L:cjbHjjjjbbg8EBd8KaecFeaCz:xjjjbh5dnadTmbaoJbbjZJbbjZaY:vaPceSENgOaONhYaxcdthxalheinaYaecN:H:cjbalEgKIdwa3a8AydbgAc32fgiIdC:tgOaONaKIdbaiIdx:tgOaONaKIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna5aAcdtgifgKydbcuSmba8EaifIdbaO9ETmekaKaEBdba8EaifaOUdbka8Aclfh8AaqcxfhqaeaxfheadaEcefgE9hmbkkaba5aCz:wjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd;C:L:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk:H8Modui99lud99Aus998Jjjjjbcji9RgD8KjjjjbcbhqaDcxfcbc;Kbz:xjjjb8AaDcbBdwaD9cb83ibaDcbyd;i:L:cjbBd1eaDcb8Pd;a:L:cjb83ijeaDcbyd;u:L:cjbBd94aDcb8Pd;m:L:cjb83i9WdndnavmbJbbjFhkJbbjFhxJbbjFhmxekaocd4cdthPalhsincbhzinaDcjefazfgHasazfIdbgkaHIdbgxaxak9EEUdbaDc;WbfazfgHakaHIdbgxaxak9DEUdbazclfgzcx9hmbkasaPfhsaqcefgqav9hmbkaDId94aDId1e:thmaDIdtaDId:ee:thxaDId9WaDIdje:thkkJbbbbhOdnar:YgAJq;x8J88MaA:vJbbbbakakJbbbb9DEgkaxaxak9DEgkamamak9DENgxJbbbb9Bmbarc9:f:Yax:vhOkaDcCfhCaDcxfcxfhXcbhzinaDazfaDcjefazfIdbgkaxaDc;WbfazfIdbak:t:tJbbb:;NMUdbazclfgzcx9hmbkcbhQaDarar2gLar2gzcbyd;y:L:cjbHjjjjbbgHBdxaDceBd2aHcbazz:xjjjbgKcbcbadaialaoaraOaDawz:rjjjbcdhYaDcuaLcdtaLcFFFFi0Eg8Acbyd;y:L:cjbHjjjjbbgEBdzaDcdBd2aDcjefcbarz:xjjjb8Acbh3dnaLTmbdnarcb9kmbaKhzaEhHaLhsincbh3aHcbcuazaDcjefarz:AjjjbEBdbazarfhzaHclfhHascufgsmbxdkkaKhPcbh3cbhvindndnaKavar2faDcjefarz:AjjjbTmbcbhHaPhzarhsinazaHazRbbgqfgHcbaqE86bbazcefhzascufgsmbkaEavcdtfa3BdbaHa3fh3xekaEavcdtfcuBdbkaParfhPavcefgvaL9hmbkkdnabTmbaDcua3cotgza3cFFF8F0Ecbyd;y:L:cjbHjjjjbbgQBdCcihYaDciBd2aQcbazz:xjjjb8AaXhCkdnawceGmbaCa8Acbyd;y:L:cjbHjjjjbbg5BdbaDaYcefgzBd2aDcxfazcdtfaLcbyd;y:L:cjbHjjjjbbgzBdbaDaYcdfgYBd2azcbaLz:xjjjbh8EarcufhXdnarci9imbarc9:fhCararcef2aKfcefh8Aceh8Fina8Far2hPa8AhvcehqindnaEaqaPfcdtfydbcuSmbavhzaChHinazazRbbgscuasE86bbazcefhzaHcufgHmbkkavarfhvaqcefgqaX9hmbka8AaLfh8Aa8Fcefg8FaX9hmbkkarce9imbcbh8Acbhqcbhvina8EaqfhscbhzindnasazfgHRbbmbaHce86bba5a8AcdtfaqazfBdba8Acefh8Akarazcefgz9hmbkaqarfhqavcefgvar9hmbka8ATmbaKcefhaaKc9:fhharc9:fhgarci9ih8Jina8Ea5a8Acufg8Acdtfydbgvfcb86bbavar2hPdna8JmbaEavcdtfydbcuSmbaKaPfhHaghqindnaHcefgzRbbgscFe9hmbaHRbbmbcbhskazas86bbazhHaqcufgqmbkaharavcef2fhzaXhsindnazRbbgHcFe9hmbazcefRbbmbcbhHkazaH86bbazcufhzascufgsce9kmbkkaaaPfh8Kavavar9Ug8Lar29Rh8FcbhCindnaCceScuaCEa8Ffgzce9imbazaX9ombcuaCciSaCcdSEa8LfgHce9imbaHaX9ombaEaHar2azfg8McdtfydbcuSmba8Jmbaaa8Mar2fhzcbhqa8KhsaghvinazazRbbgHcbaHaHcFeSEasRbbEgP86bbascefhsazcefhzaPaH7aqVhqavcufgvmbkaqcFeGTmba8Ea8MfgzRbbmbazce86bba5a8Acdtfa8MBdba8Acefh8AkaCcefgCcl9hmbka8AmbkkdnaQTmbaKaEaQadaialaoaraOaDawz:rjjjba3TmbJbbjZaO:vhkawcjjjjlGhPdnawcdGTmbJbbnnaOaON:vh8NakJbbbZNhyaQhzinazczfgsIdbg8PazcCfIdbgx:vhmazcxfgqIdbgIax:vhAazcwfgvIdbg8Rax:vh8SakazydbgHcFrG:ZNhRakaHcq4cFrG:ZNh8UakaHcC4cFrG:ZNh8VdnaxJ:p;c;188Ng8WazcKfIdbMg8X:laxJ:983:g81Ngx9ETmba8Wazc3fIdbMazc8KfIdbg8Ya8Ya8X:vg8YN:tg8Z:lax9ETmba8WazcafIdbMazcyfIdbg8Wa8Wa8X:vg80N:tazc8SfIdba8Wa8YN:tg8Wa8Wa8Z:vg8WN:tg81:lax9ETmba8PJ:p;c;188NazcUfIdb:ta80a8RJ:p;c;188Nazc8WfIdb:tg8PN:ta8WaIJ:p;c;188Nazc80fIdb:ta8Ya8PN:tgIN:ta81:vgxam:tg8Ra8RNa8Pa8X:va8YaIa8Z:va8WaxN:tg8XN:ta80axN:tg8Wa8S:tg8Ya8YNa8XaA:tg8Ya8YNMMa8N9DTmbaxaRaxaR9EEgxakaRMgmaxam9DEhma8Xa8Ua8Xa8U9EEgxaka8UMgAaxaA9DEhAa8Wa8Va8Wa8V9EEgxaka8VMg8Saxa8S9DEh8SkdnaPTmbayaRMhmaya8UMhAaya8VMh8SkasamUdbaqaAUdbava8SUdbazc;abfhza3cufg3mbxdkkdnaPTmbakJbbbZNhxaQhzinazczfaxakazydbgHcFrG:ZNMUdbazcxfaxakaHcq4cFrG:ZNMUdbazcwfaxakaHcC4cFrG:ZNMUdbazc;abfhza3cufg3mbxdkkaQcCfhzinazc98fgHaHIdbazIdbgk:vUdbazc94fgHaHIdbak:vUdbazctfgHaHIdbak:vUdbazc;abfhza3cufg3mbkkcbhsdndnarcd9imbarcufh3aEarcdtfhadnabmbaKcefg8Mararcefgz2fh8JaKazfhba8MaLfh8Ecbhscbh8Kina8Kar2h8La8Mheabh8Aa8Eh8Fa8Jh5cbhXindnaEaXa8LfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbclcbaKaqar2fgzarfRbbEazRbbcb9hVczcbazaLfgzRbbEVc;abcbazarfRbbEVhPaehza8AhHa8Fhqa5hva3hQindnaPclcbaHRbbEazRbbcb9hVczcbaqRbbEVc;abcbavRbbEVgPcetVgCTmbaCcFeSmbasaCRb;W;p:cjbfhskazcefhzaHcefhHaqcefhqavcefhvaQcufgQmbkkaearfhea8Aarfh8Aa8Farfh8Fa5arfh5aXcefgXa39hmbka8MaLfh8MabaLfhba8EaLfh8Ea8JaLfh8Ja8Kcefg8Ka39hmbxdkkJbbjZaO:vgkakJk;x8J88NNh8RawcdGh8EaDIdwhkaDIdlhxaDIdbhmcbhscbhPinaPar2h8KcbhvindnaEava8KfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbcbh8AclcbaKaqar2fgYarfRbbEaYRbbcb9hVczcbaYaLfg8JRbbEVc;abcba8JarfRbbEVh8Lindna8LclcbaYa8Ag8Mcefg8AfgzarfRbbEazRbbcb9hVczcba8Ja8AfgzRbbEVc;abcbazarfRbbEVg8LcetVgCTmbaCcFeSmbcbhqdndndnaCRb;W;n:cjbcufPdebdka8ETmeaCcC2gz8Ve;W:L:cjbcltaz8Ve;Y:L:cjbcsGVh8FaKa8Mfh5cxhzaDcjefhHinaHaQaEa8Faz4gqce4ceGavfaqcd4ceGaPfar2fgXcdtfydbcotfa5aqceGfaXar2fRbbcotfcnfBdbaHclfhHazc98fgzc989hmbkaDydjegzIdyaDyd:megHIdyMaDyd:eegqIdyaDyd1egXIdyMMg8XaqIdwaXIdwMJbbbZNgANazIdUaHIdUMaqIdUaXIdUMMg8WMg8Sa8SMazIdaaHIdaMaqIdaaXIdaMMg8YaqIdzaXIdzMJbbbZNg8SNMa8SNazId8SaHId8SMaqId8SaXId8SMMgRa8SNazId80aHId80MaqId80aXId80MMg8UMg8Sa8SMazId3aHId3MaqId3aXId3MMg8VaqIdxaXIdxMJbbbZNg8SNMa8SNazId8KaHId8KMaqId8KaXId8KMMg8Za8SNazId8WaHId8WMaqId8WaXId8WMMg80Mg8Sa8SMazIdKaHIdKMaqIdKaXIdKMMgyaANMaANazId88aHId88MaqId88aXId88MMg8PMMM:lgIa8RazIdCaHIdCMaqIdCaXIdCMMN9Ea8XazIdwaHIdwMJbbbZNgANa8WMg8Sa8SMa8YazIdzaHIdzMJbbbZNg8SNMa8SNaRa8SNa8UMg8Sa8SMa8VazIdxaHIdxMJbbbZNg8SNMa8SNa8Za8SNa80Mg8Sa8SMayaANMaANa8PMMM:laIJ;d;1UZN9DGhqxekaKa8Mfh8FcbhzcrhHindnaCaz4ceGTmba8FazceGfazce4ceGavfazcd4aPfar2fgqar2fRbbgXcFeSmbaQaEaqcdtfydbcotfaXcotfc9efRbbaH4ceGTmbcbhqxdkaHcufhHcehqazcefgzcw9hmbkkaCcC2aqcq2fgH8Ve;W:L:cjbgzTmbaHc;Y:L:cjbfhqaKa8MfhCabasc8K2fhHindnasae9pmbaHaQaEazcD4ceGavfazcq4ceGaPfar2fgXcdtfydbcotfaCazcw4ceGfaXar2fRbbcotfgXc9ifIdbamMUdbaHclfaXc9mfIdbaxMUdbaHcwfaXc9qfIdbakMUdbaHcxfamaQaEazcv4ceGavfazco4ceGaPfar2fgXcdtfydbcotfaCazcl4ceGfaXar2fRbbcotfgXc9ifIdbMUdbaHczfaxaXc9mfIdbMUdbaHcCfakaXc9qfIdbMUdbaHcKfamaQaEazce4ceGavfazcd4ceGaPfar2fgXcdtfydbcotfaCazceGfaXar2fRbbcotfgzc9ifIdbMUdbaHc3faxazc9mfIdbMUdbaHcafakazc9qfIdbMUdbkaHc8KfhHascefhsaq8Vebhzaqcdfhqazmbkka8Aa39hmbkkavcefgva39hmbkaPcefgPa39hmbkaDyd2gYTmekaYcdtaDcxffc98fhzinazydbcbyd;C:L:cjbH:bjjjbbazc98fhzaYcufgYmbkkaDcjif8Kjjjjbask;Kxmiue99due99euz99eui99eud99dud99oudnalTmbaocd4hkaqcdGhxarc99fhqarcethmawawMhPcbhsindndnawavaiascdtfgoclfydbak2cdtfgzIdwgHavaoydbak2cdtfgOIdwgA:tgCaCNazIdbgXaOIdbgQ:tgLaLNazIdlgKaOIdlgY:tg8Aa8ANMMgEavaocwfydbak2cdtfgoIdwg3aA:tg5a5NaoIdbg8EaQ:tg8Fa8FNaoIdlgaaY:tghahNMMggaEag9EEgEa3aH:tgHaHNa8EaX:tgHaHNaaaK:tgHaHNMMgHaEaH9EE:rNgHaHMgH:lJbbb9p9DTmbaH:Ohoxekcjjjj94hokdnaLahNa8Aa8FN:tgHaHNa8Aa5NaCahN:tgXaXNaCa8FNaLa5N:tgKaKNMMg3Jbbbb9BmbJbbjZhEdnaoceaoce9kEgoamaoam9iEg8Jcd9imbJbbjZa8J:Z:vhEkarcb9imbaAaDIdw:th8KaYaDIdl:th8LaQaDIdb:th8Ma8Jcba8Jcb9kEh8NdnadTmbaHJbbjZa3:rgA:vgQNg3aAa8Jcefa8Jcdf2:Y:vgANh8EaKaQNgKaANhyaXaQNgXaXaANNh8PcbhIina8Jcba8Jcb9kEcefh8RaEaI:ZNgQaCNa8KMhgaQa8ANa8LMh8SaQaLNa8MMhRcbhzindndnaPaEaz:ZNgQahNa8SMgYNgH:lJbbb9p9DTmbaH:OhOxekcjjjj94hOkaOce91goaqaoaq6Eh8UdndnaPaQa5NagMgHNga:lJbbb9p9DTmbaa:Oh8Vxekcjjjj94h8Vka8Ua8Vce91goaqaoaq6Eg8Wcefar2fcefgoar2h8XdndnaPaQa8FNaRMgQNga:lJbbb9p9DTmbaa:Oh8Yxekcjjjj94h8Ykadaeaocdtfydbcotfaba8Yce91goaqaoaq6Eg8Zfa8XfcefRbbcotfgocnfa8Ucqta8ZcCtVa8WVBdbaoc9efg8Ua8URbbcea8YceGaOcetcdGVa8VcdtclGVtV86bbaoc9ifgOaQaANaOIdbMUdbaoc9mfgOaYaANaOIdbMUdbaoc9qfgOaHaANaOIdbMUdbaoc9ufgOaAaOIdbMUdbdnaxTmbaoc9yfgOa8PaOIdbMUdbaoc9CfgOaKayNaOIdbMUdbaoc9GfgOa3a8ENaOIdbMUdbaoc9KfgOaXayNaOIdbMUdbaoc9OfgOaXa8ENaOIdbMUdbaoc2fgOaKa8ENaOIdbMUdbaoc9WfgOaXaAa3aHNaXaQNaKaYNMMgY:mNgQNaOIdbMUdbaoctfgOaKaQNaOIdbMUdbaoc94fgOa3aQNaOIdbMUdbaoc98fgoaoIdbaYaQN:tUdbka8Razcefgz9hmbka8Jcufh8JaIa8NShoaIcefhIaoTmbxdkkcbh8Vina8Jcba8Jcb9kEcefh8UaEa8V:ZNgAaCNa8KMhYaAa8ANa8LMhHaAaLNa8MMhXcbhoindndnaPaEao:ZNgAahNaHMNgQ:lJbbb9p9DTmbaQ:Ohzxekcjjjj94hzkazce91gzaqazaq6EhzdndnaPaAa5NaYMNgQ:lJbbb9p9DTmbaQ:OhOxekcjjjj94hOkazaOce91gOaqaOaq6Ecefar2fcefar2hzdndnaPaAa8FNaXMNgA:lJbbb9p9DTmbaA:OhOxekcjjjj94hOkabaOce91gOaqaOaq6Efazfcefce86bba8Uaocefgo9hmbka8Jcufh8Ja8Va8NShoa8Vcefh8VaoTmbkkascifgsal6mbkkk:Nvezu8Jjjjjbcjd9Rgb8Kjjjjbcbheabcbcjdz:xjjjbhdc:W:H:cjbhbinabRbbgicC2glabcqf8Veb87e;4:L:cjbalabcdfgv8Peb83e;W:L:cjbaiabcefRbb86b;W;n:cjbadaifce86bbalavabcxfceaetc:F:d;avGEgi8Peb83e;6:L:cjbalai8Vew87e:c:M:cjbabcQfhbaecefgecK9hmbkcbhoinc;Y:L:cjbhrcbhvindnadavfgwRbbce9hmbavcC2c;W:L:cjbfhDcbhbcehqavc;W;n:cjbfhkinabcitc:G:H:cjbfhlcbhbcbheinaeavab4ceGalabfRbbtVheabcefgbcw9hmbkdnadaecFeGgxfgmRbbmbaxcC2c;W:L:cjbfhPcbhbcehsindnaDabcq2gif8VebgbTmbaraifheaPaifhiinaialabcl4csGfRbbcltalabcw4csGfRbbcwtValabcsGfRbbV87ebaicdfhiae8VebhbaecdfheabmbkkcehbasceGhecbhsaembkamce86bbaxakRbb86b;W;n:cjbkcehbaqceGhlcbhqalmbkawcd86bbkarcCfhravcefgvcjd9hmbkaocefgoci9hmbkcbhic;W:L:cjbhvincuhlavhbinalcefhlab8Vebheabcdfhbaembkaial86b;W;p:cjbavcCfhvaicefgicjd9hmbkadcjdf8Kjjjjbk9DeeuabcFeaicdtz:xjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:xjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd;y:L:cjbHjjjjbbgvBdxavcFeaoz:xjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd;C:L:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd;G:L:cjbgeabcifc98GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;G:L:cjbgeabcrfc94GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;G:L:cjbge9Rcifc98GaefgbBd;G:L:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk6eiucbhidnadTmbdninabRbbglaeRbbgv9hmeaecefheabcefhbadcufgdmbxdkkalav9Rhikaikk;0vdbcj:Gdk;yvFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeeebebbeebbebbebbbeeebbbbebbbbbbbbbbbbbbbbbbbeeeeeeebebbbeeebbeebbbbbebbbbbebebbbbbbbbbbbbbbbdiorbelvlbodveribbbbbbbbbbbbbbbbbbbbbbebbbbbbbbbbbbbbbbbbbbbibbbbbbbbbbbbbbbbbbbbbobbbbbbbbbbbbbbbbbbbbbrbaebbbbbbbbbbbbbbbbbbsd8We8YbbbbbbbhiaebbbbbbQe8Ke9cebbbbbbbbbbbbbbbbLb8KebbbbbbbbbbbbbbbbbbKbbbbbbbbbbbbbbbbbbbbbYeJbilbbbbbbbbbbbbbbbbEe80e8WlbbbbbbzlAbbbbbbb5eJdnibbbbbbai8Kbbbbbbb8Ee9ce8Ylcibbbb8Yebbbbbbbb8FdOlAdbbbbbb80e8Ylbbbbbb88eTi8KiJv8Jlbbbbbbbbbbbb89e9td8Kv9qibbbbndlvaibbbbZd8Li8KvbbbbbbJdTibbbbbb9Pe81b9GvoiBvbbbbbbbbbbbb9Re9JbvoWibbbbvibbbbbbbb9VeWi9Gvbbbbbb8WvBbbbbbbb9:b9ceBvbbbbbbbbbbbbbbbbubWibbbbbbbbbbbbbbbbbb;Wd9hvSrbbbbbbWl9NvbbbbbbFbbbbbbbbbbbbbbbbbbbbbFFuuFFuuFFuuFFuFFFuFFFuFbc;y:Ldkxebbbdbbb;W:Obb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,a=WebAssembly.instantiate(i(s),{}).then(function(y){t=y.instance,t.exports.__wasm_call_ctors()});function i(y){for(var w=new Uint8Array(y.length),M=0;M<y.length;++M){var v=y.charCodeAt(M);w[M]=v>96?v-97:v>64?v-39:v+4}for(var _=0,M=0;M<y.length;++M)w[_++]=w[M]<60?e[w[M]]:(w[M]-60)*64+w[++M];return w.buffer.slice(0,_)}function n(y){if(!y)throw new Error("Assertion failed")}function r(y){return new Uint8Array(y.buffer,y.byteOffset,y.byteLength)}function o(y,w,M,v){var _=t.exports.sbrk,R=_(M*4),E=_(M*v*4),k=new Uint8Array(t.exports.memory.buffer);k.set(r(w),E),y(R,E,M,v*4),k=new Uint8Array(t.exports.memory.buffer);var N=new Uint32Array(M);return new Uint8Array(N.buffer).set(k.subarray(R,R+M*4)),_(R-_(0)),N}function c(y,w,M){var v=t.exports.sbrk,_=v(w.length*4),R=v(M*4),E=new Uint8Array(t.exports.memory.buffer),k=r(w);E.set(k,_);var N=y(R,_,w.length,M);E=new Uint8Array(t.exports.memory.buffer);var I=new Uint32Array(M);new Uint8Array(I.buffer).set(E.subarray(R,R+M*4)),v(_-v(0));for(var P=0;P<w.length;++P)w[P]=I[w[P]];return[I,N]}function h(y){for(var w=0,M=0;M<y.length;++M){var v=y[M];w=w<v?v:w}return w}function l(y,w,M,v,_,R,E,k,N){var I=t.exports.sbrk,P=I(4),F=I(M*4),L=I(_*R),z=I(M*4),V=new Uint8Array(t.exports.memory.buffer);V.set(r(v),L),V.set(r(w),z);var j=y(F,z,M,L,_,R,E,k,N,P);V=new Uint8Array(t.exports.memory.buffer);var J=new Uint32Array(j);r(J).set(V.subarray(F,F+j*4));var ie=new Float32Array(1);return r(ie).set(V.subarray(P,P+4)),I(P-I(0)),[J,ie[0]]}function d(y,w,M,v,_,R,E,k,N,I,P,F,L){var z=t.exports.sbrk,V=z(4),j=z(M*4),J=z(_*R),ie=z(_*k),fe=z(N.length*4),Ue=z(M*4),q=I?z(_):0,ae=new Uint8Array(t.exports.memory.buffer);ae.set(r(v),J),ae.set(r(E),ie),ae.set(r(N),fe),ae.set(r(w),Ue),I&&ae.set(r(I),q);var ge=y(j,Ue,M,J,_,R,ie,k,fe,N.length,q,P,F,L,V);ae=new Uint8Array(t.exports.memory.buffer);var Ee=new Uint32Array(ge);r(Ee).set(ae.subarray(j,j+ge*4));var oe=new Float32Array(1);return r(oe).set(ae.subarray(V,V+4)),z(V-z(0)),[Ee,oe[0]]}function p(y,w,M,v,_,R,E,k,N,I,P,F,L){var z=t.exports.sbrk,V=z(4),j=z(_*R),J=z(_*k),ie=z(N.length*4),fe=z(M*4),Ue=I?z(_):0,q=new Uint8Array(t.exports.memory.buffer);q.set(r(v),j),q.set(r(E),J),q.set(r(N),ie),q.set(r(w),fe),I&&q.set(r(I),Ue);var ae=y(fe,M,j,_,R,J,k,ie,N.length,Ue,P,F,L,V);q=new Uint8Array(t.exports.memory.buffer),r(w).set(q.subarray(fe,fe+ae*4)),r(v).set(q.subarray(j,j+_*R)),r(E).set(q.subarray(J,J+_*k));var ge=new Float32Array(1);return r(ge).set(q.subarray(V,V+4)),z(V-z(0)),[ae,ge[0]]}function f(y,w,M,v){var _=t.exports.sbrk,R=_(M*v),E=new Uint8Array(t.exports.memory.buffer);E.set(r(w),R);var k=y(R,M,v);return _(R-_(0)),k}function u(y,w,M,v,_,R,E,k){var N=t.exports.sbrk,I=N(k*4),P=N(M*v),F=_?N(M*R):0,L=new Uint8Array(t.exports.memory.buffer);L.set(r(w),P),_&&L.set(r(_),F);var z=y(I,P,M,v,F,R,E,k);L=new Uint8Array(t.exports.memory.buffer);var V=new Uint32Array(z);return r(V).set(L.subarray(I,I+z*4)),N(I-N(0)),V}function b(y,w,M,v,_,R,E,k,N){var I=t.exports.sbrk,P=I(4),F=I(M*4),L=I(_*R),z=I(M*4),V=E?I(_):0,j=new Uint8Array(t.exports.memory.buffer);j.set(r(v),L),j.set(r(w),z),E&&j.set(r(E),V);var J=y(F,z,M,L,_,R,V,k,N,P);j=new Uint8Array(t.exports.memory.buffer);var ie=new Uint32Array(J);r(ie).set(j.subarray(F,F+J*4));var fe=new Float32Array(1);return r(fe).set(j.subarray(P,P+4)),I(P-I(0)),[ie,fe[0]]}function m(y,w,M,v,_,R,E){var k=t.exports.sbrk,N=k(M*4),I=k(_*R),P=k(M*4),F=new Uint8Array(t.exports.memory.buffer);F.set(r(v),I),F.set(r(w),P);var L=y(N,P,M,I,_,R,E);F=new Uint8Array(t.exports.memory.buffer);var z=new Uint32Array(L);return r(z).set(F.subarray(N,N+L*4)),k(N-k(0)),z}function g(y,w,M,v,_,R){var E=t.exports.sbrk,k=E(M.byteLength),N=E(w.byteLength),I=new Uint8Array(t.exports.memory.buffer);I.set(r(M),k),I.set(r(w),N);var P=M.byteLength/v,F=y(0,0,N,w.length,k,P,v,_,R),L=E(F*9*4),z=y(L,F,N,w.length,k,P,v,_,R);n(z<=F),I=new Uint8Array(t.exports.memory.buffer);var V=new Float32Array(z*9);return r(V).set(I.subarray(L,L+V.byteLength)),E(k-E(0)),V}var x={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,Regularize:16,Permissive:32,RegularizeLight:64,PreserveFolds:128,ErrorClamped:256,_InternalDebug:1<<30},S={Shell:1,Solve:2,Thicken:0,_InternalDebug:1<<30};return{ready:a,supported:!0,compactMesh:function(y){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0);var w=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),M=c(t.exports.meshopt_optimizeVertexFetchRemap,w,h(y)+1);if(y!==w)for(var v=0;v<w.length;++v)y[v]=w[v];return M},generatePositionRemap:function(y,w){return n(y instanceof Float32Array),n(y.length%w==0),n(w>=3),o(t.exports.meshopt_generatePositionRemap,y,y.length/w,w)},simplify:function(y,w,M,v,_,R){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v>=0&&v<=y.length),n(v%3==0),n(_>=0);for(var E=0,k=0;k<(R?R.length:0);++k)n(R[k]in x),E|=x[R[k]];var N=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),I=l(t.exports.meshopt_simplify,N,y.length,w,w.length/M,M*4,v,_,E);return I[0]=y instanceof Uint32Array?I[0]:new y.constructor(I[0]),I},simplifyWithAttributes:function(y,w,M,v,_,R,E,k,N,I){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v instanceof Float32Array),n(v.length==_*(w.length/M)),n(_>=0),n(E==null||E instanceof Uint8Array),n(E==null||E.length==w.length/M),n(k>=0&&k<=y.length),n(k%3==0),n(N>=0),n(Array.isArray(R)),n(_>=R.length),n(R.length<=32);for(var P=0;P<R.length;++P)n(R[P]>=0);for(var F=0,P=0;P<(I?I.length:0);++P)n(I[P]in x),F|=x[I[P]];var L=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),z=d(t.exports.meshopt_simplifyWithAttributes,L,y.length,w,w.length/M,M*4,v,_*4,new Float32Array(R),E,k,N,F);return z[0]=y instanceof Uint32Array?z[0]:new y.constructor(z[0]),z},simplifyWithUpdate:function(y,w,M,v,_,R,E,k,N,I){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v instanceof Float32Array),n(v.length==_*(w.length/M)),n(_>=0),n(E==null||E instanceof Uint8Array),n(E==null||E.length==w.length/M),n(k>=0&&k<=y.length),n(k%3==0),n(N>=0),n(Array.isArray(R)),n(_>=R.length),n(R.length<=32);for(var P=0;P<R.length;++P)n(R[P]>=0);for(var F=0,P=0;P<(I?I.length:0);++P)n(I[P]in x),F|=x[I[P]];var L=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),z=p(t.exports.meshopt_simplifyWithUpdate,L,y.length,w,w.length/M,M*4,v,_*4,new Float32Array(R),E,k,N,F);if(y!==L)for(var P=0;P<z[0];++P)y[P]=L[P];return z},getScale:function(y,w){return n(y instanceof Float32Array),n(y.length%w==0),n(w>=3),f(t.exports.meshopt_simplifyScale,y,y.length/w,w*4)},simplifyPoints:function(y,w,M,v,_,R){return n(y instanceof Float32Array),n(y.length%w==0),n(w>=3),n(M>=0&&M<=y.length/w),v?(n(v instanceof Float32Array),n(v.length%_==0),n(_>=3),n(y.length/w==v.length/_),u(t.exports.meshopt_simplifyPoints,y,y.length/w,w*4,v,_*4,R||0,M)):u(t.exports.meshopt_simplifyPoints,y,y.length/w,w*4,void 0,0,0,M)},simplifySloppy:function(y,w,M,v,_,R){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v==null||v instanceof Uint8Array),n(v==null||v.length==w.length/M),n(_>=0&&_<=y.length),n(_%3==0),n(R>=0);var E=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),k=b(t.exports.meshopt_simplifySloppy,E,y.length,w,w.length/M,M*4,v,_,R);return k[0]=y instanceof Uint32Array?k[0]:new y.constructor(k[0]),k},simplifyPrune:function(y,w,M,v){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v>=0);var _=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y),R=m(t.exports.meshopt_simplifyPrune,_,y.length,w,w.length/M,M*4,v);return R=y instanceof Uint32Array?R:new y.constructor(R),R},remesh:function(y,w,M,v,_){n(y instanceof Uint32Array||y instanceof Int32Array||y instanceof Uint16Array||y instanceof Int16Array),n(y.length%3==0),n(w instanceof Float32Array),n(w.length%M==0),n(M>=3),n(v>=4&&v<=256);for(var R=0,E=0;E<(_?_.length:0);++E)n(_[E]in S),R|=S[_[E]];var k=y.BYTES_PER_ELEMENT==4?y:new Uint32Array(y);return g(t.exports.meshopt_remesh,k,w,M*4,v,R)}}})();var rM=(function(){var s="b9H79Tebbbe:neP9Geueu9Geub9Gbb9Giuuueu9Gmuuuuuuuuuuu9999eu9Gouuuuuueu9Gruuuuuuub9Gxuuuuuuuuuuuueu9Gxuuuuuuuuuuu99eu9GPuuuuuuuuuuuuu99b9Gouuuuuub9Gwuuuuuuuub9Gvuuuuub9GluuuubiQXdilvorwDqokoqxmbiibeilve9Weiiviebeoweuecj:Gdkr;Zeqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9I919P29K9nW79O2Wt79c9V919U9KbeY9TW79O9V9Wt9F9I919P29K9nW79O2Wt7S2W94bd39TW79O9V9Wt9F9I919P29K9nW79O2Wt79t9W9Ht9P9H2bo39TW79O9V9Wt9F9J9V9T9W91tWJ2917tWV9c9V919U9K7bw39TW79O9V9Wt9F9J9V9T9W91tW9nW79O2Wt9c9V919U9K7bkE9TW79O9V9Wt9F9J9V9T9W91tW9t9W9OWVW9c9V919U9K7bxL9TW79O9V9Wt9F9V9Wt9P9T9P96W9nW79O2WtbPl79IV9RbsDwebcekdOAq;W:leXdbkIbabaec9:fgefcufae9Ugeabci9Uadfcufad9Ugbaeab0Ek:88JDPue99eux99due99euo99iu8Jjjjjbc:WD9Rgm8KjjjjbdndnalmbcbhPxekamc:Cwfcbc;Kbz:rjjjb8AcuaocdtgsaocFFFFi0Ehzcbyd;0:G:cjbhHdndnalcb9imbaoal9nmbamazaHHjjjjbbgHBd:CwamceBd;8wamazcbyd;0:G:cjbHjjjjbbgOBd:GwamcdBd;8wamcualcdtalcFFFFi0Ecbyd;0:G:cjbHjjjjbbgABd:KwamciBd;8waihzalhsinaHazydbcdtfcbBdbazclfhzascufgsmbkaihzalhsinaHazydbcdtfgCaCydbcefBdbazclfhzascufgsmbkaihzalhCcbhXindnaHazydbcdtgQfgsydbcb9imbaOaQfaXBdbasasydbgQcjjjj94VBdbaQaXfhXkazclfhzaCcufgCmbkalci9UhLdnalci6mbcbhzaihsinascwfydbhCasclfydbhXaOasydbcdtfgQaQydbgQcefBdbaAaQcdtfazBdbaOaXcdtfgXaXydbgXcefBdbaAaXcdtfazBdbaOaCcdtfgCaCydbgCcefBdbaAaCcdtfazBdbascxfhsaLazcefgz9hmbkkaihzalhsindnaHazydbcdtgCfgXydbgQcu9kmbaXaQcFFFFrGgQBdbaOaCfgCaCydbaQ9RBdbkazclfhzascufgsmbxdkkamazaHHjjjjbbgHBd:CwamceBd;8wamazcbyd;0:G:cjbHjjjjbbgOBd:GwamcdBd;8wamcualcdtalcFFFFi0Ecbyd;0:G:cjbHjjjjbbgABd:KwamciBd;8waHcbasz:rjjjbhXaihzalhsinaXazydbcdtfgCaCydbcefBdbazclfhzascufgsmbkalci9UhLdnaoTmbcbhzaOhsaXhCaohQinasazBdbasclfhsaCydbazfhzaCclfhCaQcufgQmbkkdnalci6mbcbhzaihsinascwfydbhCasclfydbhQaOasydbcdtfgKaKydbgKcefBdbaAaKcdtfazBdbaOaQcdtfgQaQydbgQcefBdbaAaQcdtfazBdbaOaCcdtfgCaCydbgCcefBdbaAaCcdtfazBdbascxfhsaLazcefgz9hmbkkaoTmbcbhzaohsinaOazfgCaCydbaXazfydb9RBdbazclfhzascufgsmbkkamaLcbyd;0:G:cjbHjjjjbbgzBd:OwamclBd;8wazcbaLz:rjjjbhYamcuaLcK2alcjjjjd0Ecbyd;0:G:cjbHjjjjbbg8ABd:SwamcvBd;8wJbbbbhEdnalci6g3mbarcd4hKaihsa8AhzaLhrJbbbbh5inavasclfydbaK2cdtfgCIdlh8EavasydbaK2cdtfgXIdlhEavascwfydbaK2cdtfgQIdlh8FaCIdwhaaXIdwhhaQIdwhgazaCIdbg8JaXIdbg8KMaQIdbg8LMJbbnn:vUdbazclfaXIdlaCIdlMaQIdlMJbbnn:vUdbaQIdwh8MaCIdwh8NaXIdwhyazcxfa8EaE:tg8Eagah:tggNaaah:tgaa8FaE:tghN:tgEJbbbbJbbjZa8Ja8K:tg8FahNa8Ea8La8K:tg8KN:tghahNaEaENaaa8KNa8FagN:tgEaENMMg8K:rg8E:va8KJbbbb9BEg8KNUdbazczfaEa8KNUdbazcCfaha8KNUdbazcwfa8Maya8NMMJbbnn:vUdba5a8EMh5ascxfhsazcKfhzarcufgrmbka5aL:Z:vJbbbZNhEkamcuaLcdtalcFFFF970Ecbyd;0:G:cjbHjjjjbbgCBd:WwamcoBd;8waq:Zhhdna3mbcbhzaChsinasazBdbasclfhsaLazcefgz9hmbkkaEahNhhamcuaLcltalcFFFFd0Ecbyd;0:G:cjbHjjjjbbg8PBd:0wamcrBd;8wcba8Pa8AaCaLcbz:djjjb8AJFFuuh8MJFFuuh8NJFFuuhydnalci6mbJFFuuhya8AhzaLhsJFFuuh8NJFFuuh8MinazcwfIdbgEa8Ma8MaE9EEh8MazclfIdbgEa8Na8NaE9EEh8NazIdbgEayayaE9EEhyazcKfhzascufgsmbkkah:rhEamaocetgzcuaocu9kEcbyd;0:G:cjbHjjjjbbgCBd:4wdndnaoal9nmbaihzalhsinaCazydbcetfcFFi87ebazclfhzascufgsmbxdkkaCcFeazz:rjjjb8AkaEJbbbZNh8JcuhIdnalci6mbcbhsJFFuuhEa8AhzcuhIinazcwfIdba8M:tghahNazIdbay:tghahNazclfIdba8N:tghahNMM:rghaEaIcuSahaE9DVgXEhEasaIaXEhIazcKfhzaLascefgs9hmbkkamczfcbcjwz:rjjjb8Aam9cb83iwam9cb83ibaxa8JNh8RJbbjZak:th8Lcbh8SJbbbbhRJbbbbh8UJbbbbh8VJbbbbh8WJbbbbh8XJbbbbh8Ycbh8ZcbhPinJbbbbhEdna8STmbJbbjZa8S:Z:vhEkJbbbbhhdna8Ya8YNa8Wa8WNa8Xa8XNMMg8KJbbbb9BmbJbbjZa8K:r:vhhka8VaENh8Ka8UaENh5aRaENh8EaIhLdndndndndna8SaPVTmbamydwg80Tmea8YahNh8Fa8XahNhaa8WahNhgaeamydbcdtfh81cbh3JFFuuhEcvhQcuhLindnaHa81a3cdtfydbcdtgzfydbgvTmbaAaOazfydbcdtfhsindndnaCaiasydbgKcx2fgzclfydbgrcetf8Vebcs4aCazydbgXcetf8Vebcs4faCazcwfydbglcetf8Vebcs4fgombcbhzxekcehzaHaXcdtfydbgXceSmbcehzaHarcdtfydbgrceSmbcehzaHalcdtfydbglceSmbdnarcdSaXcdSfalcdSfcd6mbaocefhzxekaocdfhzkdnazaQ9kmba8AaKcK2fgXIdwa8K:tghahNaXIdba8E:tghahNaXIdla5:tghahNMM:ra8J:va8LNJbbjZMJ9VO:d86JbbjZaXIdCa8FNaXIdxagNaaaXIdzNMMakN:tghahJ9VO:d869DENghaEazaQ6ahaE9DVgXEhEaKaLaXEhLazaQaXEhQkasclfhsavcufgvmbkka3cefg3a809hmbkkaLcu9hmekama8KUd:ODama5Ud:KDama8EUd:GDamcuBd:qDamcFFF;7rBdjDa8Pcba8AaYamc:GDfamc:qDfamcjDfz:ejjjbamyd:qDhLdndnaxJbbbb9ETmba8SaD6mbaLcuSmeceh3amIdjDa8R9EmixdkaLcu9hmekdna8STmbabaPcltfgHam8Piw83dwaHam8Pib83dbaPcefhPkc3hHinamc:CwfaHfydbcbyd;4:G:cjbH:bjjjbbaHc98fgHc989hmbxvkkcbh3a8Saq9pmbamydwaCaiaLcx2fgzydbcetf8Vebcs4aCazcwfydbcetf8Vebcs4faCazclfydbcetf8Vebcs4ffaw9nmekcbhzcbhsdna8ZTmbcbhsamczfhXinamczfascdtfaXydbgQBdbaXclfhXasaYaQfRbbTfhsa8Zcufg8ZmbkkamydwhlamydbhXam9cu83i:GDam9cu83i:ODam9cu83i:qDam9cu83i:yDinamcjDfazfcFFF;7rBdbazclfgzcz9hmbkasc;8easclfc:bd6Eg8Zcdth80dnalTmbaeaXcdtfhocbhrindnaHaoarcdtfydbcdtgzfydbgvTmbaAaOazfydbcdtfhscuhQcuhzinaHaiasydbgKcx2fgXclfydbcdtfydbaHaXydbcdtfydbfaHaXcwfydbcdtfydbfgXazaXaz6gXEhzaKaQaXEhQasclfhsavcufgvmbkaQcuSmba8AaQcK2fgsIdwa8M:tgEaENasIdbay:tgEaENasIdla8N:tgEaENMM:rhEcbhsindndnazamc:qDfasfgvydbgX6mbazaX9hmeaEamcjDfasfIdb9FTmekavazBdbamc:GDfasfaQBdbamcjDfasfaEUdbxdkasclfgscz9hmbkkarcefgral9hmbkkamczfa80fhQcbhzcbhsindnamc:GDfazfydbgXcuSmbaQascdtfaXBdbascefhskazclfgzcz9hmbkasa8Zfg8ZTmbJFFuuhhcuhKamczfhza8ZhvcuhQina8AazydbgXcK2fgsIdwa8M:tgEaENasIdbay:tgEaENasIdla8N:tgEaENMM:rhEdndnaHaiaXcx2fgsclfydbcdtfydbaHasydbcdtfydbfaHascwfydbcdtfydbfgsaQ6mbasaQ9hmeaEah9DTmekaEhhashQaXhKkazclfhzavcufgvmbkaKcuSmbaKhLkdnamaiaLcx2fgrydbarclfydbarcwfydbaCabaeadaPawaqa3z:fjjjbTmbaPcefhPJbbbbhRJbbbbh8UJbbbbh8VJbbbbh8WJbbbbh8XJbbbbh8YkcbhXinaAaOaraXcdtfydbcdtgsfydbcdtfgKhzaHasfgvydbgQhsdnaQTmbdninazydbaLSmeazclfhzascufgsTmdxbkkazaKaQcdtfc98fydbBdbavavydbcufBdbkaXcefgXci9hmbka8AaLcK2fgzIdbhEazIdlhhazIdwh8KazIdxh5azIdzh8EazIdCh8FaYaLfce86bba8Ya8FMh8Ya8Xa8EMh8Xa8Wa5Mh8Wa8Va8KMh8Va8UahMh8UaRaEMhRamydxh8Sxbkkamc:WDf8KjjjjbaPkjoivuv99lu8Jjjjjbca9Rgo8Kjjjjbdndnalcw0mbaiydbhraeabcitfgwalcdtciVBdlawarBdbdnalcd6mbaiclfhralcufhDawcxfhwinarydbhqawcuBdbawc98faqBdbawcwfhwarclfhraDcufgDmbkkalabfhwxekcbhqaocbBdKao9cb83izaocbBdwao9cb83ibJbbjZhkJbbjZhxinadaiaqcdtfydbcK2fhDcbhwinaoczfawfgraDawfIdbgmarIdbgP:tgsaxNaPMgPUdbaoawfgrasamaP:tNarIdbMUdbawclfgwcx9hmbkJbbjZakJbbjZMgk:vhxaqcefgqal9hmbkcbhradcbcecdaoIdlgmaoIdwgP9GEgwaoIdbgsaP9GEawasam9GEgzcdtgwfhHaoczfawfIdbhmaihwalhDinaiarcdtfgqydbhOaqawydbgABdbawaOBdbawclfhwaraHaAcK2fIdbam9DfhraDcufgDmbkdndnarcv6mbavc8X9kmbaralc98f6mekaiydbhraeabcitfgwalcdtciVBdlawarBdbaiclfhralcufhDawcxfhwinarydbhqawcuBdbawc98faqBdbawcwfhwarclfhraDcufgDmbkalabfhwxekaeabcitfgwamUdbawawydlc98GazVBdlabcefaeadaiaravcefgqz:djjjbhDawawydlciGaDabcu7fcdtVBdlaDaeadaiarcdtfalar9Raqz:djjjbhwkaocaf8Kjjjjbawk;Oddvue99dninabaecitfgrydlgwcd4gDTmednawciGgqci9hmbcihqdnawcl6mbabaecitfhbcbheawhqcehkindnaiabydbgDfRbbmbcbhkadaDcK2fgwIdwalIdw:tgxaxNawIdbalIdb:tgxaxNawIdlalIdl:tgxaxNMM:rgxaoIdb9DTmbaoaxUdbavaDBdbarydlhqkabcwfhbaecefgeaqcd46mbkakceGTmikaraqciGBdlskdnabcbaDalaqcdtfIdbarIdb:tgxJbbbb9FEgwaD7aecefgDfgecitfydlabawaDfgDcitfydlVci0mbaraqBdlkabaDadaialavaoz:ejjjbax:laoIdb9Fmbkkkjlevudndnabydwgxaladcetfgm8Vebcs4alaecetfgP8Vebgscs4falaicetfgz8Vebcs4ffaD0mbakmbcbhDabydxaq6mekavawcltfgxab8Pdw83dwaxab8Pdb83dbabydbhDdnabydwgwTmbaoaDcdtfhxawhsinalaxydbcetfcFFi87ebaxclfhxascufgsmbkkabaDawfBdbabydxhxab9cb83dwababydlaxci2fBdlaP8VebhscehDcbhxkdnascztcz91cu9kmbabaxcefBdwaPax87ebaoabydbcdtfaxcdtfaeBdbkdnam8Uebcu9kmbababydwgxcefBdwamax87ebaoabydbcdtfaxcdtfadBdbkdnaz8Uebcu9kmbababydwgxcefBdwazax87ebaoabydbcdtfaxcdtfaiBdbkarabydlfabydxci2faPRbb86bbarabydlfabydxci2fcefamRbb86bbarabydlfabydxci2fcdfazRbb86bbababydxcefBdxaDk:mPrHue99eue99eue99iu8Jjjjjbc;W;Gb9Rgx8KjjjjbdndnalmbcbhmxekcbhPaxc:m;Gbfcbc;Kbz:rjjjb8Aaxcualci9UgscltascjjjjiGEcbyd;0:G:cjbHjjjjbbgzBd:m9GaxceBd;S9GaxcuascK2gHcKfalcpFFFe0Ecbyd;0:G:cjbHjjjjbbgOBd:q9GaxcdBd;S9Gdnalci6gAmbarcd4hCascdthXaOhQazhLinavaiaPcx2fgrydwaC2cdtfhKavarydlaC2cdtfhYavarydbaC2cdtfh8AcbhraLhEinaQarfgma8Aarfg3Idbg5aYarfg8EIdbg8Fa5a8F9DEg5UdbamaKarfgaIdbg8Fa5a8Fa59DEg8FUdbamcxfgma3Idbg5a8EIdbgha5ah9EEg5UdbamaaIdbgha5aha59EEg5UdbaEa8Fa5MJbbbZNUdbaEaXfhEarclfgrcx9hmbkaQcKfhQaLclfhLaPcefgPas9hmbkkaOaHfgr9cb83dbar9cb83dzar9cb83dwaxcuascx2gralc:bjjjl0Ecbyd;0:G:cjbHjjjjbbgHBdN9GaxciBd;S9GascdthgazarfhvaxcwVhPaxclVhCaHh8Jazh8KcbhLinaxcbcj;Gbz:rjjjbhEaLas2cdthadnaAmba8Khrash3inaEarydbgmc8F91cjjjj94Vam7gmcQ4cx2fg8Ea8EydwcefBdwaEamcd4cFrGcx2fg8Ea8EydbcefBdbaEamcx4cFrGcx2fgmamydlcefBdlarclfhra3cufg3mbkkazaafh8AaHaafhXcbhmcbh3cbh8EcbhainaEamfgrydbhQara3BdbarcwfgKydbhYaKaaBdbarclfgrydbhKara8EBdbaQa3fh3aYaafhaaKa8Efh8Eamcxfgmcj;Gb9hmbkdnaAmbcbhravhminamarBdbamclfhmasarcefgr9hmbkavhrashminaEa8Aarydbg3cdtfydbg8Ec8F91a8E7cd4cFrGcx2fg8Ea8Eydbg8EcefBdbaXa8Ecdtfa3Bdbarclfhramcufgmmbka8JhrashminaCa8Aarydbg3cdtfydbg8Ec8F91a8E7cx4cFrGcx2fg8Ea8Eydbg8EcefBdbava8Ecdtfa3BdbarclfhramcufgmmbkavhrashminaPa8Aarydbg3cdtfydbg8Ec8F91cjjjj94Va8E7cQ4cx2fg8Ea8Eydbg8EcefBdbaXa8Ecdtfa3Bdbarclfhramcufgmmbkka8Jagfh8Ja8Kagfh8KaLcefgLci9hmbkaEaocetgrcuaocu9kEcbyd;0:G:cjbHjjjjbbgKBd:y9GaEclBd;S9Gdndnaoal9nmbaihralhminaKarydbcetfcFFi87ebarclfhramcufgmmbxdkkaKcFearz:rjjjb8Akcbh8EaEascbyd;0:G:cjbHjjjjbbg8ABd:C9GaOaHaHascdtfaHascitfa8AascbazaKaiawaDaqakz:hjjjbdndnalci6mba8Ahrashmina8EarRbbfh8EarcefhramcufgmmbkaE9cb83iwaE9cb83ibalawc9:fgrfcufar9UgrasaDfcufaD9Ugmaram0EhYcbhmcbhra8Ehaincbh3dnarTmba8AarfRbbceSh3kamaEaiaHydbcx2fgQydbaQclfydbaQcwfydbaKabaeadamawaqa3a3ce7a8EaY9nVaaamfaY6VGz:fjjjbfhmaHclfhHaaa8AarfRbb9Rhaasarcefgr9hmbkaEydxTmeabamcltfgraE8Piw83dwaraE8Pib83dbamcefhmxekaE9cb83iwaE9cb83ibcbhmkczhrinaEc:m;Gbfarfydbcbyd;4:G:cjbH:bjjjbbarc98fgrc989hmbkkaxc;W;Gbf8Kjjjjbamk:wKDQue99iue99iul9:euw99iu8Jjjjjbc;qb9RgP8Kjjjjbaxhsaxhzdndnavax0gHmbdnavTmbcbhOaehzavhAinawaDazydbcx2fgCcwfydbcetfgX8VebhQawaCclfydbcetfgL8VebhKawaCydbcetfgC8VebhYaXce87ebaLce87ebaCce87ebaOaKcs4aYcs4faQcs4ffhOazclfhzaAcufgAmbkaehzavhAinawaDazydbcx2fgCcwfydbcetfcFFi87ebawaCclfydbcetfcFFi87ebawaCydbcetfcFFi87ebazclfhzaAcufgAmbkcehzaqhsaOaq0mekalce86bbalcefcbavcufz:rjjjb8AxekaPaiBdxaPadBdwaPaeBdlavakaqci9Ug8Aaka8Aak6EaHEgK9RhEaxaK9Rh3aKcufh5aKceth8EaKcdtgCc98fh8FavcitgOaC9Rarfc98fhaascufhhavcufhgaraOfh8JJbbjZas:Y:vh8KcbazceakaxSEg8Lcdtg8M9Rh8NJFFuuhycuh8PcbhIcbh8RinaPclfa8RcdtfydbhQaPcb8Pd:y:G:cjbg8S83i9iaPcb8Pd:q:G:cjbgR83inaPcb8Pd1:G:cjbg8U83iUaPcb8Pdj:G:cjbg8V83i8WaPa8S83iyaPaR83iaaPa8U83iKaPa8V83izaQavcdtgYfh8WcbhXinabaQaXcdtgLfydbcK2fhAcbhzinaPc8WfazfgCaAazfgOIdbg8XaCIdbg8Ya8Xa8Y9DEUdbaCczfgCaOcxfIdbg8XaCIdbg8Ya8Xa8Y9EEUdbazclfgzcx9hmbkaba8WaXcu7cdtfydbcK2fhAcbhzaPIdUh8ZaPId9ih80aPId80h81aPId9ehBaPId8Wh83aPIdnhUinaPczfazfgCaAazfgOIdbg8XaCIdbg8Ya8Xa8Y9DEUdbaCczfgCaOcxfIdbg8XaCIdbg8Ya8Xa8Y9EEUdbazclfgzcx9hmbkaraLfgza80a8Z:tg8XaUa83:tg8YNa8YaBa81:tg8ZNa8Za8XNMMUdbazaYfaPIdyaPIdK:tg8XaPIdaaPIdz:tg8YNa8YaPId8KaPIdC:tg8ZNa8Za8XNMMUdbaXcefgXav9hmbkcbh85dnaHmbcbhAaQhza8JhCavhXinawaDazydbcx2fgOcwfydbcetfgL8Vebh8WawaOclfydbcetfg858Vebh86awaOydbcetfgO8Vebh87aLce87eba85ce87ebaOce87ebaCaAa86cs4a87cs4fa8Wcs4ffgABdbazclfhzaCclfhCaXcufgXmbkavhCinawaDaQydbcx2fgzcwfydbcetfcFFi87ebawazclfydbcetfcFFi87ebawazydbcetfcFFi87ebaQclfhQaCcufgCmbka8Jh85kdndndndndndndndndndndnava8E6mba8Eax9nmeavavaK9UgzaK29Raza320mda5aE9pmqa85Th87ceh8WaEhQxwka5ag9pmDa8Eax9nmixokavaK6mea5aE9pmwcehQaEhXa85Tmixlka5ag6mlxrka5ag9pmokcbhQaghXa85mekJFFuuh8XcbhLa5hzindnazcefgCaK6mbaQavaC9RgOaK6GmbarazcdtfIdbg8YaC:YNaravaz9RcdtfaYfc94fIdbg8ZaO:YNMg80a8X9Embdndna8KaOahf:YNg81:lJbbb9p9DTmba81:OhAxekcjjjj94hAka8ZasaA2aO9R:YNh8Zdndna8Kazasf:YNg81:lJbbb9p9DTmba81:OhOxekcjjjj94hOkamasaO2aC9R:Ya8YNa8ZMNa80Mg8Ya8Xa8Ya8X9DgOEh8XaCaLaOEhLkaza8LfgzaX6mbxlkkJFFuuh8XcbhLaEhCaahAa8FhOaKhzindnazaK6mbaQaCaK6GmbaraOfIdbg8Yaz:YNaAIdbg8ZaC:YNMg80a8X9Embdndna8Ka85aOfydbgYahf:YNg81:lJbbb9p9DTmba81:Oh8Wxekcjjjj94h8Wkamasa8W2aY9R:Yg81a8YNa8Za81NMNa80Mg8Ya8Xa8Ya8X9DgYEh8XazaLaYEhLkaCa8L9RhCaAa8NfhAaOa8MfhOaza8LfgzcufaX6mbxikka85Th87cbh8WaghQkJFFuuh8XcbhLaEhCaahAa8FhOaKhzindnazazaK9UgXaK29RaXa320mbdna8WTmbaCaCaK9UgXaK29RaXa320mekaraOfIdbg8Yaz:YNaAIdbg8ZaC:YNMg80a8X9EmbazhXaChYdna87mba85aOfydbgXhYkdndna8KaYahf:YNg81:lJbbb9p9DTmba81:Oh86xekcjjjj94h86ka8Zasa862aY9R:YNh8Zdndna8KaXahf:YNg81:lJbbb9p9DTmba81:OhYxekcjjjj94hYkamasaY2aX9R:Ya8YNa8ZMNa80Mg8Ya8Xa8Ya8X9DgXEh8XazaLaXEhLkaCa8L9RhCaAa8NfhAaOa8MfhOaza8LfgzcufaQ6mbkkaLTmba8Xay9DTmba8XhyaLhIa8Rh8Pka8Rcefg8Rci9hmbkdndnaoc8X9kmba8Pcb9omeka8Acufh85cbhYindndndnavaY9RaxaYaxfav0Eg8WTmbcbhAaeaYcdtfgzhCa8WhXinawaDaCydbcx2fgOcwfydbcetfgQ8VebhbawaOclfydbcetfgL8VebhrawaOydbcetfgO8VebhKaQce87ebaLce87ebaOce87ebaAarcs4aKcs4fabcs4ffhAaCclfhCaXcufgXmbka8WhOinawaDazydbcx2fgCcwfydbcetfcFFi87ebawaCclfydbcetfcFFi87ebawaCydbcetfcFFi87ebazclfhzaOcufgOmbkaAaq0mekalaYfgzce86bbazcefcba8Wcufz:rjjjb8AxekalaYfgzce86bbazcefcba85z:rjjjb8Aa8Ah8Wka8WaYfgYav9pmdxbkkaravcdtg8WfhLdnaITmbaPclfa8PcdtfydbhzaIhCinaLazydbfcb86bbazclfhzaCcufgCmbkkdnavaI9nmbaPclfa8PcdtfydbaIcdtfhzavaI9RhCinaLazydbfce86bbazclfhzaCcufgCmbkkcbhYindnaYa8PSmbcbhzaraPclfaYcdtfydbgKa8Wz:qjjjbhCavhXaIhOinaKaOazaLaCydbgQfRbbgAEcdtfaQBdbaCclfhCaOaAfhOazaA9RcefhzaXcufgXmbkkaYcefgYci9hmbkabaeadaialaIaocefgCarawaDaqakaxamz:hjjjbabaeaIcdtgzfadazfaiazfalaIfavaI9RaCarawaDaqakaxamz:hjjjbkaPc;qbf8Kjjjjbk:Seeru8Jjjjjbc:q;ab9Rgo8Kjjjjbaoc:q8WfcFecjzz:rjjjb8AcbhrdnadTmbaehwadhDinaoarcdtfawydbgqBdbaoc:q8WfaqcFiGcdtfgkydbhxakaqBdbawclfhwaraxaq9hfhraDcufgDmbkkabaeadaoaraiavz:jjjjbaoc:q;abf8Kjjjjbk;Sqloud99euD998Jjjjjbc:W;ab9Rgr8KjjjjbdndnadTmbaocd4hwcbhDcbhqindnavaeclfydbaw2cdtfgkIdbavaeydbaw2cdtfgxIdbgm:tgPavaecwfydbaw2cdtfgsIdlaxIdlgz:tgHNakIdlaz:tgOasIdbam:tgAN:tgCaCNaOasIdwaxIdwgX:tgQNakIdwaX:tgOaHN:tgHaHNaOaANaPaQN:tgPaPNMMgOJbbbb9Bmbarc8WfaDcltfgkaCaO:rgO:vgCUdwakaPaO:vgPUdlakaHaO:vgHUdbakaCaXNaHamNazaPNMM:mUdxaDcefhDkaecxfheaqcifgqad6mbkab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbaDTmearcbBd8Sar9cb83iKar9cb83izarczfavalaoarc8Sfcbcraiz:kjjjbarIdKhQarIdChLarIdzhKar9cb83iwar9cb83ibararc8WfaDczarc8Sfcbcicbz:kjjjbJbbbbhmdnarIdwgzazNarIdbgHaHNarIdlgXaXNMMgCJbbbb9BmbJbbjZaC:r:vhmkazamNhCaXamNhXaHamNhHJbbjZhmarc8WfheaDhvinaecwfIdbaCNaeIdbaHNaXaeclfIdbNMMgzamazam9DEhmaeczfheavcufgvmbkabaQUdwabaLUdlabaKUdbabarId3UdxdndnamJ;n;m;m899FmbJbbbbhzarc8WfheinaecxfIdbaQaecwfIdbgPNaKaeIdbgONaLaeclfIdbgANMMMaCaPNaHaONaXaANMM:vgPazaPaz9EEhzaeczfheaDcufgDmbkabaCUd8KabaXUdaabaHUd3abaQaCazN:tUdKabaLaXazN:tUdCabaKaHazN:tUdzabJbbjZamamN:t:rgmUdydndnaCJbbj:;aCJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aCJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohexekcjjjj94hekabae86b8UdndnaXJbbj:;aXJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aXJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohvxekcjjjj94hvkabav86bRdndnaHJbbj:;aHJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aHJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohwxekcjjjj94hwkabaw86b8SdndnaecKtcK91:YJbb;:9c:vaC:t:lavcKtcK91:YJbb;:9c:vaX:t:lawcKtcK91:YJbb;:9c:vaH:t:lamMMMJbb;:9cNJbbjZMgm:lJbbb9p9DTmbam:Ohexekcjjjj94hekaecFbaecFb9iEhexekabcjjj;8iBdycFbhekabae86b8Vxekab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbkarc:W;abf8Kjjjjbk;7woDuo99eue99euv998Jjjjjbcje9Rgw8Kjjjjbawc;abfcbaocdtgDz:rjjjb8Aawc;GbfcbaDz:rjjjb8AawcafhDawhqaohkinaqcFFF97BdbaDcFFF;7rBdbaqclfhqaDclfhDakcufgkmbkavcd4hxaicd4hmdnadTmbaocx2hPcbhsinashzdnarTmbarascdtfydbhzkaeazam2cdtfgDIdwhHaDIdlhOaDIdbhAalazax2cdtfIdbhCcbhDawcafhqawc;Gbfhvawhkawc;abfhiinaCaDc:O:G:cjbfIdbaHNaDc:G:G:cjbfIdbaANaDc:K:G:cjbfIdbaONMMgXMhQazhLdnaXaC:tgXaqIdbgK9DgYmbavydbhLkavaLBdbazhLdnaQakIdbg8A9EmbaiydbhLa8AhQkaiaLBdbakaQUdbaqaXaKaYEUdbaiclfhiakclfhkavclfhvaqclfhqaPaDcxfgD9hmbkascefgsad9hmbkkJbbbbhQcbhLawc;GbfhDawc;abfhqcbhkinalaqydbgvax2cdtfIdbalaDydbgiax2cdtfIdbaeavam2cdtfgvIdwaeaiam2cdtfgiIdw:tgCaCNavIdbaiIdb:tgCaCNavIdlaiIdl:tgCaCNMM:rMMgCaQaCaQ9EgvEhQakaLavEhLaqclfhqaDclfhDaoakcefgk9hmbkJbbbbhCdnaeawc;abfaLcdtgqfydbgkam2cdtfgDIdwaeawc;Gbfaqfydbgvam2cdtfgqIdwgH:tgXaXNaDIdbaqIdbgA:tg8Aa8ANaDIdlaqIdlgE:tgOaONMMgKJbbbb9ETmbaK:rgCalakax2cdtfIdbMalavax2cdtfIdb:taCaCM:vhCkaQJbbbZNhKaXaCNaHMhHaOaCNaEMhOa8AaCNaAMhAdnadTmbcbhqarhkinaqhDdnarTmbakydbhDkdnalaDax2cdtfIdbg3aeaDam2cdtfgDIdwaH:tgQaQNaDIdbaA:tgCaCNaDIdlaO:tgXaXNMMg5:rgEMg8EaK9ETmbJbbbbh8Adna5Jbbbb9ETmba8EaK:taEaEM:vh8Aka8AaQNaHMhHa8AaXNaOMhOa8AaCNaAMhAa3aKaEMMJbbbZNhKkakclfhkadaqcefgq9hmbkkabaKUdxabaHUdwabaOUdlabaAUdbawcjef8Kjjjjbk:reevu8Jjjjjbcj8W9Rgr8Kjjjjbaici2hwcbhDdnaiTmbarhiawhqinaiaeadRbbgkcdtfydbBdbaDakcefgkaDak0EhDaiclfhiadcefhdaqcufgqmbkkabarawaeaDalaoz:jjjjbarcj8Wf8Kjjjjbk:Eeeeu8Jjjjjbca9Rgo8Kjjjjbab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbdnadTmbaocbBd3ao9cb83iwao9cb83ibaoaeadaialaoc3falEavcbalEcrcbz:kjjjbabao8Pib83dbabao8Piw83dwkaocaf8Kjjjjbk::meQu8Jjjjjbcjz9Rgv8KjjjjbcbhoavcjPfcbaez:rjjjb8Aavcjxfcbaez:rjjjb8AdnaiTmbadhoaihrinavcjxfaoRbbfgwawRbbcef86bbavcjxfaocefRbbfgwawRbbcef86bbavcjxfaocdfRbbfgwawRbbcef86bbaocifhoarcufgrmbkcbhDcjehoadhqcehkindndnalTmbcbhxcuhmaqhrakhwcuhPinawcufamaoavcjPfarcefRbbgsfRbb9RcFeGgzci6aoavcjPfarRbbgHfRbb9RcFeGgOci6faoavcjPfarcdfRbbgAfRbb9RcFeGgCci6fgXcOtaOcFr7azaCf9RcwtVavcjxfaAfRbbgzavcjxfaHfRbbgHavcjxfasfRbbgsaHas6Egsazas6EcFe7VgsaP9kgzEhmaXcd6gHaxcefgOal9iVce9hmdasaPazEhPaxaOaHEhxarcifhrawai6hsawcefhwasmbxdkkcuhmaqhrakhwcuhxinawcufamaoavcjPfarcefRbbfRbb9RcFeGci6aoavcjPfarRbbfRbb9RcFeGci6faoavcjPfarcdfRbbfRbb9RcFeGci6fgPax9kgsEhmaPce0meaPaxasEhxarcifhrawai6hPawcefhwaPmbkkadamci2fgrcdfRbbhwarcefRbbhxarRbbhPadaDci2fgrcifaramaD9Rci2zNjjjb8AaPavcjPffaocefgo86bbaPavcjxffgmamRbbcuf86bbaxavcjPffao86bbaxavcjxffgmamRbbcuf86bbarcdfaw86bbarcefax86bbaraP86bbawavcjPffao86bbawavcjxffgrarRbbcuf86bbaqcifhqakcefhkaDcefgDai9hmbkcbhzdnalcb9mmbcbhsavcjPfcbaez:rjjjb8Aadcvfhlinadasci2fgxcefgDRbbhoaxcdfgqRbbhrdndnavcjPfaxRbbgmfRbbmbavcjPfarfRbbhwdndndnavcjPfaofRbbTmbawcFeGTmexikawcFeGmdascefgAai9pmdasc980mdascifhQcbhLarcFeGhCamcFeGhXalhwcbhKcbhYinawcufRbbhPawRbbhOcehkdndnawc9:fRbbgHao9hmbaPcFeGamSmekdnaPcFeGao9hmbaOcFeGamSmekaHamSaOcFeGaoSGhkkceh8AaYceGhYdndnaHar9hmbaPcFeGaoSmekdnaPcFeGar9hmbaOcFeGaoSmekaHaoSaOcFeGarSGh8AkakaYVhYaLaHcFeGgHaXSaPcFeGgPaCSGaPaXSaOcFeGgPaCSGVaHaCSaPaXSGVVhLa8AaKceGVhKdnaAcefgPai9pmbawcifhwaAaQ6hHaPhAaHmekkaYTmeaKmekarhwaohPaohHarhOamhrxdkdnaYTaLVceGTmbaYaKTVaLVceGmekamhwarhParhHamhOaohrxekaohwamhPamhHaohOkavcjPfarfce86bbavcjPfawfce86bbaxaH86bbaqar86bbaDaO86bbavcjPfaPfce86bbalcifhlascefgsai9hmbkkavcFeaecetz:rjjjbhwaici2hrindnawadRbbgmcetfgx8Uebgocu9kmbaxaz87ebawcjlfazcdtfabamcdtfydbBdbazhoazcefhzkadao86bbadcefhdarcufgrmbkazcdthokabavcjlfaoz:qjjjb8Aavcjzf8KjjjjbkObabaiaeadcbz:njjjbk9teiucbcbyd;8:G:cjbgeabcifc98GfgbBd;8:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;8:G:cjbgeabcrfc94GfgbBd;8:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;8:G:cjbge9Rcifc98GaefgbBd;8:G:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk:3qeludndnadch6mbadTmeabaead;8qbbabskabaeSmbdnaeadabfgi9Rcbadcet9R0mbadTmeabaead;8qbbabskaeab7ciGhldndndnabae9pmbdnalTmbadhvabhixikdnabciGmbadhvabhixdkadTmiabaeRbb86bbadcufhvdnabcefgiciGmbaecefhexdkavTmiabaeRbe86beadc9:fhvdnabcdfgiciGmbaecdfhexdkavTmiabaeRbd86bdadc99fhvdnabcifgiciGmbaecifhexdkavTmiabaeRbi86biabclfhiaeclfheadc98fhvxekdnalmbdnaiciGTmbadTmlabadcufgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc9:fgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc99fgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc98fgdfaeadfRbb86bbkadcl6mbdnadc98fgocxGcxSmbaocd4cefciGhiaec98fhlabc98fhvinavadfaladfydbBdbadc98fhdaicufgimbkkaocx6mbaec9Wfhvabc9WfhoinaoadfgicxfavadfglcxfydbBdbaicwfalcwfydbBdbaiclfalclfydbBdbaialydbBdbadc9Wfgdci0mbkkadTmdadhidnadciGglTmbaecufhvabcufhoadhiinaoaifavaifRbb86bbaicufhialcufglmbkkadcl6mdaec98fhlabc98fhvinavaifgecifalaifgdcifRbb86bbaecdfadcdfRbb86bbaecefadcefRbb86bbaeadRbb86bbaic98fgimbxikkavcl6mbdnavc98fglc3Gc3Smbavalcd4cefcrGgdcdt9RhvinaiaeydbBdbaeclfheaiclfhiadcufgdmbkkalc36mbinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfaeczfydbBdbaicCfaecCfydbBdbaicKfaecKfydbBdbaic3faec3fydbBdbaecafheaicafhiavc9Gfgvci0mbkkavTmbdndnavcrGgdmbavhlxekavc94GhlinaiaeRbb86bbaicefhiaecefheadcufgdmbkkavcw6mbinaiaeRbb86bbaicefaecefRbb86bbaicdfaecdfRbb86bbaicifaecifRbb86bbaiclfaeclfRbb86bbaicvfaecvfRbb86bbaicofaecofRbb86bbaicrfaecrfRbb86bbaicwfhiaecwfhealc94fglmbkkabkk:pedbcj:GdktFFuuFFuuFFuubbbbFFuFFFuFFFuFbbbbbbjZbbbbbbbbbbbbbbjZbbbbbbbbbbbbbbjZ86;nAZ86;nAZ86;nAZ86;nA:;86;nAZ86;nAZ86;nAZ86;nA:;86;nAZ86;nAZ86;nAZ86;nA:;bc;0:Gdkxebbbdbbbj:qbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,a=WebAssembly.instantiate(i(s),{}).then(function(b){t=b.instance,t.exports.__wasm_call_ctors()});function i(b){for(var m=new Uint8Array(b.length),g=0;g<b.length;++g){var x=b.charCodeAt(g);m[g]=x>96?x-97:x>64?x-39:x+4}for(var S=0,g=0;g<b.length;++g)m[S++]=m[g]<60?e[m[g]]:(m[g]-60)*64+m[++g];return m.buffer.slice(0,S)}function n(b){if(!b)throw new Error("Assertion failed")}function r(b){return new Uint8Array(b.buffer,b.byteOffset,b.byteLength)}var o=48,c=16;function h(b,m){var g=b.meshlets[m*4+0],x=b.meshlets[m*4+1],S=b.meshlets[m*4+2],y=b.meshlets[m*4+3];return{vertices:b.vertices.subarray(g,g+S),triangles:b.triangles.subarray(x,x+y*3)}}function l(b,m,g,x,S,y,w,M,v,_){var R=t.exports.sbrk,E=t.exports.meshopt_buildMeshletsBound(m.length,y,w),k=R(E*c),N=R(m.length*4),I=R(m.length),P=R(m.byteLength),F=R(g.byteLength),L=new Uint8Array(t.exports.memory.buffer);L.set(r(m),P),L.set(r(g),F);var z=b(k,N,I,P,m.length,F,x,S,y,w,M,v,_);L=new Uint8Array(t.exports.memory.buffer);for(var V=L.subarray(k,k+z*c),j=new Uint32Array(V.buffer,V.byteOffset,V.byteLength/4).slice(),J=0;J<z;++J){var ie=j[J*4+0],fe=j[J*4+1],x=j[J*4+2],Ue=j[J*4+3];t.exports.meshopt_optimizeMeshlet(N+ie*4,I+fe,Ue,x)}var q=z?j[(z-1)*4+0]+j[(z-1)*4+2]:0,ae=z?j[(z-1)*4+1]+j[(z-1)*4+3]*3:0,ge={meshlets:j,vertices:new Uint32Array(L.buffer,N,q).slice(),triangles:new Uint8Array(L.buffer,I,ae).slice(),meshletCount:z};return R(k-R(0)),ge}function d(b){var m=new Float32Array(t.exports.memory.buffer,b,o/4);return{centerX:m[0],centerY:m[1],centerZ:m[2],radius:m[3],coneApexX:m[4],coneApexY:m[5],coneApexZ:m[6],coneAxisX:m[7],coneAxisY:m[8],coneAxisZ:m[9],coneCutoff:m[10]}}function p(b,m,g,x){var S=t.exports.sbrk,y=[],w=S(m.byteLength),M=S(b.vertices.byteLength),v=S(b.triangles.byteLength),_=S(o),R=new Uint8Array(t.exports.memory.buffer);R.set(r(m),w),R.set(r(b.vertices),M),R.set(r(b.triangles),v);for(var E=0;E<b.meshletCount;++E){var k=b.meshlets[E*4+0],N=b.meshlets[E*4+1],I=b.meshlets[E*4+3];t.exports.meshopt_computeMeshletBounds(_,M+k*4,v+N,I,w,g,x),y.push(d(_))}return S(w-S(0)),y}function f(b,m,g,x){var S=t.exports.sbrk,y=S(o),w=S(b.byteLength),M=S(m.byteLength),v=new Uint8Array(t.exports.memory.buffer);v.set(r(b),w),v.set(r(m),M),t.exports.meshopt_computeClusterBounds(y,w,b.length,M,g,x);var _=d(y);return S(y-S(0)),_}function u(b,m,g,x,S){var y=t.exports.sbrk,w=y(o),M=y(b.byteLength),v=x?y(x.byteLength):0,_=new Uint8Array(t.exports.memory.buffer);_.set(r(b),M),x&&_.set(r(x),v),t.exports.meshopt_computeSphereBounds(w,M,m,g,v,x?S:0);var R=d(w);return y(w-y(0)),R}return{ready:a,supported:!0,buildMeshlets:function(b,m,g,x,S,y){n(b.length%3==0),n(m instanceof Float32Array),n(m.length%g==0),n(g>=3),n(x>=3&&x<=256),n(S>=1&&S<=512),y=y||0;var w=b.BYTES_PER_ELEMENT==4?b:new Uint32Array(b);return l(t.exports.meshopt_buildMeshletsFlex,w,m,m.length/g,g*4,x,S,S,y,0)},buildMeshletsFlex:function(b,m,g,x,S,y,w,M){n(b.length%3==0),n(m instanceof Float32Array),n(m.length%g==0),n(g>=3),n(x>=3&&x<=256),n(S>=1&&y<=512),n(S<=y),w=w||0,M=M||0;var v=b.BYTES_PER_ELEMENT==4?b:new Uint32Array(b);return l(t.exports.meshopt_buildMeshletsFlex,v,m,m.length/g,g*4,x,S,y,w,M)},buildMeshletsSpatial:function(b,m,g,x,S,y,w){n(b.length%3==0),n(m instanceof Float32Array),n(m.length%g==0),n(g>=3),n(x>=3&&x<=256),n(S>=1&&y<=512),n(S<=y),w=w||0;var M=b.BYTES_PER_ELEMENT==4?b:new Uint32Array(b);return l(t.exports.meshopt_buildMeshletsSpatial,M,m,m.length/g,g*4,x,S,y,w)},extractMeshlet:function(b,m){return n(m>=0&&m<b.meshletCount),h(b,m)},computeClusterBounds:function(b,m,g){n(b.length%3==0),n(b.length/3<=512),n(m instanceof Float32Array),n(m.length%g==0),n(g>=3);var x=b.BYTES_PER_ELEMENT==4?b:new Uint32Array(b);return f(x,m,m.length/g,g*4)},computeMeshletBounds:function(b,m,g){return n(m instanceof Float32Array),n(m.length%g==0),n(g>=3),p(b,m,m.length/g,g*4)},computeSphereBounds:function(b,m,g,x){return n(b instanceof Float32Array),n(b.length%m==0),n(m>=3),n(!g||g instanceof Float32Array),n(!g||g.length%x==0),n(!g||x>=1),n(!g||b.length/m==g.length/x),x=x||0,u(b,b.length/m,m*4,g,x*4)}}})();var cM=(function(){var s="b9H79Tebbbe9vx9Geueu9Geub9Gbb9Gkuuuuuuuuuuub9Gouuuuuub9Gwuuuuuu9999b9Giuuueu9Ge98e999Gvuuuuueu9Gd99ueu9Ge99e999Gd98ue98isPdilvboberrwDqklve9Weiiviebeoweuecj:Gdkr9Avo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbK9TW79O9V9Wt9F9NW9UWV9HtW9u9H9U9NW9Ut7beL9TW79O9V9Wt9F9NW9UWV9HtW9o9VV9T9H27bil79IV9RblDwebcekdorq;X9PPdbk;e8EvHuw99euv99wu8Jjjjjbc;Wb9Rgk8Kjjjjbakcxfcbc;Kbz:fjjjb8AakcualcdtalcFFFFi0Ecbyd:W:2:cjbHjjjjbbgxBdxakceBd2adci9Uhmalcd4alfhPcehsinasgzcethsazaP6mbkakcuazcdtgsazcFFFFi0Ecbyd:W:2:cjbHjjjjbbgPBdzakcdBd2aPcFeasz:fjjjbhHaDcd4hOarcd4hAavcd4hCdnalTmbazcufhrcbhvindndnaHcbaiavaC2cdtfgzydlgDaDcjjjj94SEgPcH4cbaoavaA2cdtfgsydlgXcs4aXcjjjj94SE7aP7c:F:b:DD2cbazydbgQaQcjjjj94SEgPcH4cbasydbgLcs4aLcjjjj94SE7aP7c;D;O:B8J27cbazydwgKaKcjjjj94SEgzcH4cbasydwgYcs4aYcjjjj94SE7az7c:3F;N8N27awavaO2cdtfgzydlg8AazydbgE7cFFFFrGgzcm4az7c:fjjK27arGgPcdtfgzydbgscuSmba8A::h3aE::h5aY::h8EaX::h8FaL::haaK::hhaD::hgaQ::h8JcehDinaDhzdnaiasaC2cdtfgDIdba8J9CmbaDIdlag9CmbaDIdwah9CmbaoasaA2cdtfgDIdbaa9CmbaDIdla8F9CmbaDIdwa8E9CmbawasaO2cdtfgDIdba59CmbaDIdla39BmikazcefhDaHaPazfarGgPcdtfgzydbgscu9hmbkkazavBdbavhskaxavcdtfasBdbavcefgval9hmbkkcbhPaHcbyd:0:2:cjbH:bjjjbbakceBd2ak9cb83ibakaeadaxalakcxfz:cjjjbcuamcltadcFFFFd0Ecbyd:W:2:cjbHjjjjbbh8Kakcxfakyd2gKcdtfa8KBdbakaKcefgYBd2dnadci6mbaehsa8KhzamhvindndnaeTmbascwfydbhDasclfydbhHasydbhrxekaPcdfhDaPcefhHaPhrkJbbbbh8JJbbbbJbbbbJbbbbJbbbbJbbjZJbbj:;awaHaO2cdtfgXIdbawaraO2cdtfgQIdbga:tawaDaO2cdtfgLIdlaQIdlgh:tggNaXIdlah:tghaLIdbaa:tN:tgaJbbbb9EEaaJbbbb9BEg5aiaraC2cdtfgrIdwgaaiaHaC2cdtfgHIdwg39BEa5arIdlg8FaHIdlg8L9BEa5arIdbg8EaHIdbg8M9BEg5aaaiaDaC2cdtfgDIdwg8N9BEa5a8FaDIdlgy9BEa5a8EaDIdbg8P9BEg5a3a8N9BEa5a8Lay9BEa5a8Ma8P9BEh5dnaga3aa:tNaha8Naa:tN:tgaaaNaga8Ma8E:tNaha8Pa8E:tN:tg8Ea8ENaga8La8F:tNahaya8F:tN:tggagNMMghJbbbb9Bmba5ah:r:vh8Jkazcxfa5Udbazcwfaaa8JNUdbazclfaga8JNUdbaza8Ea8JNUdbascxfhsazczfhzaPcifhPavcufgvmbkkcbhzakcxfaYcdtfcuadcdtadcFFFFi0Ecbyd:W:2:cjbHjjjjbbgDBdbakaKcdfgPBd2dnadTmbaDhsinasazBdbasclfhsadazcefgz9hmbkkakcxfaPcdtfcuamcdtadcFFFF970Ecbyd:W:2:cjbHjjjjbbgvBdbakaKcifgzBd2akcxfazcdtfamcbyd:W:2:cjbHjjjjbbgYBdbakaKclfBd2dnadci6mba8KcxfhsavhPcbhzinaPazBdbaYazfcdcbasIdbg8JJbbbb9DEa8JJbbbb9EV86bbaPclfhPasczfhsamazcefgz9hmbkkdnalTmbcbhIakydlh8Rakydbh8SinaIcdthzdna8SaIcefgIcdtfydbgsa8SazfydbgzSmbasaz9RhQa8RazcdtfhLcbhRinaLaRcdtfg8Uydbgzcd4g8Vci2g8WazciGcdtgsyd:e:G:cjbfhza8Wasydj:G:cjbfhsdnaeTmbaeazcdtfydbhzaeascdtfydbhskdnaRcefgRaQ9pmbaxazcdtfydbhKaxascdtfydbhEaYa8Vfh8Aava8Vcdtfh8XaRhwinaLawcdtfgXydbgzcd4gsci2gOazciGcdtgzyd:e:G:cjbfhPaOazydj:G:cjbfhzdnaeTmbaeaPcdtfydbhPaeazcdtfydbhzkdndnaxazcdtfydbaKSmbaxaPcdtfydbaE9hmekaYasfRbbgza8ARbbgPVciSmbdnazaPGmba8VhPdna8Va8XydbgzSmba8XhHinaHavazgPcdtfgrydbgzBdbarhHaPaz9hmbkkdnasavascdtfgHydbgzSmbinaHavazgscdtfgrydbgzBdbarhHasaz9hmbkkaPasSmbaYasfgHRbbaYaPfgzRbbVciSmeavascdtfaPBdbazazRbbaHRbbV86bbkdna8UydbciGa8WfgsaDascdtfgPydbgzSmbinaPaDazgscdtfgHydbgzBdbaHhPasaz9hmbkkdnaXydbciGaOfgPaDaPcdtfgHydbgzSmbinaHaDazgPcdtfgrydbgzBdbarhHaPaz9hmbkkasaPSmbaDaPcdtfasBdbkawcefgwaQ9hmbkkaRaQ9hmbkkaIal9hmbkkdnadTmbcbhrinarhsdnaraDarcdtfgwydbgzSmbawhPinaPaDazgscdtfgHydbgzBdbaHhPasaz9hmbkkawasBdbarcefgrad9hmbkcbh8Vabcbadcltz:fjjjbhQdnadci6mbaqceGhKaDhLaeh8Acbh8Windna8Ka8WcltfgPIdxJbbbb9Bmbaea8Wci2gEcdtfhXcbhsa8VhwinaQaLasfydbcltfhzdndnaeTmba8AasfydbhHaXasc:e:G:cjbfydbcdtfydbhOaXascj:G:cjbfydbcdtfydbhxxekasc:e:G:cjbfydbaEfhOascj:G:cjbfydbaEfhxawhHkazaPIdbghaoaHaA2cdtfgrIdbg8JaPIdwg8EarIdwggNaha8JNaPIdlg5arIdlghNMMgaN:tg8FJbbbbJbbjZa8EagaaN:tg8Ea8ENa8Fa8FNa5ahaaN:tgaaaNMMg8F:r:va8FJbbbb9BEJ;As6nJbbjZaiaxaC2cdtfgrIdwaiaHaC2cdtfgHIdwg3:tg8Faga8FagNarIdbaHIdbg8L:tg8Ma8JNaharIdlaHIdlg8N:tgyNMMg8FN:tg5aiaOaC2cdtfgHIdwa3:tg3aga3agNaHIdba8L:tg8Pa8JNahaHIdla8N:tg8NNMMg3N:tggNa8Ma8Ja8FN:tg8La8Pa8Ja3N:tg8JNayaha8FN:tg8Fa8Naha3N:tghNMMJbbbbJbbjZa5a5Na8La8LNa8Fa8FNMMagagNa8Ja8JNahahNMMNg8J:rgg:va8JJbbbb9BENgh:lg8Ja8JJbbjZ9EEg8Ja8JJ7;A9s89NJ:L9t9s::MNJ;ob;jZMJbbjZa8J:t:rNg8J:ta8JahJbbbb9DENg8Jaga8JNaKEg8JNazIdbMUdbazaaa8JNazIdlMUdlaza8Ea8JNazIdwMUdwawcefhwasclfgscx9hmbkkaLcxfhLa8Acxfh8Aa8Vcifh8Va8Wcefg8Wam9hmbkcbhrinarhsdnaravarcdtfgPydbgzSmbinaPavazgscdtfgHydbgzBdbaHhPasaz9hmbkkaQarc8W2fgzc3fJbbjZJbbj:;aYasfRbbceGEg8JUdbazc8Sfa8JUdbaza8JUdxarcefgram9hmbkkaqcdGhvcbhsaDhPaQhzindnasaPydb9hmbdndnazcwfgHIdbg8Ja8JNazIdbggagNazclfgrIdbghahNMMgaJbbbb9BmbaHa8JJbbjZaa:r:vgaNUdbarahaaNUdbazagaaNg8JUdbxekaHa8JJbbbbNUdbarahJbbbbNUdbazagJbbbbNg8JUdba8JJbbjZavEh8Jkaza8JUdbkaPclfhPazczfhzadascefgs9hmbkcbhzaQhsindnazaDydbgPSmbasaQaPcltfgPydwBdwasaP8Pdb83dbkaDclfhDasczfhsadazcefgz9hmbkkdnakyd2gsTmbascdtakcxffc98fhzinazydbcbyd:0:2:cjbH:bjjjbbazc98fhzascufgsmbkkakc;Wbf8Kjjjjbk;:levucualcefgocdtaocFFFFi0Ecbyd:W:2:cjbHjjjjbbhoavavyd9GgrcdtfaoBdbavarcefBd9GabaoBdbcuadcdtadcFFFFi0Ecbyd:W:2:cjbHjjjjbbhoavavyd9GgrcdtfaoBdbavarcefBd9GabaoBdlabydbclfcbalcdtz:fjjjbhoadci9UhwdnadTmbdnaeTmbaehvadhrinaoaiavydbcdtfydbcdtfgDaDydbcefBdbavclfhvarcufgrmbxdkkadhraihvinaoavydbcdtfgDaDydbcefBdbavclfhvarcufgrmbkkdnalTmbcbhraohvinavydbhDavarBdbavclfhvaDarfhralcufglmbkkdnadci6mbabydlhrcbhlcdhvindndnaeTmbaiaealfgqydbcdtfhDaiaqcwfydbcdtfhdaiaqclfydbcdtfhqxekaialfgDcwfhdaDclfhqkadydbhdaqydbhqaoaDydbcdtfgDaDydbgDcefBdbaraDcdtfavc9:fBdbaoaqcdtfgDaDydbgDcefBdbaraDcdtfavcufBdbaoadcdtfgDaDydbgDcefBdbaraDcdtfavBdbalcxfhlavclfhvawcufgwmbkkabydbcbBdbk:SEvxui99duv99xu8Jjjjjbc;Wb9Rgw8Kjjjjbawcxfcbc;Kbz:fjjjb8AawcualcdtalcFFFFi0Ecbyd:W:2:cjbHjjjjbbgDBdxawceBd2adci9Uhqalcd4alfhkaoz:mjjjbhocehxinaxgmcethxamak6mbkawcuamcdtgxamcFFFFi0Ecbyd:W:2:cjbHjjjjbbgkBdzawcdBd2akcFeaxz:fjjjbhPavcd4hsdnalTmbamcufhzcbhHindndnaPcbaiaHas2cdtfgmydlgvavcjjjj94SEgxcH4ax7c:F:b:DD2cbamydbgOaOcjjjj94SEgxcH4ax7c;D;O:B8J27cbamydwgAaAcjjjj94SEgmcH4am7c:3F;N8N27azGgkcdtfgmydbgxcuSmbaA::hCav::hXaO::hQcehvinavhmdnaiaxas2cdtfgvIdbaQ9CmbavIdlaX9CmbavIdwaC9BmikamcefhvaPakamfazGgkcdtfgmydbgxcu9hmbkkamaHBdbaHhxkaDaHcdtfaxBdbaHcefgHal9hmbkkcbhkaPcbyd:0:2:cjbH:bjjjbbawceBd2aw9cb83ibawaeadaDalawcxfz:cjjjbcuaqcltadcFFFFd0Ecbyd:W:2:cjbHjjjjbbhLawcxfawyd2gKcdtfaLBdbawaKcefgOBd2dnadci6mbaehxaLhmaqhHindndnaeTmbaxcwfydbhzaxclfydbhvaxydbhPxekakcdfhzakcefhvakhPkJbbbbhQdnaiavas2cdtfgvIdbaiaPas2cdtfgPIdbgX:tgYaiazas2cdtfgzIdlaPIdlgC:tg8ANavIdlaC:tgCazIdbaX:tgEN:tgXaXNaCazIdwaPIdwg3:tg5NavIdwa3:tg3a8AN:tgCaCNa3aENaYa5N:tgYaYNMMg8AJbbbb9BmbJbbjZa8A:r:vhQkamcxfa8AJbbbb9CBdbamcwfaXaQNUdbamclfaYaQNUdbamaCaQNUdbaxcxfhxamczfhmakcifhkaHcufgHmbkkcbhmawcxfaOcdtfcuadcdtg8EadcFFFFi0Ecbyd:W:2:cjbHjjjjbbgvBdbawaKcdfg8FBd2dnadTmbavhxinaxamBdbaxclfhxadamcefgm9hmbkkdnalTmbcbhaawydlhhawydbhginaacdthmdnagaacefgacdtfydbgxagamfydbgmSmbaxam9RhAahamcdtfh8Jcbh8Kina8Ja8Kcdtfg8Lydbgmcd4gkci2g8MamciGcdtgxyd:e:G:cjbfhma8Maxydj:G:cjbfhxdnaeTmbaeamcdtfydbhmaeaxcdtfydbhxkdna8Kcefg8KaA9pmbaLakcltfhOaDamcdtfydbh8NaDaxcdtfydbhya8KhHina8JaHcdtfg8Pydbgmcd4gkci2gzamciGgPcdtgmyd:e:G:cjbfhxazamydj:G:cjbfhmdnaeTmbaeaxcdtfydbhxaeamcdtfydbhmkdndnaDamcdtfydba8NSmbaDaxcdtfydbay9hmekaOIdwaLakcltfgmIdwNaOIdbamIdbNaOIdlamIdlNMMao9ETmbaOydxamydx9hmbdna8LydbciGa8MfgxavaxcdtfgkydbgmSmbinakavamgxcdtfgPydbgmBdbaPhkaxam9hmbka8PydbciGhPkdnaPazfgkavakcdtfgPydbgmSmbinaPavamgkcdtfgzydbgmBdbazhPakam9hmbkkaxakSmbavakcdtfaxBdbkaHcefgHaA9hmbkka8KaA9hmbkkaaal9hmbkkdndndnadTmbcbhzinazhxdnazavazcdtfgHydbgmSmbaHhkinakavamgxcdtfgPydbgmBdbaPhkaxam9hmbkkaHaxBdbazcefgzad9hmbkcbh8Mabcbadcx2z:fjjjbh8Padcd9nmeavhAaeh8NcbhyinaLaycltfhkaeayci2g8JcdtfhDcbhxa8MhHina8PaAaxfydbcx2fhmdndnaeTmba8NaxfydbhzaDaxc:e:G:cjbfydbcdtfydbhOaDaxcj:G:cjbfydbcdtfydbhPxekaxc:e:G:cjbfydba8JfhOaxcj:G:cjbfydba8JfhPaHhzkamakIdbaiaPas2cdtfgPIdwaiazas2cdtfgzIdwgC:tgoaoNaPIdbazIdbgY:tgQaQNaPIdlazIdlg8A:tgXaXNMMaiaOas2cdtfgPIdwaC:tgCaCNaPIdbaY:tgYaYNaPIdla8A:tg8Aa8ANMMNgE:rg3J;As6nJbbjZaoaCNaQaYNaXa8ANMMJbbbbJbbjZa3:vaEJbbbb9BENgQ:lgoaoJbbjZ9EEgoaoJ7;A9s89NJ:L9t9s::MNJ;ob;jZMJbbjZao:t:rNgo:taoaQJbbbb9DENgoNamIdbMUdbamakIdlaoNamIdlMUdlamakIdwaoNamIdwMUdwaHcefhHaxclfgxcx9hmbkaAcxfhAa8Ncxfh8Na8Mcifh8MaycefgyaqSmdxbkkabcbadcx2z:fjjjb8Axekcbhxavhka8Phmindnaxakydb9hmbJbbbbhodnamcwfgPIdbgQaQNamIdbgXaXNamclfgzIdbgCaCNMMgYJbbbb9BmbJbbjZaY:r:vhokaPaQaoNUdbazaCaoNUdbamaXaoNUdbkakclfhkamcxfhmadaxcefgx9hmbkkdnarJbbbb9ETmbawcxfa8Fcdtfcuadcltg8Pa8EcFFFFi0Ecbyd:W:2:cjbHjjjjbbg8JBdbdndnar:ngo:lJbbb9p9DTmbao:Ohmxekcjjjj94hmkaKcifh8Famce9imbamcqamcq9iEh8Nadci6hLcbhAina8Jcba8Pz:fjjjbhPdnaLmbcbhDavhOinavaDcx2fhecbhxinabaOaxfydbgzcx2fgmIdwhoabaeaxcj:G:cjbfydbcdtfydbgHcx2fgkIdwhQamIdbhXakIdbhCamIdlhYakIdlh8AaPazcltfgmamIdxJbbjZMUdxamamIdbaCaX:taoaQNaXaCNaYa8ANMMgXaXNJbbbbaXJbbbb9EEgXNgCMUdbamamIdla8AaY:taXNgYMUdlamaQao:taXNgoamIdwMUdwaPaHcltfgmamIdxJbbjZMUdxamamIdbaC:tUdbamamIdlaY:tUdlamamIdwao:tUdwaxclfgxcx9hmbkaOcxfhOaDcefgDaq9hmbkkdnadTmbaraA:Z:tgoJbbjZaoJbbjZ9DEJbbbZNh8AcbhxavhkabhzaPhmindnaxakydb9hmbamcxfIdbgQJbbbb9ETmbJbbbbhodnamcwfIdba8AaQ:vgQNazcwfgPIdbMgXaXNamIdbaQNazIdbMgCaCNamclfIdbaQNazclfgHIdbMgQaQNMMgYJbbbb9BmbJbbjZaY:r:vhokaPaXaoNUdbaHaQaoNUdbazaCaoNUdbkakclfhkazcxfhzamczfhmadaxcefgx9hmbkkaAcefgAa8N9hmbkkdnadTmbcbhmabhxindnamavydbgkSmbaxabakcx2fgkydwBdwaxak8Pdb83dbkavclfhvaxcxfhxadamcefgm9hmbkkdna8FTmba8Fcdtawcxffc98fhminamydbcbyd:0:2:cjbH:bjjjbbamc98fhma8Fcufg8Fmbkkawc;Wbf8Kjjjjbk9teiucbcbyd:4:2:cjbgeabcifc98GfgbBd:4:2:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:4:2:cjbgeabcrfc94GfgbBd:4:2:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd:4:2:cjbge9Rcifc98GaefgbBd:4:2:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk9pee98abab:Igbabab:Ige:Iab9e9P9q;U;G9c:t;58::I9e8N8Es;O:h;a9w:;:G:Iae9e9c86v;H9t9v:LZ:Iab9e:b9ExpFF;F:;:I9ebbbbbb;WZ:G:G:G:2k0ed98ababab:Ige:Igdaeae:I:Iae9e:NS87:m:h;n;g8::I9et;N;k;I;5bI:;:G:Iadae9e:Y;79U:jzH:bZ:I9e93:S;l9u9v9v;f:;:G:Iab:G:G:2k:K8Flqud98zul988Jjjjjbc:Wl9Rgv8Kjjjjbcbhoadc99fcK9Tgrcbarcb9kEgwc9O2adfhDdnalcdtc:q:G:cjbfydbgqaicufgkfgdcb9imbawak9RhxdnadTmbaqaifgdceGhmawcdtaicdt9Rc:O:G:cjbfhradc9:GhPavc;adfhdcbhoin9ebbbbbbbbhs9ebbbbbbbbhzdnaxaofgHcb9imbarc98fydb:3hzkadaz85ibdnaHcu9imbarydb:3hskadcwfas85ibadczfhdarcwfhraPaocdfgo9hmbkamTmeaxaofhxkdndnaxcb9omb9ebbbbbbbbhzxekaxcdtyd:G:G:cjb:3hzkavc;adfaocitfaz85ibkaDc9OfhOcbhdaqcbaqcb9kEhmaic;:FFFrGhHaiceGhAaicitavc;adffc9WfhPinadhxdndnaice9omb9ebbbbbbbbhzxekcbhr9ebbbbbbbbhzdnakTmbaPhdabhoinaocwf8Ribad8Rib:Iao8Ribadcwf8Rib:Iaz:G:Ghzadc9WfhdaoczfhoaHarcdfgr9hmbkaATmekabarcitf8Ribavc;adfaxakfar9Rcitf8Rib:Iaz:Ghzkavaxcitfaz85ibaPcwfhPaxcefhdaxam9hmbkaic;:FFFrGhHaiceGhCc8VaD9RhXc8WaD9RhQavc;Gifc98fgLaqcdtfhKawcdtc:G:G:cjbfhwavc;adfc94fhYavc;Gifc9Wfh8Aavc9WfhEaDc9Nfh3aqhxdninavaxcitgdf8Ribhzdnaxce9imbcbhrdndnaxce9hmbaxhdxekaxceGhmaxc;:FFFrGhPaEadfhdcbhravc;Gifhoinaoaz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbaoclfadcwf8Ribas:Ggz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbad8Ribas:Ghzaocwfhoadc9WfhdaParcdfgr9hmbkamTmeaxar9Rhdkavc;Gifarcdtfaz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbavadcitfc94f8Ribas:GhzkazaOz:njjjbgz9ebbbbbb;aZ:I:C9ebbbbbba;a:Iaz:Ggzaz;8dg5:3:HhzdndndndndnaOce9ig8Embavc;Gifaxcdtfc98fgdadydbgdadaQ91gdaQt9RgoBdbaoaX91h8Fada5fh5xekaOmeavc;Gifaxcdtfc98fydbcL91h8Fka8Fce9imdxekcdh8Faz9ebbbbbb;GZ9Mmbcbh8Fxekcehodnaxce9imbcbhrcbhPdnaxceSmbaxceGhaaxc;:FFFrGhAcbhravc;GifhdcbhPinadydbhodndndndnaPTmbcFFFrhPxekaoTmecjjjwhPkadaPao9RBdbcbhPxekcehPkadclfgmydbhodndndndnaPmbcFFFrhPxekaoTmecjjjwhPkamaPao9RBdbcehPcbhoxekcbhPcehokadcwfhdaAarcdfgr9hmbkaaTmekavc;GifarcdtfgrydbhddndnaPTmbcFFFrhoxekcehoadTmecjjjwhokaraoad9RBdbcbhokdna8EmbcFFFihddndna3PdebdkcFFFehdkavc;Gifaxcdtfc98fgrarydbadGBdbka5cefh5a8Fcd9hmb9ebbbbbb;WZaz:Hhzcdh8Faombaz9ebbbbbb;WZaOz:njjjb:Hhzkdnaz9ebbbbbbbb9Imbdnaxaq9mmbaxaq9RgdciGhrcbhoaxhPdndnaqax9Rc980mbadc98Ghma8AaxcdtfhdcbhoaxhPinadydbadclfydbadcwfydbadcxfydbaoVVVVhoadc9WfhdaPc98fhPamc98fgmmbkarTmekaLaPcdtfhdinadydbaoVhoadc98fhdarcufgrmbkkaoTmbavc;Gifaxcdtfc98fhdinaxcufhxaOc9OfhOadydbhoadc98fhdaoTmbxlkkaKhdaxhPinaPcefhPadydbhoadc98fhdaoTmbkaYaiaxfcitfhminavc;adfaxaifgAcitfawaxcefgxcdtfydb:385ibdndnaice9omb9ebbbbbbbbhzxekcbhr9ebbbbbbbbhzdnakTmbamhdabhoinaocwf8Ribad8Rib:Iao8Ribadcwf8Rib:Iaz:G:Ghzadc9WfhdaoczfhoaHarcdfgr9hmbkaCTmekabarcitf8Ribavc;adfaAar9Rcitf8Rib:Iaz:Ghzkavaxcitfaz85ibamcwfhmaxaP9imbkaPhxxekkdndnazcKaD9Rz:njjjbgz9ebbbbbb9Wc9MTmbavc;Gifaxcdtfaz9ebbbbbb9W8::I;8dgd:39ebbbbbb9W;b:Iaz:G;8dBdbaxcefhxaDhOxekaz;8dhdkavc;GifaxcdtfadBdbkdnaxcb9imb9ebbbbbb;WZaOz:njjjbhzdndnaxceGTmbaxhoxekavaxcitfazavc;Gifaxcdtfydb:3:I85ibaxcufhoaz9ebbbbbb9W8::IhzkdnaxTmbaocefhraocdtavc;Giffc98fhdaocitavfc94fhoinaoaz9ebbbbbb9W8::Igsadydb:3:I85ibaocwfazadclfydb:3:I85ibadc94fhdaoc9Wfhoas9ebbbbbb9W8::Ihzarc9:fgrmbkkavaxcitfhHaxhdindndnaqaxadgi9RgAaqaA9iEgdcb9omb9ebbbbbbbbhzxekadcefgociGhrdndnadci9pmbcbhd9ebbbbbbbbhzxekcbhPcbaoc98G9Rhm9ebbbbbbbbhzcbhdinadc1:2:cjbf8RibaHadfgocKf8Rib:Iadcj:2:cjbf8Ribaoczf8Rib:Iadc;4:1:cjbf8Ribaocwf8Rib:Iadc;W:1:cjbf8Ribao8Rib:Iaz:G:G:G:GhzadcafhdamaPc98fgP9hmbkarTmecbaP9Rhdkadcithdinadc;W:1:cjbf8RibaHadf8Rib:Iaz:Ghzadcwfhdarcufgrmbkkavc:GefaAcitfaz85ibaHc94fhHaicufhdaicb9kmbkkdndndndndnalPleddblk9ebbbbbbbbhhdnaxce9imbaxhddnaxceGTmbavc:Gefaxcitfgdc94fgoao8Ribgzad8Ribgs:Ggg85ibadasazag:H:G85ibaxcufhdkaxceSmbadcdfhoadcitavc:Geffc9Wfhdinadad8Ribgsadcwfgr8RibggadczfgH8Ribg8J:Ggz:Gg8K85ibaHa8Jagaz:H:G85ibarazasa8K:H:G85ibadc9Wfhdaoc9:fgocd9kmbkaxceSmbaxcefhoaxcitavc:Geffc94fhdinadad8Ribgzadcwfgr8Ribgs:Ggg85ibarasazag:H:G85ibadc94fhdaocufgocd0mbkaxcefhoavc:Gefaxcitfhd9ebbbbbbbbhhinahad8Rib:Ghhadc94fhdaocufgocd0mbkkav8Ri:Gehza8Fmdaeaz85ibaeah85izaeav8Ri:Oe85iwxikdndnaxcb9omb9ebbbbbbbbhzxekdndnaxciGci9hmb9ebbbbbbbbhzaxhoxekaxcefciGhravc:Gefaxcitfhd9ebbbbbbbbhzaxhoinaocufhoazad8Rib:Ghzadc94fhdarcufgrmbkkaxci6mbaocefhraocitavc:Geffc9OfhdinazadcKf8Rib:Gadczf8Rib:Gadcwf8Rib:Gad8Rib:Ghzadc9Gfhdarc98fgrmbkkaeaz:Aaza8FE85ibxdkdndnaxcb9omb9ebbbbbbbbhzxekdndnaxciGci9hmb9ebbbbbbbbhzaxhoxekaxcefciGhravc:Gefaxcitfhd9ebbbbbbbbhzaxhoinaocufhoazad8Rib:Ghzadc94fhdarcufgrmbkkaxci6mbaocefhraocitavc:Geffc9OfhdinazadcKf8Rib:Gadczf8Rib:Gadcwf8Rib:Gad8Rib:Ghzadc9Gfhdarc98fgrmbkkaeaz:Aaza8FE85ibav8Ri:Geaz:Hhzcehddnaxce9imbaxciGhodnaxcufci6mbaxc;8FFFrGhHavc:Gefcafhdcbhrinazadc9Of8Rib:Gadc9Wf8Rib:Gadc94f8Rib:Gad8Rib:GhzadcafhdaHarclfgr9hmbkaoTmearcefhdkavc:Gefadcitfhdinazad8Rib:Ghzadcwfhdaocufgombkkaeaz:Aaza8FE85iwxekaeaz:A85ibaeah:A85izaeav8Ri:Oe:A85iwkavc:Wlf8Kjjjjba5crGk:ediiue98eu8Jjjjjbcz9Rgd8Kjjjjbdndnab:8gicFFFFrGglc;A:F:K;Ul0mbaeab:7gvav9e:d;i;j9T8W9F;KZ:I9ebbbbbbUJ:G9ebbbbbbU;d:Ggv9ebbb9q;7h;5:;:I:Gav9e9J9I8A9H:0z9r:::I:G85ibav;8dhlxekdnalcjjj;8r6mbaeabab:t:785ibcbhlxekadalalcL4c;Q9:fgocLt9R:::785iwadcwfadaocecbz:kjjjbhlad8Ribhvdnaicu9kmbaeav:A85ibcbal9Rhlxekaeav85ibkadczf8Kjjjjbalk;piiiue99e988Jjjjjbcz9Rge8Kjjjjbdndnab:8gdcFFFFrGgic;A:F:K;6i0mbJbbjZhlaicjjj;mi6meab:7z1jjjbhlxekdnaic;r:N;T:dl0mbdnaic;K:x;Bjl6mb9eKR9e9u;7hDn9eKR9e9u;7hD;aadcb9iEab:7:Gz1jjjb:mhlxdkab:7hvdnadcu9kmbav9eKR9e9u;7h;5Z:Gz:jjjjbhlxdk9eKR9e9u;7h;5Zav:Hz:jjjjbhlxekdnaic;v;J1:hl0mbdnaic;G;B:;:fl6mb9eKR9e9u;7hYn9eKR9e9u;7hY;aadcb9iEab:7:Gz1jjjbhlxdkdnadcu9kmb9e;sh8Zu98;zO;aab:7:Hz:jjjjbhlxdkab:79e;sh8Zu98;zO;a:Gz:jjjjbhlxekdnaicjjj;8r6mbabab:thlxekabaecwfz:ljjjbhiae8RiwhvdndndndnaiciGPlbedibkavz1jjjbhlxikav:Az:jjjjbhlxdkavz1jjjb:mhlxekavz:jjjjbhlkaeczf8Kjjjjbalk:Uebdndnaecjw9imbab9ebbbbbb;Gu:IhbdnaecFs9pmbaec:b94fhexdkab9ebbbbbb;Gu:IhbaecpLaecpL6Ec:c9Wfhexekaec:b949kmbab9ebbbbbb9Gi:Ihbdnaec:49W9nmbaec;jrfhexekab9ebbbbbb9Gi:Ihbaec;W9Oaec;W9O0EcMsfhekabaecFrf:T9c80:g:;:Ikk;mQdbcj:Gdk:WQebbbdbbbbbbbebbbibbblbbblbbbobbb:d;5:Ib9e9o9Ub;88PXb;r9x8Nb;D80;1b9I;B;ab88:z:vbc:qJb9J9r;:b:7;E:Rb:39H;fb869U8Kb;s9n9cb6o;GbD;Q8Ub3M;rb;R5;:b8P:X3b;O8::Nb;181:cb9e:78Ub:C;P:eb:08M9Wbc9:9Fb;w:r85b9t:d85b:C;085b:l9F:eby;5:9b;48F87b;EF:xbs:yvbH8V;Vbq9A:lb9T8F9Tb;p9:BbD;l8NbS9p:3b:E9MZbR;Q9Fb:68N91b;L;R;hb8997;Xb;385rbM9s:kb;79R;Qb8F:X9Fbw9D:nb8Wi9wb97;8Sb;W:R9Rba:8;pbB;0:Ab;J:P5b9E9H:rbwE;Mb:f:zWb:GC9Fb:nn9Obj;yFb8N79nboo8Xb;k9wXb;j:O7b97;I9Gb9R:m;abY;e9hb;n9N;dbD;O;Cb9z:dIb:l4;eb:M3:wb9e:V;DbY9x;rb:L8:vbvrFb8Z9:Zb;c8Y;Ob:y9p;Eb:7998Yb8M89;db8E9R;Vb:F;49Eb818F86bu;Y;kb;X:h5b98:qhbf8K98b;v9U;6b8WR93bX87Jb:1C;gb;dY:Db:T;e;cb8S9ncbxb9Db:g99Sb;JGRb:B;g:Ab8Z9Ibb:0;s98b:0:N:xb839v;vb;x8:;2b:JzKb9n4;8b9K:DIb9W;x:Rb9J98;4b96:W9xbLX;Nb;a69wb87;w;zb:N:eUb8K8J;lb;w:k93b9A9u8Jbb8F:5b;XqEbY;o;Fb:F8XFb9M8Efb:z9x9Hb:S;79hb9:u;ybgW:3b8Y;O:jb;M:;9Gb;V;e;nb2BDb9DZ;ubQ;E;xb9y87;Eb;E:BMb;sgyby:g;Ob;I9y9nb;g;k8Ybw;JQb;G99;lbL;a9qb;Z5:NbK;G9Bb8UA80b:dO9Ib:d9ieb;1:o9Bb:T:Wub8E;P;Yb9i9kJbz9N;tb:Q;D;yb:U9F9cbf9H;obqy:Kb;t:z:0bo:M;Yb9C93ub:J;c:db9H881b:k794b:V:m9Ab9V;x:9bR:M9Jb;0:;;lb:n:b;Vb8M;b9Nb9v;kTb;k;zBby:O;sb;c9H:nbO;j93bl8MCbOS:Bb;e9z;eb;i;f9eb9n:Y:rbbL;Zb;uJ:Tb8P6;Lbp;vzbb::;8b8EN;mb9W;o;UbA8:;1b;S;Xjb:Z;N;db;h;4yb:tvNb;bG8:b8UD:ZbkT;Zb1O:Cb:Ra97b8U:1:Fb9hM;cb978Y8Vbx9v9TbV:N:qb9R;N8Fb8X;l:wb95Q9kbc95;Ib;0;F:jb;ON:xb;I;M:eb:z8X:xb1;T9Rb9F9FBb:7pPb9i:A:0b9N:K2bGV9cb:n9D8Yb:FX:4b:8;LDb:n8X8Lb;3t85b8Wv3bmxeb0w9Ob8S;U9yb9h:Q:qbt;Ndb:9;w8Kb;399:Mb9U9iVb:FQ;Vb:oN:Mb:0:r;2b;r9t9rb;pq;Yba:y8Zb;109:b:Y9J9Ob;D8:9Fbn9Dib:f:jub9v9s8Pb839K;ab9T;yzb8Y9i8Yb9B9m91b9oG;ubT9u9UbkD;bbI;19PbC9M;vb8Nr:Db9Dl9qb:087;Bb;Q4;fb:h;5Lb69R99b58N:6b:w9P8Pb;g;m:Sb:TC9ub:q;Ifb1;z:jb8SV9qbl:K::b93rNb;Z8W9Wbb;88Nb;QG:Ob9M;c6b9K;G89b:x;D:db:JZ:xbJNpbm:g:mb8Xc;EbM85:Db;D9W:mbL:3;Nbw;F87bX838Rb9Cj:Gb9Aj:tbzHMbs;O;yb2j:Vb;BF0bU:qsb9zK4b9I:LXb9H;l:7b;h:j:5bzn:9b;s;Ylb6918Nb;R:2;2b;Bg:7bqC:Qb:j8M8Vb9K:d4bD878ZbPN8Ab9r86:Qb5:J;cb:V;T:Ub9C8MOb9T;c9nbR96:Cb;a9w:xbiZ:dbD;W;2b8Rn:mb9T8X:zb85:0rbxaXb;y;d9Bb;1M;eb;g:T0b9o;k:Lb:N83;nb;M:PBb:RMNb;D9c9ObY9J;Eb4:m;Vb9O:l9sb;8;B83b:U:H:Rb;FX8Xbb:U:Hbx;7;Ab9K9n9Mb;Tv:3b8PW8Wb9x9w:;b9hF86bf;5:5b91::;Zby:t;Fb:Rj8Wb9M:m;2bl;lXb;6gob;z;K5b89:Z:Kb9xE:pbB;nDb9o9c;PbA:::Kb8Z8J:1b;W:Q8Ab9pW:Ob;s;b:LbkZsb9B94;nb8J;54b97:llb:jLVb;g:M9tb9V9U;Ib;V;Rbb:B9k9yb;e;A:3b:Q9M:6b4;p;pb;rd5b:X;XRb:m:z;bb;d:T93b:g9i;Ab;39D:Gb;gj;0b:S;W8Vb;D;S:AbZ9C:8b;q;E9Tb:q;h8FbI;B:2b:J8L86bb:V:Ab:T9t:tb:29xlb8PR:0b0j9:b;Ar:Nb4:QPb979z:HbQOIb;C:3Rb;6;Lpb:j;B;:b:j::pb;K42bo:P;8b8:j9Wb:f9UXbp:hFby8:rb9H9N8ZbIK:gb9n:9;Qb:Z;N:Vb:p9T9Ub:v9N85b8X:;9Bb:e;x9ib8W;FQb;hRJb8L9H81b;j9W;ob8W;l:4b:;2pb:Kb:Ibv2;Kb9A;D:Gbh9V9hb9IO;sb:59C:eb9W9H6b9R9w;Gb:z9seb9q9v83b8E;v:3b8Z;X;ebA9U9Fb9D8W;Kb:f8U:Pb5:Y;db:H8YBbw:3:Kb;Q:X;ubQ;3hb:p9P;Kb8NF93bxijb:nnRb9p;n:Gba:L:zb:Z:I;tb8V9Dqb:0;59cbH;A;lb99::;qb:B;B;bb:RL:9b;k:I:bbwf9Cb8U9vLb8Nb9vbuC;Wb;Hr:gbCk9Kb:wc:nb:h::;Eb;ApIb9R8L:2b97:j80bv;Z;:b:5:;:Eb9Of9pb9kI:Ob9p;e9AbR;4:8b;x9A:yb;0;h:vbm9n:nba86:Mb:K9x9FbCZ:XbjU:vb;maebG;D:gb;j;E:2b:;9G;1b9nWHber9Rb:m:W:Sb:Y;a;qb9r9v9ib8E;7Pb:vV;db:Jo87b;an81bo;C97b;GT;mb9o8P;6b;w;k;ib;O;Zcb989K;Eb:B9K;yb;z::8Xb:K:x;db939y;ub9P;J;fb;W;AAb:68688bSKSb9v919Fb;s:9;1b9UM;gb:S8U9DbP9e;Tb38:9cb9H;e:hb8Pp;Pb;N;w;Zbg98;kb9V:r81bw;G;fbF;x:nb9Uf;Ib:Wp;gb:tw;bb989Dtb9R:T:Yb;n9U:Db8:V97b;gHfb;3;p:Pb8P7;Fb:1;j:6b:3b9rb;I:Ymbt:68Kb;L999Gbt;y:kbmX8Sb:bKxb9:9MNbe8PQb:F964bpp::b9wT;Vb;z9:Bb;S;zAb:l:6:5b;e:x;8b8X:O8Nb;X9U;dbN;fBb;y:O9wb:0:O:1b;p;mPbO:jRb9V9x80b8S9w:jb:z;o;Jb;wa:5b9R9E:Qb8:I:CbH9F;mbpk9kb;H;0;7b:o879Tb;I:g8Sb;P;u:eb;8:0:Pb;V;U;rb8U81;jb8V859HbUh9ebE;z;ib:b;8qb;79kfb8V3;yb9t:0:eb9o:z:mb9ug;mbI9v;Cb;a;g;wbkY:wb8A9W:4b9P:v9Kb8M9A9GbZ9s;UbuHsb;0:1Hb;8;l;1b80:8Rb80:8;Ub;O9D;mb;D9E9Gb9N:o:BbM8Z;Vb;jL:4b9H9y:Bb;H9x:8b9r:d;gb;y8:zb;DG9ibR3;Db:VK:Hbh8SSb9z;Z;xb;z96:yb:E9u;ab9p:g;6b9wo;8b;L95:Ub:jgBbU:Tgb9N:t;Cb9v;O:Qb:c8MUb;k;N:Bb9rm:Kb:z8Z:Xb:P;xPb9Pv9ibW:Y;Wbu1:Nb19m:xb;5;rBbhM:Zb97:c9kb:y;phbn:F;Cb;C9h9vb;Ht86b9N;R9cb;::D;Fb9E;u9Fb979N:Kb:6:S96b9v;2:Ib8R18Jbc:69vb9z9UwbhI:gb859h:db:j;J;Mb;L:E;ub6;7nbF9w;Pb3s;kb;f9z:kbN;68Rb;t;b;fbs;f;pb;B9A:Ub9h;f:gb:fJ9Ibh:g87b8S95Nbz9H:hbI9m97bj8S8AbJ:;Ob18M:qb9488:jb:O;e;Kb;L;B97b;e86;cb8M;0;Qb;39N:kbmM:;bW:J8Rb89:t:Xb:998kb:K9r;Cb8N;D9Jb9P;H;Db:ANYb:O8P:vb9O;oybD;T:0b9e:Fab9o:y;kb9W:c9Jb9:988Jbs:58Yb:N;1:obC9w;Nbh;Xwb:1:DIb9V9:9nb:LY9rb:1;5:Rb:c;F;wb:w;D9HbQBdb;e86:Fb:d:I:HbV;T9Tb85:n96b:c:4:Pb9R8Y9CbS8N9Bbb80;Tb;sb93b;8;09vbe9z9nb;GGjbbbbbbbbbbbbn;7h;5ZbbbbR9et8:bbbj:yS;488bbb9G9r;m9487bbbj:dE;W85bbbna8L96Ubbbjg:c;JBbbbb5;Z9P81bc:W:2dkxebbbdbbbn:Bbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,a=WebAssembly.instantiate(i(s),{}).then(function(l){t=l.instance,t.exports.__wasm_call_ctors()});function i(l){for(var d=new Uint8Array(l.length),p=0;p<l.length;++p){var f=l.charCodeAt(p);d[p]=f>96?f-97:f>64?f-39:f+4}for(var u=0,p=0;p<l.length;++p)d[u++]=d[p]<60?e[d[p]]:(d[p]-60)*64+d[++p];return d.buffer.slice(0,u)}function n(l){if(!l)throw new Error("Assertion failed")}function r(l){return new Uint8Array(l.buffer,l.byteOffset,l.byteLength)}function o(l,d,p,f,u,b,m,g,x,S){var y=t.exports.sbrk,w=y(d*16),M=l?y(l.byteLength):0,v=y(p.byteLength),_=y(b.byteLength),R=y(g.byteLength),E=new Uint8Array(t.exports.memory.buffer);l&&E.set(r(l),M),E.set(r(p),v),E.set(r(b),_),E.set(r(g),R),t.exports.meshopt_generateTangents(w,M,d,v,f,u*4,_,m*4,R,x*4,S),E=new Uint8Array(t.exports.memory.buffer);var k=new Float32Array(E.buffer,w,d*4).slice();return y(w-y(0)),k}function c(l,d,p,f,u,b,m){var g=t.exports.sbrk,x=g(d*12),S=l?g(l.byteLength):0,y=g(p.byteLength),w=new Uint8Array(t.exports.memory.buffer);l&&w.set(r(l),S),w.set(r(p),y),t.exports.meshopt_generateNormals(x,S,d,y,f,u*4,b,m),w=new Uint8Array(t.exports.memory.buffer);var M=new Float32Array(w.buffer,x,d*3).slice();return g(x-g(0)),M}var h={Compatible:1,ZeroFallback:2};return{ready:a,supported:!0,generateTangents:function(l,d,p,f,u,b,m,g){n(l===null||l instanceof Uint32Array||l instanceof Int32Array||l instanceof Uint16Array||l instanceof Int16Array),n(l===null||l.length%3==0),n(d instanceof Float32Array),n(d.length%p==0),n(p>=3),n(f instanceof Float32Array),n(f.length%u==0),n(u>=3),n(b instanceof Float32Array),n(b.length%m==0),n(m>=2),n(d.length/p==f.length/u),n(d.length/p==b.length/m),n(l!==null||d.length/p%3==0);for(var x=0,S=0;S<(g?g.length:0);++S)n(g[S]in h),x|=h[g[S]];var y=d.length/p,w=l?l.length:y,M=l===null||l.BYTES_PER_ELEMENT==4?l:new Uint32Array(l);return o(M,w,d,y,p,f,u,b,m,x)},generateNormals:function(l,d,p,f,u){n(l===null||l instanceof Uint32Array||l instanceof Int32Array||l instanceof Uint16Array||l instanceof Int16Array),n(l===null||l.length%3==0),n(d instanceof Float32Array),n(d.length%p==0),n(p>=3),n(l!==null||d.length/p%3==0),n(f>=0&&f<=Math.PI),u=u||0;var b=d.length/p,m=l?l.length:b,g=l===null||l.BYTES_PER_ELEMENT==4?l:new Uint32Array(l);return c(g,m,d,b,p,f,u)}}})();var Dn=new URL("./assets/",document.baseURI).href;async function Fh(s,e){await jo.ready;let[t,a]=await Promise.all([fetch(Dn+s+".json").then(r=>r.json()),fetch(Dn+s+".bin").then(r=>r.arrayBuffer())]);e?.();let i=new Uint8Array(a),n={};for(let r of t){let o=new at,c=l=>{let d=new Uint8Array(r.nv*l.s);return jo.decodeVertexBuffer(d,r.nv,l.s,i.subarray(l.o,l.o+l.l)),d.buffer};for(let l in r.attrs){let d=r.attrs[l],p=c(d);if(d.t==="i16"){let f=new Uint16Array(p),u=new Float32Array(r.nv*3);for(let b=0;b<r.nv;b++)for(let m=0;m<3;m++)u[b*3+m]=f[b*4+m]/65535*r.sc+r.lo[m];o.setAttribute("position",new Ge(u,3))}else d.t==="i16n"?o.setAttribute("normal",new wi(new Gi(new Int16Array(p),4),3,0,!0)):d.t==="u16n"?o.setAttribute(l,new Ge(new Uint16Array(p),2,!0)):d.t==="u8n"?o.setAttribute(l,new Ge(new Uint8Array(p),4,!0)):d.t==="u8"?o.setAttribute(l,new Ge(new Uint8Array(p),4)):o.setAttribute(l,new Ge(new Float32Array(p),d.s/4))}let h=new Uint8Array(r.nt*3*r.ix.s);jo.decodeIndexBuffer(h,r.nt*3,r.ix.s,i.subarray(r.ix.o,r.ix.o+r.ix.l)),o.setIndex(new Ge(r.ix.s===2?new Uint16Array(h.buffer):new Uint32Array(h.buffer),1)),o.computeBoundingSphere(),o.computeBoundingBox(),n[r.name]={g:o,...r}}return n}async function Ho(s,{srgb:e=!1,repeat:t=!0,aniso:a=4,flip:i=!0,mip:n=!0}={}){let r=await fetch(Dn+s).then(h=>h.blob()),o;try{o=await createImageBitmap(r,{imageOrientation:i?"flipY":"none",premultiplyAlpha:"none",colorSpaceConversion:"none"})}catch{o=null}let c=o?new Lt(o):await new ds().loadAsync(Dn+s);return o?c.flipY=!1:c.flipY=i,c.colorSpace=e?Kt:ja,c.wrapS=c.wrapT=t?hi:Sa,c.anisotropy=a,c.generateMipmaps=n,c.minFilter=n?Ba:St,c.needsUpdate=!0,c}var Go=s=>fetch(Dn+s).then(e=>e.json()),zh=s=>fetch(Dn+s).then(e=>e.arrayBuffer());var h0=["pave","ashlar","limestone","rock","sand","mosaic","medallion","bronze","trim","panel"];async function sf(s){let e=0,t=40,a=()=>s?.(Math.min(1,++e/t)),i={},n={},r=[];for(let f of h0)i[f]={},r.push(Ho(`tex/${f}_a.webp`,{srgb:!0,aniso:6}).then(u=>{i[f].a=u,a()}),Ho(`tex/${f}_n.jpg`,{aniso:6}).then(u=>{i[f].n=u,a()}));for(let f=0;f<6;f++){n[f]={};for(let u of"ab")r.push(Ho(`tex/lm${f}${u}.webp`,{repeat:!1,flip:!1,aniso:2,mip:f<5}).then(b=>{n[f][u]=b,a()}))}let o,c,h,l,d,p;return r.push(Fh("world").then(f=>{o=f,a()}),Fh("chars").then(f=>{c=f,a()}).catch(()=>{c=null}),Go("layout.json").then(f=>{h=f,a()}),Go("chars_meta.json").then(f=>{r.meta=f,a()}).catch(()=>{}),Go("nav.json").then(f=>l=f),zh("nav_h.bin").then(f=>d=new Int16Array(f)),zh("nav_k.bin").then(f=>p=new Uint8Array(f))),await Promise.all(r),{T:i,LM:n,M:o,C:c,CM:r.meta,L:h,nav:{...l,h:d,k:p}}}var l0=s=>s>-17.4?0:s>-42?1:s>-69.5?2:3,Vo=class{constructor(e,t){let{T:a,LM:i,M:n,L:r}=this.A=e;this.pipe=t;let o=this.O=t.opaque,c=t.casters;this.L=r,Le.tProbeA.value=i[5].a,Le.tProbeB.value=i[5].b,this.shadowMat=new Ce({vertexShader:Pe+"varying float z;void main(){vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);z=p.z/p.w*.5+.5;gl_Position=p;}",fragmentShader:"precision highp float;varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}",side:ut});for(let M in n){let v=n[M];if(v.kind!=="world")continue;let _=new Ie(v.g,nf(a[v.mat],i[v.area],v.area,{ns:{trim:1.25,panel:1.3,sand:.8,rock:.72}[v.mat]??1,macro:{mosaic:.15,medallion:0,trim:.25,panel:.2}[v.mat]??.5,rock:v.mat==="rock"}));_.matrixAutoUpdate=!1,_.name=M,o.add(af(_))}let h=this.mats={conch:lt({rough:.4,iri:.14,spec:1.1,trans:.22}),door:lt({rough:.4,iri:.18,spec:1.2,trans:.3,detail:a.limestone.n,ds:1.1}),shell:lt({rough:.38,iri:.42,spec:1,trans:.25,tint:new O(.88,.86,.84)}),nacre:lt({rough:.22,iri:1,spec:1.6,trans:.2}),coral:lt({rough:.55,trans:.45,detail:a.limestone.n,ds:1.6}),flower:lt({rough:.5,trans:.9,flower:!0}),grass:lt({rough:.5,trans:.9,sway:.05}),kelp:lt({rough:.45,trans:1,sway:.1}),stone:lt({rough:.82,spec:.6,tint:new O(.66,.62,.56),detail:a.limestone.n,da:a.limestone.a,ds:.9}),bronze:lt({rough:.38,metal:.85,spec:1.7,tint:new O(1.22,.98,.7),detail:a.bronze.n,ds:1.3}),wood:lt({rough:.72,detail:a.limestone.n,ds:.8,attr:"uniform float uTop;",hook:"p.y=min(p.y,uTop);",u:{uTop:{value:9}}}),crab:lt({rough:.3,spec:1.2,trans:.3,crab:!0,nosee:!0}),scal:lt({rough:.44,spec:1,trans:.25,iri:.1,nosee:!0})},l=M=>M.startsWith("stag")||M.startsWith("fan")||M.startsWith("plate")?h.coral:M.startsWith("flower")?h.flower:M.startsWith("grass")?h.grass:M.startsWith("kelp")?h.kelp:M==="nautilus"?h.conch:M.startsWith("scal")?h.scal:h.shell,d={};for(let M of r.decor)(d[M[0]+"|"+(Math.abs(M[1])>13.3||M[3]>19.5?"o"+Math.sign(M[1])+Math.floor(M[3]/40):l0(M[3]))]??=[]).push(M);this.lods=[],this.flowers=[];let p=new kt,f=new O(0,1,0),u=new Ae;for(let M in d){let v=M.split("|")[0],_=d[M],R=n["p_"+v].g.clone(),E=new Et(R,l(v),_.length);_.forEach((N,I)=>E.setMatrixAt(I,u.compose(new O(N[1],N[2],N[3]),p.setFromAxisAngle(f,N[4]),new O(N[5],N[5],N[5])))),E.computeBoundingSphere(),E.name=M,o.add(E);let k=n["p_"+v+"_lo"];if(k){let N=new Et(k.g.clone(),E.material,_.length);N.boundingSphere=E.boundingSphere,N.name=M+"~",o.add(N);let I=_.map((P,F)=>{let L=new Ae;return E.getMatrixAt(F,L),L});this.lods.push({a:_,ms:I,im:E,lo:N,key:-1})}if(v.startsWith("flower")){let N=this.lods[this.lods.length-1],I=N.op=new Float32Array(_.length).fill(.24);for(let P of[R,N.lo.geometry])P.setAttribute("open",new ht(new Float32Array(_.length).fill(.24),1).setUsage(ga));_.forEach((P,F)=>this.flowers.push({x:P[1],y:P[2],z:P[3],g:P[6],v:.24,t:.24,set:L=>{I[F]=L,N.dirty=!0}}))}}let b=(M,v,_=!0)=>{let R=new Ie(n["p_"+M].g,v);if(o.add(R),_){let E=new Ie(R.geometry,this.shadowMat);E.matrixAutoUpdate=!1,R.userData.sh=E,c.add(E)}return R};this.add=b,this.valves={};for(let M in r.valves){let v=r.valves[M],_=b("valve",h.bronze);if(_.position.set(v.p[0],v.p[1]+(v.wall?0:.98),v.p[2]),_.rotation.y=v.yaw,v.wall)_.translateZ(.45);else{let R=b("post",h.stone,!1);R.position.set(...v.p),R.rotation.y=v.yaw,_.translateZ(.42)}_.userData.base=v.yaw,_.rotation.order="YXZ",this.valves[M]=_}this.sluice=b("sluice",h.wood,!1),this.sluice.position.set(-8,2.28,-4.3),this.sluice.rotation.y=Math.PI;let m=r.wheel;this.wheel=b("wheel",h.bronze,!1),this.wheel.position.set(...m.p),this.shells=r.shells.map((M,v)=>{let _=b("shell",h.shell,!1);return _.scale.setScalar(M.r),_.position.set(M.p[0],r.pools.moat.bottom+.28,M.p[1]),_.rotation.set(.08*(v-1),[.4,-2.6,.9][v],.1*(v%2?1:-1)),_}),this.raft=b("raft",h.shell,!1),this.raft.scale.setScalar(r.raft.r),this.raft.position.set(r.raft.sleep[0],r.pools.deep.bottom+.35,r.raft.sleep[1]),this.buckets=r.buckets.map(M=>{let v=b("bucket",h.bronze,!1);v.position.set(M[0],1.55,M[1]);let _=v.userData.chain=new Lh(M[0],M[1],5.75,h.bronze);return o.add(_.m),b("pulley",h.bronze,!1).position.set(M[0],5.75,M[1]-.19),v}),this.blades=[];let g=r.door;for(let M=0;M<g.blades;M++){let v=b("blade",h.door,!1),_=M/(g.blades-1)*2-1;v.position.set(g.p[0],g.p[1]+g.hinge,g.p[2]-.6+M%2*.05-Math.abs(_)*.02),v.userData.u=_,this.blades.push(v)}this.setDoor(0),this.springs=r.springs.map((M,v)=>{let _=b("conch",h.conch,!1),R=r.falls["s"+(v+1)],E=O,k=new E(R.v[0],0,R.v[2]).normalize(),N=k.clone().multiplyScalar(Math.cos(.42)).add(new E(0,Math.sin(.42),0)),I=new E(0,1,0).cross(k).normalize(),P=N.clone().cross(I),F=.46,L=I.clone().multiplyScalar(Math.cos(F)).addScaledVector(P,-Math.sin(F)),z=N.clone().cross(L);return _.quaternion.setFromRotationMatrix(new Ae().makeBasis(L,z,N)),_.scale.setScalar(.8),_.position.set(...R.p).sub(new E(.05,.47,.06).multiplyScalar(.8).applyQuaternion(_.quaternion)),_.userData.c=_.position.clone(),_}),this.springBase=r.springs.map((M,v)=>{let _=b("cradle",h.stone,!1),R=this.springs[v].position;return _.position.set(R.x,M.p[1]-.02,R.z),_.scale.set(1,1.24,1),_});let x=r.oyster.p;this.oyBot=b("oysterbot",h.nacre,!1),this.oyBot.position.set(x[0],x[1]+1.34,x[2]),this.oyTop=b("oystertop",h.nacre,!1),this.oyTop.position.set(x[0],x[1]+1.34,x[2]-1.7),this.oyTop.geometry=this.oyTop.geometry.clone().translate(0,0,1.7),this.cushion=b("cushion",h.flower===null?h.coral:lt({rough:.5,trans:.6}),!1),this.cushion.position.copy(this.oyBot.position);{let M=new os(1.42,1.42,.62,56,1,!0),v=M.attributes.position.count;M.setAttribute("color",new Qe(Array.from({length:v},()=>[.2,.085,.16,1]).flat(),4)),this.oyIn=new Ie(M,lt({rough:.5,trans:.3,side:2})),this.oyIn.position.set(x[0],x[1]+1.34,x[2]),o.add(this.oyIn)}let S=b("cradle",h.stone,!1);S.position.set(x[0],x[1]+.36,x[2]),S.scale.set(2.1,.5,2.1);{let M=new Et(Uh(.075),h.stone,3),v=new Ae;M.frustumCulled=!1,[-1,0,1].forEach((_,R)=>M.setMatrixAt(R,v.makeTranslation(r.altar.p[0]+_*.78,7.768,r.altar.p[2]))),o.add(M)}this.tray=b("tray",h.shell,!1),this.tray.visible=!1,this.crown=b("crown",lt({rough:.26,metal:.28,spec:1.7,iri:.3,trans:.3,glow:.14,wide:!0,nosee:!0}),!1),this.crown.visible=!1,this.bigPearl=new Ie(new ta(.62,48,32),Nn({lamp:0,hue:.1})),this.bigPearl.position.set(x[0],x[1]+1.84,x[2]),o.add(this.bigPearl),this.treasures=r.treasures.map(M=>{let v=b({conch:"conchblue",coral:"coraltreasure",star:"star"}[M.id],M.id==="coral"?lt({rough:.42,spec:1.1,trans:.5,glow:.16,wide:!0,nosee:!0}):M.id==="star"?lt({rough:.3,metal:.15,spec:1.6,trans:.4,glow:.22,wide:!0,nosee:!0}):lt({rough:.22,spec:1.6,iri:.55,trans:.4,glow:.12,wide:!0,nosee:!0}));return v.scale.setScalar({conch:.24,coral:.55,star:.3}[M.id]),v.userData={...v.userData,id:M.id,s:v.scale.x,home:M.p},v.visible=!1,v}),this.stands=r.treasures.map(M=>{let v=b("tray",h.shell);return v.position.set(M.p[0],M.p[1]+.118,M.p[2]),v.scale.setScalar(.001),v.visible=!1,v}),this.standFx=d0(r.treasures.map(M=>[M.p[0],M.p[1]+.016,M.p[2],1.05])),t.trans.add(this.standFx),this.standSh=new Et(new fa(2.4,2.4).rotateX(-Math.PI/2),Bo(.92,.92,.66,0),3),this.standSh.frustumCulled=!1,this.standSh.renderOrder=1,t.trans.add(this.standSh);{b("sill",h.stone,!1).position.set(r.door.p[0],r.door.p[1],-41.12),b("coping",h.stone,!1).position.set(-5.6,.806,-56);let _=b("spout",h.stone,!1),R=r.pools.spring;_.position.set(R.c[0],1.8,R.c[1]-R.r),_.rotation.y=Math.PI}let y=(M,v,_)=>{let R=M.clone(),E=new Float32Array(_);R.setAttribute("glow",new ht(E,1).setUsage(ga));let k=new Et(R,v,_);return k.frustumCulled=!1,o.add(k),k.userData.gl=E,k},w=new ta(1,24,16);this.lampM=Nn({lamp:1}),this.lamps=y(w,this.lampM,r.lamps.length),r.lamps.forEach((M,v)=>this.lamps.setMatrixAt(v,u.makeScale(M.r,M.r,M.r).setPosition(...M.p))),this.lampK=r.lamps.map(()=>0),this.halo=f0(r.lamps.map(M=>[...M.p,M.r*7]),t.uScene),t.trans.add(this.halo),this.pearls=y(w,Nn({hue:.2}),r.pearls.length+r.floatpearls.length),this.crabs=[]}lod(e){for(let t of this.lods){let a=0,i=0,n=0,r=t.a.map((o,c)=>{let h=Math.hypot(o[1]-e.x,o[2]-e.y,o[3]-e.z)/Math.max(o[5],.4)<(t.near?.[c]?14.5:12);return h&&(n+=2**(c%30)),h});if(n===t.key){t.dirty&&this.opens(t);continue}t.key=n,t.near=r,r.forEach((o,c)=>o?t.im.setMatrixAt(a++,t.ms[c]):t.lo.setMatrixAt(i++,t.ms[c])),t.im.count=a,t.lo.count=i,t.im.visible=a>0,t.lo.visible=i>0,t.im.instanceMatrix.needsUpdate=t.lo.instanceMatrix.needsUpdate=!0,t.op&&this.opens(t)}}opens(e){let t=e.im.geometry.attributes.open,a=e.lo.geometry.attributes.open,i=0,n=0;e.near.forEach((r,o)=>r?t.array[i++]=e.op[o]:a.array[n++]=e.op[o]),t.needsUpdate=a.needsUpdate=!0,e.dirty=!1}setDoor(e){for(let t of this.blades){let a=t.userData.u,i=-a*1.12,n=-(Math.sign(a)||1)*(1.62-Math.abs(a)*.05);t.rotation.z=i+(n-i)*e,t.position.y=this.L.door.p[1]+this.L.door.hinge-e*.32}}setLamp(e,t){this.lampK[e]=t,this.lamps.userData.gl[e]=t,this.lamps.geometry.attributes.glow.needsUpdate=!0,this.halo.userData.k[e]=t,this.halo.geometry.attributes.k.needsUpdate=!0}};function Uh(s=1,e=[1,1,1,1]){let t=new cs([[0,.016],[.5,.016],[.95,.012],[1,.004],[1.03,-.012],[1.03,-.04]].map(i=>new xe(i[0]*s,i[1])).reverse(),40),a=t.attributes.position.count;return t.setAttribute("color",new Qe(Array.from({length:a*4},(i,n)=>e[n&3]),4)),t}var Lh=class{constructor(e,t,a,i){let n=new hs(.055,.016,6,12).scale(1,1.5,1),r=n.attributes.position.count;n.setAttribute("color",new Qe(Array.from({length:r*4},(o,c)=>[.72,.64,.44,1][c%4]),4)),this.x=e,this.z=t,this.top=a,this.P=.125,this.N=58,this.m=new Et(n,i,this.N),this.m.frustumCulled=!1,this.last=-9,this.set(2.4,0)}set(e,t){if(Math.abs(e-this.last)<5e-4&&!t&&!this.w)return;this.last=e,this.w=t;let a=new Ae,i=new kt,n=new Ut,r=.19,o=this.top-e,c=new O(1,1,1),h=new O;for(let l=0;l<this.N;l++){let d=l*this.P,p=0;if(d<o)h.set(this.x+t*(1-d/o),e+d,this.z);else if(d<o+r*Math.PI/2)p=(d-o)/r,h.set(this.x,this.top+r*Math.sin(p),this.z-r+r*Math.cos(p));else{p=Math.PI/2;let f=d-o-r*Math.PI/2;h.set(this.x,this.top+r,this.z-r-f),c.setScalar(f>.92?1e-4:1)}n.set(-p,l%2*Math.PI/2,0,"XYZ"),this.m.setMatrixAt(l,a.compose(h,i.setFromEuler(n),c))}this.m.instanceMatrix.needsUpdate=!0}};function d0(s){let e=s.length,t=new Qt;t.setAttribute("position",new Ge(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3)),t.setIndex([0,1,2,0,2,3]),t.setAttribute("a",new ht(Float32Array.from(s.flat()),4));let a=new Float32Array(e);t.setAttribute("k",new ht(a,1).setUsage(ga)),t.instanceCount=e;let i=new Ce({uniforms:rt({}),transparent:!0,depthWrite:!1,blending:aa,side:ut,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:Pe+"attribute vec4 a;attribute float k;varying vec2 q;varying float vk;void main(){q=position.xz;vk=k;gl_Position=k>.01?projectionMatrix*viewMatrix*vec4(a.xyz+position*a.w,1.):vec4(2.,2.,2.,1.);}",fragmentShader:Pe+"varying vec2 q;varying float vk;void main(){float r=length(q);if(r>1.)discard;float e=.5+.5*sin(uTime*1.8);float an=atan(q.y,q.x);float ring=exp(-pow((r-.72-.02*e)/.030,2.))*(.75+.25*cos(an*24.+uTime*.7));float o=exp(-pow((r-.86-.02*e)/.012,2.))*.55;float gl=pow(1.-r,1.6)*.55;gl_FragColor=vec4(uLampCol*(ring+o+gl)*vk*(.30+.10*e),1.);}"}),n=new Ie(t,i);return n.frustumCulled=!1,n.renderOrder=24,n.userData.k=a,n}function f0(s,e){let t=s.length,a=new Qt;a.setAttribute("position",new Ge(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]),a.setAttribute("a",new ht(Float32Array.from(s.flat()),4));let i=new Float32Array(t);a.setAttribute("k",new ht(i,1).setUsage(ga)),a.instanceCount=t;let n=new Ce({uniforms:rt(e),transparent:!0,depthWrite:!1,depthTest:!1,blending:aa,vertexShader:Pe+"attribute vec4 a;attribute float k;varying vec2 q;varying float vk,vz;void main(){q=position.xy;vk=k*(.94+.06*sin(uTime*2.+a.x*3.));vec4 v=viewMatrix*vec4(a.xyz,1.);v.xy+=q*a.w;vz=-v.z;gl_Position=k>.01?projectionMatrix*v:vec4(2.,2.,2.,1.);}",fragmentShader:Pe+"uniform sampler2D tDepth;uniform vec2 uRes,uNF;varying vec2 q;varying float vk,vz;void main(){float r=length(q);if(r>1.)discard;float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float s=smoothstep(-.6,.5,zv-vz);float f=pow(1.-r,2.6);gl_FragColor=vec4(uLampCol*f*vk*s*.24,1.);}"}),r=new Ie(a,n);return r.frustumCulled=!1,r.renderOrder=25,r.userData.k=i,r}var Wo={value:[0,1,2,3].map(()=>new O(0,99,0))},rf=`float rip(vec2 p,float t){return noise(p+vec2(t*.7,t*.3))*.5+noise(p*2.1-vec2(t*.5,-t*.8))*.3+noise(p*4.3+vec2(-t*.9,t*.6))*.14;}
vec2 ripN(vec2 p,float t){const float e=.07;float a=rip(p,t);return vec2(rip(p+vec2(e,0.),t)-a,rip(p+vec2(0.,e),t)-a)/e;}
// \u767D\u6CE1\uFF1A\u6CE1\u306E\u91CF\u3092\u3001\u3046\u306D\u3063\u305F\u96D1\u97F3\u306E\u3057\u304D\u3044\u5024\u306B\u4F7F\u3046\u3002\u591A\u3044\u3068\u9762\u3001\u6E1B\u308B\u3068\u3061\u304E\u308C\u305F\u5CF6\u3001\u6700\u5F8C\u306F\u7D30\u3044\u66F2\u7DDA\u306E\u7DB2\u306B\u306A\u3063\u3066\u6D88\u3048\u308B
float rdg(float n){return 1.-abs(n*2.-1.);}
float foamTex(vec2 p,float A,float B,float t){
  vec2 w=p+.22*(vec2(noise(p*2.3+t*.20),noise(p*2.3+19.-t*.16))-.5)+.07*(vec2(noise(p*8.),noise(p*8.+7.))-.5);
  float n1=noise(w*2.6-t*.10),n2=noise(w*6.7+t*.22),n3=noise(w*16.-t*.5),n4=noise(w*39.+t*.9); float n=n1*.34+n2*.30+n3*.22+n4*.14;
  float solid=smoothstep(.0,.26,A*1.15+(n-.5)*1.5-.34); solid*=smoothstep(.02,.34,A+(n4-.5)*.10)*(.82+.18*smoothstep(.25,.6,n3*.5+n4*.5)); /* \u6CE1\u304C\u307B\u3068\u3093\u3069\u7121\u3044\u6240\u306B\u3001\u7D19\u304F\u305A\u306E\u3088\u3046\u306A\u7834\u7247\u3092\u6B8B\u3055\u306A\u3044 */
  float lace=smoothstep(.80,.97,rdg(noise(w*3.4+t*.07))*.55+rdg(noise(w*7.9-t*.05))*.45)*smoothstep(.34,.66,n1*.5+B*.75+(n4-.5)*.5);
  float lace2=smoothstep(.72,.95,rdg(noise(w*13.+t*.1))*.6+n4*.4)*smoothstep(.10,.6,A+B*.4+(n2-.5)*.6);
  return clamp(max(solid,max(lace*smoothstep(.05,.40,B)*.55,lace2*smoothstep(.05,.5,A)*.6)),0.,1.);}`;function of(s,e,t){let a,i=e===3?72:64;if(s.shape==="rect")a=new fa(s.x1-s.x0+.04,s.z1-s.z0+.04,Math.round((s.x1-s.x0)*5),Math.round((s.z1-s.z0)*5)),a.rotateX(-Math.PI/2),a.translate(s.cx,0,s.cz);else{let c=s.r0??0,h=c?12:26,l=96,d=[],p=[];for(let f=0;f<=l;f++)for(let u=0;u<=h;u++){let b=c-.02+(s.r+.04-c)*(u/h),m=f/l*6.28318530718;d.push(s.cx+Math.cos(m)*b,0,s.cz+Math.sin(m)*b)}for(let f=0;f<l;f++)for(let u=0;u<h;u++){let b=f*(h+1)+u;p.push(b,b+1,b+h+1,b+1,b+h+2,b+h+1)}a=new at,a.setAttribute("position",new Qe(d,3)),a.setIndex(p)}let n={uId:{value:e},uLevel:{value:s.start},uBottom:{value:s.bottom},uTurb:{value:0},uAmb:{value:new O(.5,.8,.85)},uLampK:{value:0}},r=new Ce({uniforms:rt({...t,...n,uCut:Wo}),side:ut,vertexShader:ei({PI_:String(e)})+Pe+"uniform float uLevel;varying vec3 vW;varying float vH;void main(){vec3 p=position;vec4 s=texture2D(tWave,poolUV(PI_,p.xz));vH=s.r;p.y=uLevel+s.r;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:ei({PI_:String(e)})+Pe+rf+`uniform sampler2D tScene,tDepth;uniform vec2 uRes,uNF;uniform mat4 uInvPV,projectionMatrix;uniform vec3 uCut[4];uniform float uLevel,uBottom,uTurb,uLampK;uniform vec3 uAmb;varying vec3 vW;varying float vH;
    vec3 wpos(vec2 uv){float z=texture2D(tDepth,uv).r;vec4 h=uInvPV*vec4(uv*2.-1.,z*2.-1.,1.);return h.xyz/h.w;}
    void main(){ for(int i=0;i<4;i++){vec2 q=vW.xz-uCut[i].xy;if(dot(q,q)<uCut[i].z)discard;} /* \u6D6E\u304D\u8C9D\u306E\u76BF\u306E\u5185\u304C\u308F\u306B\u306F\u3001\u6C34\u9762\u3092\u63CF\u304B\u306A\u3044 */ vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; vec2 uv=gl_FragCoord.xy/uRes; vec2 U=poolUV(PI_,vW.xz); vec4 r=uPoolRect[PI_],t=uPoolTile[PI_]; vec2 px=t.zw/(r.zw*2.);const float E=.07;
      vec4 s=texture2D(tWave,U); float dx=texture2D(tWave,U+vec2(E*px.x,0.)).r-texture2D(tWave,U-vec2(E*px.x,0.)).r,dz=texture2D(tWave,U+vec2(0.,E*px.y)).r-texture2D(tWave,U-vec2(0.,E*px.y)).r;
      float fade=1./(1.+dist*.035); vec2 g=vec2(dx,dz)/(2.*E)*1.25+ripN(vW.xz*1.6,uTime*.9)*(.050+.11*uTurb)*fade; vec3 n=normalize(vec3(-g.x,1.,-g.y));
      float A=s.b,B=s.a; float fm=foamTex(vW.xz,A,B,uTime);
      // \u5C48\u6298\uFF1A\u5E95\u306E\u7D75\u3092\u9762\u306E\u50BE\u304D\u3076\u3093\u305A\u3089\u3057\u3066\u8AAD\u3080
      vec3 w0=wpos(uv); float th0=max(vW.y-w0.y,0.); vec2 off=(mat3(viewMatrix)*vec3(n.x,0.,n.z)).xy*vec2(1./uAspect,1.)*min(th0,1.5)*.42/max(dist*.42,.8); vec2 u2=clamp(uv+off,.002,.998); vec3 w1=wpos(u2); if(w1.y>vW.y+.02||distance(cameraPosition,w1)<dist-.05){u2=uv;w1=w0;}
      vec3 bg=texture2D(tScene,u2).rgb; float path=distance(w1,vW); float depth=max(vW.y-w1.y,0.);
      vec3 T=exp(-min(path,14.)*vec3(.36,.075,.060)); vec3 sc=(vec3(.010,.115,.125)+vec3(.0,.02,.03)*uAwake)*(uAmb*1.5); vec3 body=bg*T+sc*(1.-exp(-min(path,14.)*.20));
      // \u6620\u308A\u3053\u307F\uFF1A\u6D77\u306E\u7A7A\u3068\u3001\u307E\u308F\u308A\u306E\u77F3\u306E\u5927\u307E\u304B\u306A\u8272
      vec3 R=reflect(-V,n);R.y=abs(R.y); float fr=.02+.98*pow(1.-sat(dot(n,V)),5.); vec2 e=vec2(0.);vec3 rc=seaBase(R.y*.95+.05)*1.05;
      { // \u753B\u9762\u5185\u306E\u6620\u308A\u3053\u307F\uFF1A\u7C97\u3044\u6B69\u5E45\u30678\u56DE\u3060\u3051\u63A2\u3059
        vec3 p=vW;float st=.45;vec4 h;for(int i=0;i<9;i++){p+=R*st;st*=1.42;h=projectionMatrix*viewMatrix*vec4(p,1.);if(h.w<=0.)break;vec2 q=h.xy/h.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z=texture2D(tDepth,q).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));if(zv<h.w&&h.w-zv<st*1.5+.3){vec2 b=smoothstep(vec2(0.),vec2(.10),q)*smoothstep(vec2(0.),vec2(.10),1.-q);rc=mix(rc,texture2D(tScene,q).rgb,b.x*b.y);break;}} }
      vec3 c=mix(body,rc,fr); c+=uSunCol*ggx(n,V,uSunDir,.10)*.020*seaCaustic(vW); c+=uSunCol*ggx(normalize(n+vec3(0.,.6,0.)),V,uSunDir,.22)*.015;
      vec3 li=uAmb*(.55+.25*n.y)+uSunCol*.10+uLampCol*uLampK*.25; vec3 wh=vec3(.86,.95,.97)*li*(.74+.26*sat(1.-length(g)*.5))*(.74+.26*noise(vW.xz*9.+uTime*.9)+.18*noise(vW.xz*31.-uTime*1.3)); c=mix(c,wh,fm*.93);
      // \u5CB8\u304E\u308F\uFF1A\u6D45\u3044\u6240\u306F\u3046\u3059\u304F\u3001\u7E01\u306B\u7D30\u3044\u6CE1\u306E\u7DDA
      float sh=smoothstep(.0,.05,depth); float line=smoothstep(.085,.02,depth+.02*noise(vW.xz*9.+uTime))*sh; c=mix(c,wh,line*(.18+.5*uTurb)); c=mix(texture2D(tScene,uv).rgb,c,mix(sh,1.,fm*.5));
      gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.); }`}),o=new Ie(a,r);return o.frustumCulled=!1,o.userData.u=n,o}function cf(s,e,t,a={}){let i=s.map(M=>new O(...M)),n=i.length,r=[],o=[],c=[],h=[],l=[],d=0,p=[0];for(let M=1;M<n;M++)p.push(d+=i[M].distanceTo(i[M-1]));let f=M=>{let v=i[Math.max(M-1,0)],_=i[Math.min(M+1,n-1)];return Math.min(2,Math.max(0,(v.y-_.y)/Math.max(v.distanceTo(_),.001)*1.6))},u=[0];for(let M=1;M<n;M++)u.push(u[M-1]+(p[M]-p[M-1])/(1+.45*(f(M)+f(M-1))));let b=8,m=[],g=M=>{let v=i[Math.max(M-1,0)],_=i[M];return M&&v.y-_.y>(p[M]-p[M-1])*.6};{let M=0,v=0,_=-9,R=[];for(let k=n-1,N=-1;k>=0;k--)g(k)&&!g(k+1<n?k+1:k-1)&&(N=k),R[k]=N;let E=!1;for(let k=0;k<n;k++){g(k)&&!E&&(E=!0,M++,v=p[Math.max(k-1,0)]),!g(k)&&E&&(E=!1,_=p[k-1]);let N=E?Math.min(1,(p[k]-v)/Math.max(p[R[k]>=0?R[k]:k]-v,.001)):0;m.push([E?N*N*.85:M?Math.exp(-(p[k]-_)*5.5):0,E?1:0,M])}}for(let M=0;M<n;M++){let v=i[Math.min(M+1,n-1)].clone().sub(i[Math.max(M-1,0)]);v.y=0,v.normalize();let _=new O(-v.z,0,v.x),R=Array.isArray(e)?e[M]:e;for(let E=0;E<=b;E++){let k=E/b*2-1;r.push(i[M].x+_.x*k*R,i[M].y,i[M].z+_.z*k*R),o.push(k,p[M]),c.push(f(M),R,u[M]),l.push(...m[M])}}for(let M=0;M<n-1;M++)for(let v=0;v<b;v++){let _=M*(b+1)+v;h.push(_,_+1,_+b+1,_+1,_+b+2,_+b+1)}let x=new at;x.setAttribute("position",new Qe(r,3)),x.setAttribute("uv",new Qe(o,2)),x.setAttribute("st",new Qe(c,3)),x.setAttribute("fz",new Qe(l,3)),x.setIndex(h);let S={uHead:{value:0},uTail:{value:0},uFlow:{value:0},uSpeed:{value:a.speed??1.6},uAmb:{value:new O(.5,.8,.85)},uLen:{value:d},uDeep:{value:a.deep??.1},uFoam:{value:a.foam??.3},uIn:{value:a.fade??1e-4}},y=new Ce({uniforms:rt({...t,...S}),side:ut,transparent:!0,depthWrite:!1,vertexShader:Pe+"attribute vec3 st,fz;uniform float uFlow,uDeep;varying vec3 vW,vS,vF;varying vec2 vU;void main(){vU=uv;vS=st;vF=fz;vec3 p=position;p.y+=uDeep*(uFlow-1.)+.012*sin(uv.y*5.-uTime*7.+uv.x*2.)*uFlow;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:Pe+rf+`uniform sampler2D tScene,tDepth;uniform vec2 uRes;uniform float uHead,uTail,uFlow,uSpeed,uLen,uFoam,uIn;uniform vec3 uAmb;varying vec3 vW,vS,vF;varying vec2 vU;
    void main(){ float s=vU.y/uLen; float wob=.18*noise(vec2(vU.x*2.5,uTime*2.))/uLen; if(s>uHead-wob||s<uTail)discard; vec3 V=normalize(cameraPosition-vW); vec2 p=vec2(vU.x*vS.y,vS.z); float t=uTime*uSpeed;
      vec2 q1=vec2(p.x*3.,p.y*1.1-t*1.1),q2=vec2(p.x*6.+3.,p.y*2.0-t*2.2); vec2 e=vec2(.05,0.);float a=noise(q1)+.5*noise(q2); vec2 g=vec2(noise(q1+e)+.5*noise(q2+e)-a,noise(q1+e.yx)+.5*noise(q2+e.yx)-a)/.05; g*=.10+.10*vS.x; vec3 n=normalize(vec3(-g.x,1.,-g.y));
      vec2 uv=gl_FragCoord.xy/uRes; vec3 bg=texture2D(tScene,clamp(uv+g*vec2(1./uAspect,1.)*.022,.002,.998)).rgb; vec3 c=bg*vec3(.78,.95,.95)+vec3(.0,.02,.022)*uAmb; vec3 R=reflect(-V,n);float fr=.02+.98*pow(1.-sat(dot(n,V)),5.); c=mix(c,seaBase(abs(R.y)*.9+.1),fr*.85); c+=uSunCol*ggx(n,V,uSunDir,.16)*.018;
      float fl=sat(vS.x*.8); float n1=noise(vec2(p.x*6.,p.y*.8-t*.95)),n2=noise(vec2(p.x*17.+3.,p.y*1.3-t*1.05)),n3=noise(vec2(p.x*43.+9.,p.y*2.6-t*1.15)); float str=n1*.38+n2*.36+n3*.26; float head=smoothstep(uHead-.5/uLen,uHead,s); float ed=smoothstep(.70,1.,abs(vU.x)); float cr=noise(vec2(p.x*11.,p.y*9.-t*4.))*noise(vec2(p.x*23.+5.,p.y*17.-t*5.));
      float F=uFoam*smoothstep(.52,.80,str)*.8+fl*.62*smoothstep(.36,.74,str)+fl*(1.-fl)*3.2*smoothstep(.12,.50,cr)*.55+ed*.30*smoothstep(.30,.65,noise(p*9.-vec2(0.,t*2.)))+head*.8*smoothstep(.2,.6,noise(p*6.-t)); F=clamp(F,0.,.88);
      if(vF.z>.01){ // \u6BB5\u3092\u843D\u3061\u308B\u6C34
        float k=floor(vF.z+.5)*3.71; float sx=p.x+k+.05*(noise(vec2(p.x*5.+k,p.y*2.6-t*1.6))-.5)+.02*(noise(vec2(p.x*17.,p.y*6.-t*3.))-.5);
        float w1=noise(vec2(sx*5.5,p.y*.9-t*.9)),w2=noise(vec2(sx*15.,p.y*1.7-t*1.25+k)),w3=noise(vec2(sx*38.,p.y*3.4-t*1.7)); float st2=w1*.42+w2*.34+w3*.24;
        float br=noise(vec2(sx*13.,p.y*8.-t*4.2)),b2=noise(vec2(sx*31.,p.y*17.-t*6.)); float pg=sqrt(clamp(vF.x/.85,0.,1.))*vF.y;
        float fall=vF.y*smoothstep(.70-.34*pg,.92-.20*pg,st2+(br*.6+b2*.4-.5)*(.20+.45*pg));
        float cell=noise(vec2(p.x*10.,p.y*7.-t*2.6)+k)*.55+noise(vec2(p.x*24.+3.,p.y*17.-t*4.4))*.45; float ch=smoothstep(1.02-vF.x*.86,1.30-vF.x*.86,cell+.18*b2+.10);
        float calm=(1.-vF.y)*.30*smoothstep(.60,.80,st2)*(1.-vF.x);
        F=clamp(max(max(fall*.86,ch*.90*max(vF.x,.0)),calm)+ed*.22*smoothstep(.35,.7,cell),0.,.90); n3=mix(n3,b2,.6); n2=br; }
      vec3 li=(uAmb*.82+uSunCol*.10)*(.66+.42*n3+.18*n2); c=mix(c,vec3(.84,.95,.97)*li,F); float al=smoothstep(1.,.90,abs(vU.x))*smoothstep(.0,.35,uFlow)*smoothstep(0.,uIn,vU.y); gl_FragColor=vec4(applySea(c,vW,cameraPosition),al); }`}),w=new Ie(x,y);return w.renderOrder=6,w.visible=!1,w.userData={u:S,L:d,speed:a.speed??1.6},w}var qo=class{constructor(){this.R={},this.K={},this.t=0,this.pending=[]}res(e,{area:t,bottom:a,vol:i=0,cap:n=1/0}){return this.R[e]={id:e,A:t,y0:a,V:i,cap:n,get level(){return this.y0+this.V/this.A}}}link(e,t){return this.K[e]={id:e,open:0,target:0,Q:0,moved:0,ramp:1.2,delay:.5,...t}}set(e,t){this.K[e].target=t}step(e){this.t+=e;for(let a of Object.values(this.K)){a.open+=Math.max(-e/a.ramp,Math.min(e/a.ramp,a.target-a.open));let i=this.R[a.from],n=a.to?this.R[a.to]:null,r=a.q*a.open*(a.head?Math.min(1,Math.sqrt(Math.max(0,(i.level-a.head)/(a.headRef??.2)))):1);if(a.limit!==void 0&&n){let c=this.inTransit(a.to),h=(a.limit-n.y0)*n.A-n.V-c;r=Math.min(r,Math.max(0,h)/e,a.q*Math.max(0,Math.min(1,h/(a.q*1.6))))}let o=Math.min(r*e,i.V);a.Q=o/e,o>0&&(i.V-=o,a.moved+=o,this.pending.push({t:this.t+a.delay,to:a.to,v:o}))}let t=0;for(;t<this.pending.length;){let a=this.pending[t];a.t<=this.t?(this.R[a.to].V+=a.v,this.pending[t]=this.pending[this.pending.length-1],this.pending.pop()):t++}}inTransit(e){let t=0;for(let a of this.pending)a.to===e&&(t+=a.v);return t}total(){let e=0;for(let t of Object.values(this.R))e+=t.V;for(let t of this.pending)e+=t.v;return e}};var ka=512,hf=[[2,2,252,70],[264,2,200,200],[2,80,256,208],[264,208,160,160]],Xo=class{constructor(e){this.a=sa(ka,ka),this.b=sa(ka,ka);let t=e.pools;this.pools=[t.moat,t.spring,t.deep,t.altar],this.flow=[0,1,2,3].map(()=>[new Re,new Re,new Re]),this.pools.forEach((n,r)=>{let o=n.c??[(n.x0+n.x1)/2,(n.z0+n.z1)/2],c=n.shape==="rect"?(n.x1-n.x0)/2:n.r,h=n.shape==="rect"?(n.z1-n.z0)/2:n.r;n.cx=o[0],n.cz=o[1],n.hx=c,n.hz=h,n.tile=hf[r];let l=hf[r];Le.uPoolRect.value[r].set(o[0],o[1],c,h),Le.uPoolTile.value[r].set(l[0]/ka,l[1]/ka,l[2]/ka,l[3]/ka),Le.uPoolLv.value[r].set(n.start,0,n.start,n.shape==="rect"?0:1)}),this.step=new ra(`uniform sampler2D t;uniform vec4 uTile;uniform vec2 uHalf;uniform vec3 uShape;uniform float dt,c2,uDamp;uniform vec4 uF[3];
      vec2 toW(vec2 px){return ((px-uTile.xy)/uTile.zw*2.-1.)*uHalf;}
      float in_(vec2 w){if(uShape.x<.5)return 1.;float r=length(w);return step(r,uShape.y)*step(uShape.z,r);}
      vec4 at(vec2 px,vec4 me){vec2 q=clamp(px,uTile.xy+.5,uTile.xy+uTile.zw-.5);if(in_(toW(q))<.5||q!=px)return vec4(me.r,0.,me.b,me.a);return texture2D(t,q/512.);}
      void main(){vec2 px=gl_FragCoord.xy;vec2 w=toW(px);if(in_(w)<.5){gl_FragColor=vec4(0.);return;}vec4 m=texture2D(t,px/512.);vec4 l=at(px-vec2(1,0),m),r=at(px+vec2(1,0),m),d=at(px-vec2(0,1),m),u=at(px+vec2(0,1),m);
       vec2 dx=uHalf*2./uTile.zw;float lap=(l.r+r.r-2.*m.r)/(dx.x*dx.x)+(u.r+d.r-2.*m.r)/(dx.y*dx.y);
       float v=(m.g+dt*c2*lap)*exp(-uDamp*dt);v+=dt*.55*(l.g+r.g+u.g+d.g-4.*m.g);float h=(m.r+v*dt)*exp(-.10*dt);
       vec2 vel=-vec2(r.r-l.r,u.r-d.r)*1.2;for(int i=0;i<3;i++){vec2 q=w-uF[i].xy;float k=dot(q,q);vel+=q*uF[i].z/(k+.35);}
       vec2 bp=px-vel*dt/dx;vec4 f=at(bp,m);float A=mix(f.b,(l.b+r.b+u.b+d.b)*.25,.05),B=mix(f.a,(l.a+r.a+u.a+d.a)*.25,.02);
       float br=max(abs(v)-.55,0.)*.8;A=(A+br*dt)*exp(-dt*1.05);B=(B+A*dt*.85)*exp(-dt*.30);gl_FragColor=vec4(clamp(h,-.6,.6),clamp(v,-6.,6.),min(A,1.6),min(B,1.3));}`,{t:{value:null},uTile:{value:new Re},uHalf:{value:new xe},uShape:{value:new O},dt:{value:1/120},c2:{value:1},uDamp:{value:.5},uF:{value:[]}}),this.N=160;let a=new at;this.dp=new Float32Array(this.N*3),this.dq=new Float32Array(this.N*4),a.setAttribute("position",new Ge(this.dp,3).setUsage(ga)),a.setAttribute("q",new Ge(this.dq,4).setUsage(ga)),this.dg=a,this.n=0,this.dm=new Ce({vertexShader:"attribute vec4 q;varying vec4 vq;void main(){vq=q;gl_Position=vec4(position.xy,0.,1.);gl_PointSize=q.x*2.+2.;}",fragmentShader:"precision highp float;varying vec4 vq;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float k=exp(-r*3.2);float k2=exp(-r*10.);gl_FragColor=vec4(0.,(k2*3.1-k)*vq.y,k*vq.z,k*vq.w);}",blending:ba,blendSrc:bt,blendDst:bt,blendSrcAlpha:bt,blendDstAlpha:bt,depthTest:!1,depthWrite:!1,transparent:!0}),this.ds=new la;let i=new di(a,this.dm);i.frustumCulled=!1,this.ds.add(i),this.cam=new fi,this.active=[!0,!1,!1,!1],this.clear=!0,Le.tWave.value=this.a.texture,this.acc=0}drop(e,t,a,i,n,r=0,o=0){if(this.n>=this.N)return;let c=this.pools[e],h=c.tile,l=h[0]+((t-c.cx)/c.hx*.5+.5)*h[2],d=h[1]+((a-c.cz)/c.hz*.5+.5)*h[3],p=i/(c.hx*2)*h[2];if(l<h[0]+1||d<h[1]+1||l>h[0]+h[2]-1||d>h[1]+h[3]-1)return;let f=this.n++;this.dp[f*3]=l/ka*2-1,this.dp[f*3+1]=d/ka*2-1,this.dq.set([p,n,r,o],f*4)}update(e,t,a){if(this.clear){e.setClearColor(0,0);for(let c of[this.a,this.b])e.setRenderTarget(c),e.clear();this.clear=!1}let i=performance.now(),n=this.step.u;this.n&&(this.dg.setDrawRange(0,this.n),this.dg.attributes.position.needsUpdate=this.dg.attributes.q.needsUpdate=!0,e.setRenderTarget(this.a),e.render(this.ds,this.cam),this.n=0),this.acc=Math.min(this.acc+t,1/24);let r=1/90,o=0;for(;this.acc>=r&&o<3;){this.acc-=r,o++,n.t.value=this.a.texture,n.dt.value=r,this.b.scissorTest=!1;for(let c=0;c<4;c++){if(!this.active[c])continue;let h=this.pools[c],l=h.tile,d=Math.max(a[c]-h.bottom,.05);n.uTile.value.set(...l),n.uHalf.value.set(h.hx,h.hz),n.uShape.value.set(h.shape==="rect"?0:1,h.r??0,h.r0??0),n.c2.value=Math.min(9.8*d*.55,7.2),n.uDamp.value=.55,n.uF.value=this.flow[c],this.b.viewport.set(...l),this.b.scissor.set(...l),this.b.scissorTest=!0,this.step.render(e,this.b)}this.b.viewport.set(0,0,ka,ka),this.b.scissorTest=!1,[this.a,this.b]=[this.b,this.a]}Le.tWave.value=this.a.texture,this.ms=performance.now()-i}};var Oh=9.8;var lf=`
uniform vec3 uP,uV,uWd;uniform float uRing,uRadial,uFlow,uLand,uT0,uT1,uPer,uSpread,uPinch,uRand;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)*2.-1.;}
// \u51FA\u53E3\u3067\u306E\u4F4D\u7F6E\u3068\u901F\u3055\u3002u=\u53E3\u306E\u5E45\u306E\u4E2D\u306E\u4F4D\u7F6E, b=\u751F\u307E\u308C\u305F\u6642\u523B\u3002\u8FD1\u3044\u7C92\u3069\u3046\u3057\u306F\u4F3C\u305F\u63FA\u3089\u304E\u3092\u6301\u3061\u3001\u6C34\u306E\u675F\u306B\u306A\u308B
void emit(float id,float b,out vec3 p,out vec3 v,out float u){
  u=h1(id*1.37+floor(b*7.)*.13)*2.-1.; float rnd=h1(id*3.1),rn2=h1(id*7.7);
  p=uP+uWd*u*mix(.55,1.,uFlow); v=uV; float s=vn(vec2(u*4.+7.,b*2.6)),s2=vn(vec2(u*9.+31.,b*5.3));
  if(uRing>0.){float a=u*3.14159;p=uP+vec3(cos(a),0.,sin(a))*uRing;v=vec3(cos(a),0.,sin(a))*uRadial*(1.+.25*s)+vec3(0.,uV.y,0.);}
  else if(uRadial>0.){float a=u*3.14159*3.+s*1.2;v=uV*(1.+.07*s)+vec3(cos(a),0.,sin(a))*uRadial*(.75+.35*s2);}
  else{vec3 side=normalize(uWd+1e-5);v*=1.+.085*s+.03*(rnd-.5);v+=side*(s2*.16+(rn2-.5)*.10)*uSpread+vec3(0.,.10*s*uSpread,0.);}
  v*=mix(1.,.22+.78*h1(id*11.3+floor(b*3.)),uRand); p.y+=(rnd-.5)*.05*(1.-uRand);
}
// \u843D\u3061\u308B\u3042\u3044\u3060\u306B\u3001\u6C34\u306E\u675F\u306F\u5C11\u3057\u305A\u3064\u7D30\u304F\u307E\u3068\u307E\u308B\uFF08\u8868\u9762\u5F35\u529B\uFF09
vec3 pinch(float u,float f){return -uWd*u*uPinch*smoothstep(0.,1.,f);}
// \u6C34\u306E\u819C\u306E\u51FA\u53E3\uFF1A\u7C92\u3068\u540C\u3058\u5F0F\u304B\u3089\u3001\u7C92\u3054\u3068\u306E\u3070\u3089\u3064\u304D\u3060\u3051\u3092\u9664\u3044\u305F\u3082\u306E\u3002u=\u53E3\u306E\u5E45, b=\u751F\u307E\u308C\u305F\u6642\u523B
void src(float u,float b,out vec3 p,out vec3 v){
  p=uP+uWd*u*mix(.55,1.,uFlow); v=uV; float a=u*3.14159; vec2 q=vec2(cos(a),sin(a)); float s=vn(vec2(u*4.+7.,b*2.6)),s2=vn(vec2(u*9.+31.,b*5.3)); if(uRing+uRadial>0.){s=vn(q*1.3+vec2(b*2.6,7.));s2=vn(q*2.6+vec2(31.,b*4.));}
  if(uRing>0.){p=uP+vec3(q.x,0.,q.y)*uRing;v=vec3(q.x,0.,q.y)*uRadial*(1.+.25*s)+vec3(0.,uV.y,0.);}
  else if(uRadial>0.)v=uV*(1.+.05*s)+vec3(q.x,0.,q.y)*uRadial*(.80+.25*s2);
  else{v*=1.+.085*s;v+=normalize(uWd+1e-5)*s2*.12*uSpread+vec3(0.,.10*s*uSpread,0.);}
}
float landT(float py,float vy){float d=max(py-uLand,.02);return (vy+sqrt(vy*vy+2.*9.8*d))/9.8;}
`,Jo=class{constructor(e,t){this.list=[],this.scene=e,this.trans=t,this.uDepth={value:null},this.uRes={value:new xe},this.uNF={value:new xe}}add(e,t,a){let i=a.n,n=new Qt;n.setAttribute("position",new Ge(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setIndex([0,1,2,0,2,3]),n.setAttribute("id",new ht(Float32Array.from({length:i},(l,d)=>d),1)),n.instanceCount=i;let r={uP:{value:new O(...t.p)},uV:{value:new O(...t.v)},uWd:{value:new O(...t.w??[0,0,0])},uRing:{value:t.ring??0},uRadial:{value:t.radial??0},uFlow:{value:0},uLand:{value:0},uT0:{value:1e9},uT1:{value:1e9},uPer:{value:a.per??1.6},uSpread:{value:a.spread??1},uPinch:{value:a.pinch??0},uRand:{value:a.rand??0},uHole:{value:a.hole??.62},uFoot:{value:a.foot??0},uN:{value:i},uSize:{value:a.size},uLight:{value:a.light??1},uBreak:{value:a.brk??.5}},o=new Ce({uniforms:rt({...r,tDepth:this.uDepth,uHRes:this.uRes,uNF:this.uNF}),transparent:!0,depthTest:!1,depthWrite:!1,blending:ba,blendSrc:bt,blendDst:bt,blendSrcAlpha:bt,blendDstAlpha:bt,vertexShader:Pe+lf+`attribute float id;uniform float uN,uSize,uLight,uBreak;varying vec2 q;varying vec4 k;varying float vz;varying vec2 ax;
      void main(){ q=position.xy; float off=h1(id*5.13)*uPer; float cyc=floor((uTime-off)/uPer); float b=cyc*uPer+off, age=uTime-b; float sid=id+cyc*17.; vec3 p0,v0;float u; emit(sid,b,p0,v0,u);
        float T=landT(p0.y,v0.y); float on=step(uT0,b)*step(b,uT1)*step(h1(sid*.73+2.),uFlow*1.02);
        vec3 p,v; float rad,foam,wgt; float r=h1(sid*9.1);
        if(age<T){ p=p0+v0*age+pinch(u,age/T); p.y-=4.9*age*age; v=v0; v.y-=9.8*age; float f=clamp(age/uBreak,0.,1.); foam=mix(.06,.92,f*sqrt(f))*(.45+.55*r); rad=uSize*mix(mix(.75,1.15,r),mix(.16,.95,r*r*r),f); wgt=mix(1.,.62,f); }
        else { float s=age-T; float life=.30+.34*h1(sid*4.7); if(s>life||r>.62)on=0.; vec3 l=p0+v0*T+pinch(u,1.); l.y=uLand; float a=h1(sid*2.3)*6.2831; float up=(1.1+2.0*h1(sid*6.1))*min(1.,.45+.10*abs(v0.y-9.8*T)); vec3 sv=vec3(cos(a)*(.35+.9*r),up,sin(a)*(.35+.9*r)); p=l+sv*s; p.y-=4.9*s*s; v=sv; v.y-=9.8*s; foam=.95; rad=uSize*mix(.26,.08,s/life)*(.45+.75*h1(sid*8.)); wgt=.60*(1.-s/life); if(p.y<uLand-.02)on=0.; }
        vec4 c=viewMatrix*vec4(p,1.); vec3 vv=mat3(viewMatrix)*v; vec2 d=vv.xy; float l=length(d); d=l>1e-3?d/l:vec2(0.,1.); float st=rad*.95+l*.034; ax=d; c.xy+=(d*q.y*st+vec2(d.y,-d.x)*q.x*rad)*on; vz=-c.z; k=vec4(foam*uLight,wgt,on,h1(sid*3.7)*40.); gl_Position=on>0.?projectionMatrix*c:vec4(2.,2.,2.,1.); }`,fragmentShader:`precision highp float;uniform sampler2D tDepth;uniform vec2 uHRes,uNF;varying vec2 q;varying vec4 k;varying float vz;varying vec2 ax;
      void main(){float r=dot(q,q);if(r>1.)discard;float z=texture2D(tDepth,gl_FragCoord.xy/uHRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));if(zv<vz-.06)discard;float w=(1.-r);float a0=q.x*5.5+k.w,i0=floor(a0),f0=fract(a0);f0=f0*f0*(3.-2.*f0);float st=mix(fract(sin(i0*12.9898)*43758.5),fract(sin((i0+1.)*12.9898)*43758.5),f0);w*=smoothstep(.7,2.6,vz); /* \u76EE\u306E\u524D\u306E\u7C92\u306F\u6D88\u3059 */ w*=w*k.y*(.38+1.24*st*(.75+.25*sin(q.y*5.+k.w)));vec2 n=ax*q.y*.35+vec2(ax.y,-ax.x)*q.x;gl_FragColor=vec4(n*w,k.x*w,w);}`}),c=new Ie(n,o);c.frustumCulled=!1,c.visible=!1,this.scene.add(c);let h={name:e,d:t,u:r,mesh:c,o:a,flow:0,open:!1,land:0};return a.sh&&c.add(this.sheet(r,t,a.sh)),this.list.push(h),this[e]=h,h}sheet(e,t,a){let i=a.nu??12,n=a.na??36,r=[],o=[];for(let p=0;p<=n;p++)for(let f=0;f<=i;f++)r.push(f/i*2-1,p/n,0);for(let p=0;p<n;p++)for(let f=0;f<i;f++){let u=p*(i+1)+f;o.push(u,u+1,u+i+1,u+1,u+i+2,u+i+1)}let c=new at;c.setAttribute("position",new Qe(r,3)),c.setIndex(o);let h=t.ring?Math.PI*(t.ring+.1):t.radial?Math.PI*.45:Math.hypot(...t.w??[0,0,0])+a.R,l=new Ce({uniforms:rt({...e,uR:{value:a.R},uAcross:{value:h},uK:{value:a.k??1},uRound:{value:t.ring||t.radial?1:0},uBreak:{value:(a.brk??e.uBreak.value)*1.5},tDepth:this.uDepth,uHRes:this.uRes,uNF:this.uNF}),transparent:!0,depthTest:!1,depthWrite:!1,side:ut,blending:ba,blendSrc:bt,blendDst:bt,blendSrcAlpha:bt,blendDstAlpha:bt,vertexShader:Pe+lf+`uniform float uBreak,uR,uAcross,uRound;varying vec4 k;varying float vz,tube,lnd,hl;varying vec2 ax;
      void main(){ float u=position.x; vec3 p,v; src(u,uTime,p,v); float T=landT(p.y,v.y); float a1=min(T,uTime-uT0),a0=max(0.,uTime-uT1); if(a1<=a0){gl_Position=vec4(2.,2.,2.,1.);return;} float age=mix(a0,a1,position.y),b=uTime-age; src(u,b,p,v); p+=v*age+pinch(u,age/T); p.y-=4.9*age*age; p.y=max(p.y,uLand-.02); hl=p.y-uLand; v.y-=9.8*age; float f=clamp(age/uBreak,0.,1.);
        vec4 c=viewMatrix*vec4(p,1.); vec2 d=(mat3(viewMatrix)*v).xy; float l=length(d); d=l>1e-3?d/l:vec2(0.,-1.); ax=vec2(d.y,-d.x); float w=dot((mat3(viewMatrix)*uWd).xy,ax); float sg=w<0.?-1.:1.; if(uRound<.5)c.xy+=ax*sg*u*uR*mix(1.,1.8,f); else c.xy+=vec2(0.); tube=uRound>.5?0.:uR/(uR+abs(w)); ax*=sg; vz=-c.z; lnd=smoothstep(T-.42,T-.02,age); k=vec4(u*uAcross,b,f,u); gl_Position=projectionMatrix*c; }`,fragmentShader:Pe+`uniform sampler2D tDepth;uniform vec2 uHRes,uNF;uniform float uK,uRound,uFlow,uHole,uFoot;varying vec4 k;varying float vz,tube,lnd,hl;varying vec2 ax;
      void main(){ float z=texture2D(tDepth,gl_FragCoord.xy/uHRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); if(zv<vz-.06)discard; float f=k.z,x=k.x; vec2 q=vec2(x*8.,k.y*4.2),q2=vec2(x*21.+5.,k.y*8.); float a=noise(q),b=noise(q2),c=noise(vec2(x*47.,k.y*15.)); float st=a*.48+b*.32+c*.20; float g=(noise(q+vec2(.12,0.))-a)*3.2+(noise(q2+vec2(.12,0.))-b)*2.;
        float rag=(a-.5)*1.1+(b-.5)*.7; float ed=uRound>.5?1.:1.-smoothstep(.62,1.,abs(k.w)+rag*f); float th=mix(-.35,uHole,pow(f,1.15))-lnd*.24*uFoot; float bd=smoothstep(th,th+.26,st); float w=ed*bd*mix(.95,.62,f)*uK*mix(.6,1.,uFlow); w=max(w,ed*.16*f*uK*smoothstep(.62,.45,uHole)); w*=1.+lnd*uFoot*.5*smoothstep(.2,.6,b); w*=smoothstep(.7,2.6,vz); { float H=mix(.26,.62,uFoot); w*=smoothstep(0.,H,hl+(a-.5)*H*1.1+(b-.5)*H*.7+.02); } if(w<.01)discard;
        float foam=clamp(.03+.20*uFoot+f*f*(.40+.24*uFoot)+(st-.47)*f*1.5+(1.-abs(bd*2.-1.))*.45*f+lnd*(.18+.45*uFoot),.03,1.1); vec2 n=ax*(k.w*tube*.9+g*.42*(1.-f*.4)); gl_FragColor=vec4(n*w,foam*w,w); }`}),d=new Ie(c,l);return d.frustumCulled=!1,d}set(e,t,a,i){let n=this[e];n&&(t>.004&&!n.open&&(n.open=!0,n.u.uT0.value=i,n.u.uT1.value=1e9,n.t0=i),t<=.004&&n.open&&(n.open=!1,n.u.uT1.value=i,n.t1=i),t>.004&&(n.flow=t),n.u.uFlow.value=n.flow,n.u.uLand.value=n.land=a,n.mesh.visible=n.open||n.t1!==void 0&&i-n.t1<n.u.uPer.value+.6)}landing(e,t,a){let i=e.d,n=[...i.p],r=[...i.v],o=t*2-1;if(i.ring){let h=o*Math.PI;n[0]+=Math.cos(h)*i.ring,n[2]+=Math.sin(h)*i.ring,r[0]=Math.cos(h)*i.radial*(.8+.4*a),r[2]=Math.sin(h)*i.radial*(.8+.4*a)}else if(i.radial){let h=o*Math.PI,l=i.radial*(.6+.5*a);r[0]+=Math.cos(h)*l,r[2]+=Math.sin(h)*l}else{{let l=o*(1-(e.o.pinch??0));n[0]+=i.w[0]*l,n[2]+=i.w[2]*l}let h=1+(a-.5)*.16;r[0]*=h,r[2]*=h}let c=(r[1]+Math.sqrt(Math.max(0,r[1]*r[1]+2*Oh*Math.max(n[1]-e.land,.02))))/Oh;return{x:n[0]+r[0]*c,z:n[2]+r[2]*c,T:c,vy:Oh*c-r[1]}}},df=Pe+`
uniform sampler2D tScene,tDepth,tFalls;uniform vec2 uRes;uniform vec3 uAmb;uniform float uLampK;varying vec2 vUv;
void main(){ vec4 f=texture2D(tFalls,vUv); vec2 e=2.2/uRes; float a=0.; vec4 l=texture2D(tFalls,vUv-vec2(e.x,0.)),r=texture2D(tFalls,vUv+vec2(e.x,0.)),d=texture2D(tFalls,vUv-vec2(0.,e.y)),u=texture2D(tFalls,vUv+vec2(0.,e.y)); f=(f*2.+l+r+d+u)/6.; float w=f.a; if(w<.03)discard;
  a=smoothstep(.06,.42,w); vec2 gr=vec2(l.a-r.a,d.a-u.a)/(w+.25); vec2 nxy=clamp(f.xy/w*.55+gr*.8,-.95,.95); vec3 n=normalize(vec3(nxy,sqrt(max(1.-dot(nxy,nxy),.08)))); vec3 nw=normalize((vec4(n,0.)*viewMatrix).xyz);
  float foam=clamp(f.b/w,0.,1.2); float body=smoothstep(.10,1.6,w);
  vec3 bg=texture2D(tScene,clamp(vUv+n.xy*vec2(1./uAspect,1.)*.030*body*(1.-.7*foam),.002,.998)).rgb; vec3 V=vec3(0.,0.,1.); float fr=.03+.97*pow(1.-n.z,4.);
  vec3 clear=bg*mix(vec3(1.),vec3(.72,.93,.93),body)+seaBase(nw.y*.7+.35)*(fr*.75+.05); vec3 li=uAmb*(.72+.17*nw.y)+uSunCol*.155*(.45+.55*sat(dot(nw,uSunDir)*.7+.3))+uLampCol*uLampK*.16;
  vec3 white=vec3(.86,.95,.96)*li; float k=foam*max(smoothstep(.08,.75,w),smoothstep(.40,.80,foam)*smoothstep(.0,.10,w))*.86; /* \u3057\u3076\u304D\u306E\u3075\u3061\u306F\u3001\u3046\u3057\u308D\u306E\u6697\u3044\u5E95\u3092\u5199\u3055\u305A\u767D\u3044\u307E\u307E\u8584\u308C\u308B */ vec3 c=mix(clear,white,k); float sp=pow(sat(dot(reflect(-normalize(vec3(0.,.1,1.)),nw),uSunDir)),40.); c+=uSunCol*sp*.27*(1.-k*.7); c+=vec3(.8,.95,1.)*pow(1.-n.z,3.)*.10*body;
  gl_FragColor=vec4(c,a*mix(.80,.97,max(k,body*.6))); }`,Ko=class{constructor(e,t){this.s=e,this.u=t,this.items=[]}add(e){let t=e.n??14,a=new Qt;a.setAttribute("position",new Ge(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]),a.setAttribute("id",new ht(Float32Array.from({length:t},(c,h)=>h+(e.seed??0)),1)),a.instanceCount=t;let i={uC:{value:new O(...e.p)},uE:{value:new O(...e.e)},uK:{value:0},uS:{value:e.size??1},uUp:{value:e.up??.6}},n=new Ce({uniforms:rt({...i,...this.u}),transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:Pe+"attribute float id;uniform vec3 uC,uE;uniform float uS,uUp;varying vec2 q;varying float a,vz;float h(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){q=position.xy;float P=2.6+h(id)*1.8;float t=uTime/P+h(id*3.);float c=floor(t),f=fract(t);float s=id+c*7.;vec3 p=uC+(vec3(h(s),h(s*2.),h(s*3.))*2.-1.)*uE+vec3(0.,f*uUp,0.);a=sin(f*3.14159);vec4 v=viewMatrix*vec4(p,1.);v.xy+=q*uS*(.6+.8*f);vz=-v.z;gl_Position=projectionMatrix*v;}",fragmentShader:Pe+"uniform sampler2D tDepth;uniform vec2 uRes,uNF;uniform float uK;varying vec2 q;varying float a,vz;void main(){float r=dot(q,q);if(r>1.)discard;float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float s=smoothstep(0.,1.2,zv-vz)*smoothstep(.5,2.5,vz);float n=noise(q*2.3+vz+uTime*.3);float k=pow(1.-r,1.6)*a*s*uK*(.55+.6*n);gl_FragColor=vec4(vec3(.62,.86,.88)*1.05,k*.20);}"}),r=new Ie(a,n);r.frustumCulled=!1,r.visible=!1,r.renderOrder=20,this.s.add(r);let o={mesh:r,u:i,set(c){i.uK.value=c,r.visible=c>.01}};return this.items.push(o),o}};var Ii=["moat","spring","deep","altar"],Yo=class{constructor(e,t){this.L=e,this.pipe=t;let a=e.pools,i=this.hy=new qo;i.res("canal",{area:4e3,bottom:9,vol:8e3});for(let b of Ii)i.res(b,{area:a[b].area,bottom:a[b].bottom,vol:(a[b].start-a[b].bottom)*a[b].area});i.link("gate",{from:"canal",to:"moat",q:11.5,delay:2,ramp:1.4});for(let b of["s1","s2","s3"])i.link(b,{from:"canal",to:"spring",q:5.2,delay:.95,ramp:.8});for(let b of["great_a","great_b"])i.link(b,{from:"canal",to:"deep",q:30,delay:2.1,ramp:1.6});i.link("pearl",{from:"canal",to:"altar",q:4.2,delay:1.3,ramp:1.2});let n=(b,m,g,x,S)=>{let y=i.link(b,{from:m,to:g,q:x,delay:S,head:a[m].full,headRef:.02,ramp:.1});return y.target=1,y};this.w={moat:n("w_moat","moat","canal",30,.2),spring:n("w_spring","spring","canal",30,1.5),deep:n("w_deep","deep","canal",80,.2),altar:n("w_altar","altar","deep",8,6.6)},this.total0=i.total(),this.waves=new Xo(e),this.falls=new Jo(t.falls,t.trans);let r=this.falls,o=(b,m)=>r.add(b,{...e.falls[b],w:e.falls[b].w??[0,0,0]},m);o("gate",{n:420,size:.1,per:.75,brk:1.2,spread:.5,sh:{R:.07,na:16}}),o("lip",{n:950,size:.092,per:1.35,brk:.62,sh:{R:.08,na:28}});for(let b of["s1","s2","s3"])o(b,{n:1050,size:.074,per:1.75,brk:.85,spread:.5,pinch:.45,sh:{R:.11,nu:8,na:48,brk:1.15}});o("fount",{n:1050,size:.055,per:1.75,brk:.2,sh:{R:0,nu:24,na:32,k:.55}}),o("tier",{n:1700,size:.052,per:.95,brk:.55,sh:{R:0,nu:72,na:20,k:.62,brk:.36}});for(let b of["bucketL","bucketR"])o(b,{n:140,size:.05,per:.95,brk:.8,sh:{R:.04,nu:6,na:16}});for(let b of["great_a","great_b"])o(b,{n:3600,size:.2,per:2.3,brk:.95,spread:1.5,pinch:.1,hole:.44,foot:1,sh:{R:.24,nu:20,na:48,brk:.92}});o("chute",{n:1100,size:.075,per:.85,brk:.6,sh:{R:.05,nu:20,na:14}}),o("pearl",{n:1600,size:.06,per:2,brk:.6,sh:{R:0,nu:28,na:40,k:.5}});let c=(b,m,g)=>r.add(b,m,{per:.62,brk:.02,rand:1,light:1.05,...g}),h=(b,m)=>{let g=e.falls[b],x=(g.v[1]+Math.sqrt(g.v[1]**2+19.6*(g.p[1]-m)))/9.8;return[g.p[0]+g.v[0]*x,0,g.p[2]+g.v[2]*x]};this.boils=[["great_a",2,{v:[0,3.2,0],w:[0,0,1.2],radial:1.9},{n:900,size:.165}],["great_b",2,{v:[0,3.2,0],w:[0,0,1.2],radial:1.9},{n:900,size:.165}],["s1",1,{v:[0,2,0],w:[.14,0,.14],radial:1.05},{n:380,size:.082}],["s2",1,{v:[0,2,0],w:[.14,0,-.14],radial:1.05},{n:380,size:.082}],["s3",1,{v:[0,2,0],w:[.14,0,-.14],radial:1.05},{n:380,size:.082}],["lip",0,{v:[0,1.7,0],w:[.42,0,0],radial:.8},{n:260,size:.085}],["chute",2,{v:[0,1,0],w:[1.3,0,0],radial:.5},{n:420,size:.06}]].map(([b,m,g,x])=>({e:c("b_"+b,{p:h(b,e.pools[Ii[m]].full),...g},x),n:b,pool:m})),this.surf=Ii.map((b,m)=>{let g=of(this.waves.pools[m],m,t.uScene);return g.renderOrder=2,t.trans.add(g),g});let l=(b,m,g)=>{let x=cf(b,m,t.uScene,g);return t.trans.add(x),x},d=[];for(let b=7;b>=0;b--){let m=-69-.9*b,g=3.4-.12+3.2/8*(b+1);d.push([0,g+.08,m-(b===7?.9:.72)],[0,g+.08,m-.4],[0,g+.08,m-.13],[0,g+.02,m+.03],[0,g-.14,m+.09],[0,g-.28,m+.13])}d.push([0,3.37,-68.6],[0,3.36,-66],[0,3.36,-64.25],[0,3.37,-63.96]);let p=b=>l([[b*9.1,9.66,-61.2],[b*8.5,9.62,-61.2],[b*8.3,9.54,-61.2],[b*8.14,9.3,-61.2],[b*8.04,9.1,-61.2],[b*7.7,9.05,-61.2],[b*7.25,9.03,-61.2],[b*6.86,9,-61.2]],[.34,.38,.4,.46,.55,.9,1.15,1.28],{speed:2.6,deep:.08,foam:.5});this.rb={trough:l([[-8,1.2,-4.55],[-8,1.2,-5.4],[-8,1.19,-6.8],[-8,1.18,-8],[-8,1.17,-8.46]],.52,{speed:1.9,deep:.15,foam:.45}),groove:l([[0,2.095,-33.26],[0,2.085,-33.42],[0,2.05,-33.6],[0,1.985,-33.8],[0,1.905,-34.02],[0,1.81,-34.3],[0,1.76,-34.6],[0,1.76,-36.5],[0,1.76,-38.72]],[.4,.41,.41,.4,.39,.37,.36,.36,.36],{speed:1.5,deep:.11,foam:.28,fade:.34}),grL:l([[0,1.76,-38.7],[-2,1.76,-38.7],[-3.9,1.76,-38.7],[-4.22,1.75,-38.7]],.27,{speed:1.4,deep:.11}),grR:l([[0,1.76,-38.7],[2,1.76,-38.7],[3.9,1.76,-38.7],[4.22,1.75,-38.7]],.27,{speed:1.4,deep:.11}),runnel:l([[0,6.66,-82.6],[0,6.66,-81],[0,6.655,-79],[0,6.65,-77],[0,6.62,-76.16]],.645,{speed:2,deep:.04,foam:.25}),stair:l(d,1.36,{speed:1.8,deep:.05,foam:.5}),inA:p(-1),inB:p(1)},this.uAmb={value:new O(.5,.8,.85)};let f=new at;f.setAttribute("position",new Ge(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),f.setAttribute("uv",new Ge(new Float32Array([0,0,2,0,0,2]),2)),this.comp=new Ie(f,new Ce({uniforms:{...Le,...t.uScene,uAmb:this.uAmb,uLampK:this.uLK={value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:df,transparent:!0,depthTest:!1,depthWrite:!1})),this.comp.frustumCulled=!1,this.comp.renderOrder=10,t.trans.add(this.comp),this.mist=new Ko(t.trans,{tDepth:t.uScene.tDepth,uRes:t.uScene.uRes,uNF:t.uScene.uNF});let u=(b,m,g,x,S,y)=>this.mist.add({p:b,e:m,n:g,size:x,up:S,seed:y});this.mi={lip:u([-8,-1,-9.8],[.7,.2,.5],6,.8,.7,1),sp:u([0,2.1,-28.5],[3.4,.15,3.4],10,1,.5,20),ga:u([-4.2,0,-61],[1.6,.3,1.8],15,1.9,1.5,40),gb:u([4.2,0,-61],[1.6,.3,1.8],15,1.9,1.5,60),al:u([0,6.7,-87],[3.6,.1,3.6],9,1,.5,80),ch:u([0,3.3,-63.2],[1.2,.1,.4],5,.7,.4,90)},this.lv=Ii.map(b=>a[b].start),this.act=[.5,.35,.35,.3],this.waves.active=[!0,!1,!1,!1],this.gpuDt=0,this.wheelW=0,this.tasks={},this.falls.uDepth=this.falls.uDepth,t.pre.push(b=>this.gpu(b)),r.uDepth.value=null,this.hero=null,this.rng=7}rnd(){return this.rng=this.rng*16807%2147483647,this.rng/2147483647}level(e){return this.hy.R[e].level}Q(e){return this.hy.K[e].open}ribbonGo(e,t,a){let i=this.rb[e];t&&!i.userData.on&&(i.userData.on=!0,i.userData.t0=a,i.visible=!0)}ribbonDone(e,t){let a=this.rb[e].userData;return!!a.on&&(t-a.t0)*a.speed>a.L}tick(e,t){let a=this.hy,i=this.L,n=this.falls,r=Math.max(1,Math.ceil(e/.02));for(let S=0;S<r;S++)a.step(e/r);Ii.forEach((S,y)=>{this.lv[y]=a.R[S].level});let o=a.K;this.ribbonGo("trough",o.gate.open>.3,t);let c=this.ribbonDone("trough",t);n.set("gate",o.gate.open,1.18,t),n.set("lip",c?o.gate.open:0,this.lv[0],t),["s1","s2","s3"].forEach(S=>n.set(S,o[S].open,this.lv[1],t));let h=Math.min(1,o.w_spring.Q/5)*(this.lv[1]>i.pools.spring.full-.03?1:0);this.over=h;let l=Math.min(o.s1.open,o.s2.open,o.s3.open);this.fq=(this.fq??0)+((l>.3&&this.lv[1]>1.5?1:0)-(this.fq??0))*Math.min(1,e*.9),n.set("fount",this.fq,4.7-.05,t),n.set("tier",this.fq>.5?1:0,this.lv[1],t),this.ribbonGo("groove",h>.1,t),this.ribbonDone("groove",t)&&(this.ribbonGo("grL",!0,t),this.ribbonGo("grR",!0,t));let d=this.ribbonDone("grL",t);this.bucketFlow=d?1:0,n.set("bucketL",this.bucketFlow,this.bucketY??.7,t),n.set("bucketR",this.bucketFlow,this.bucketY??.7,t),n.set("great_a",this.ribbonDone("inA",t)?o.great_a.open:0,this.lv[2],t),n.set("great_b",this.ribbonDone("inB",t)?o.great_b.open:0,this.lv[2],t),n.set("pearl",o.pearl.open,6.98,t);let p=this.lv[3]>i.pools.altar.full-.02&&o.pearl.open>.1;this.ribbonGo("runnel",p,t),this.ribbonGo("stair",this.ribbonDone("runnel",t),t),this.ribbonGo("inA",o.great_a.target>0,t),this.ribbonGo("inB",o.great_b.target>0,t),n.set("chute",this.ribbonDone("stair",t)?1:0,this.lv[2],t);for(let S of this.boils){let y=n[S.n],w=y.d,M=this.lv[S.pool],v=(w.v[1]+Math.sqrt(Math.max(0,w.v[1]**2+19.6*Math.max(w.p[1]-M,.02))))/9.8;S.e.u.uP.value.set(w.p[0]+w.v[0]*v,M+.01,w.p[2]+w.v[2]*v),n.set("b_"+S.n,y.open&&t>y.t0+v?y.flow:0,M,t)}for(let S in this.rb){let y=this.rb[S],w=y.userData;w.on&&(w.u.uHead.value=Math.min(1.2,(t-w.t0)*w.speed/w.L),w.u.uFlow.value=Math.min(1,(w.u.uFlow.value||.35)+e*.5))}let f=this.waves,u=(S,y,w,M,v,_,R=0)=>{let E=n[S];if(!E.open||t<E.t0+.3)return;let k=w*E.flow*e;for(;k>0&&!(k<1&&this.rnd()>k);){k--;let N=n.landing(E,this.rnd(),this.rnd());if(t<E.t0+N.T)continue;let I=this.rnd();f.drop(y,N.x,N.z,M*(.7+.6*I),-v*(.5+this.rnd()),_*(.6+.8*this.rnd()),R)}};u("lip",0,40,.3,.62,.11,.018);for(let S of["s1","s2","s3"])u(S,1,46,.3,.95,.4,.05),u(S,1,14,.62,.3,.16,.03);if(u("tier",1,70,.2,.42,.15,.018),u("great_a",2,74,.52,.72,.2,.04),u("great_b",2,74,.52,.72,.2,.04),u("chute",2,40,.24,.5,.12,.015),n.pearl.open&&t>n.pearl.t0+1.5){for(let S=46*n.pearl.flow*e;S>0;S--)if(S>=1||this.rnd()<S){let y=this.rnd()*6.283,w=f.pools[3].r0+.1+.25*this.rnd();f.drop(3,f.pools[3].cx+Math.cos(y)*w,f.pools[3].cz+Math.sin(y)*w,.16,-.4*(.5+this.rnd()),.07,.01)}}for(let S=0;S<4;S++)if(this.act[S]>.6&&this.rnd()<e*1.6){let y=f.pools[S],w=this.rnd()*6.283,M=Math.sqrt(this.rnd()),v=y.shape==="rect"?y.cx+(this.rnd()*2-1)*y.hx*.9:y.cx+Math.cos(w)*(y.r0?y.r0+(y.r-y.r0)*M:y.r*M),_=y.shape==="rect"?y.cz+(this.rnd()*2-1)*y.hz*.9:y.cz+Math.sin(w)*(y.r0?y.r0+(y.r-y.r0)*M:y.r*M);f.drop(S,v,_,.1,-.18,0,0)}let b=[o.gate.open>.2&&t>(n.lip.t0??1e9)?1:.5,Math.max(o.s1.open,o.s2.open,o.s3.open)>.3?1:.35,o.great_a.open>.2?1:.35,o.pearl.open>.2?1:.3];for(let S=0;S<4;S++)this.act[S]+=(b[S]-this.act[S])*Math.min(1,e*.7);let m=(S,y,w,M,v)=>f.flow[S][y].set(w-f.pools[S].cx,M-f.pools[S].cz,v,0);m(0,0,-8,-9.5,.9*n.lip.flow*(n.lip.open?1:0)),m(1,0,-2.6,-27,.5*o.s1.open),m(1,1,2.6,-27,.5*o.s2.open),m(1,2,-2.6,-30,.5*o.s3.open),m(2,0,-4.6,-61.2,1.5*o.great_a.open),m(2,1,4.6,-61.2,1.5*o.great_b.open),m(2,2,0,-63.2,.5*(n.chute.open?1:0)),m(3,0,0,-87,.4*o.pearl.open),this.wheelW+=((n.lip.open&&t>n.lip.t0+.4?1.35*o.gate.open:0)-this.wheelW)*Math.min(1,e*.8);let g=this.mi,x=(S,y)=>{S.k=(S.k??0)+(y-(S.k??0))*Math.min(1,e*.8),S.set(S.k)};x(g.lip,n.lip.open?.8*o.gate.open:0),x(g.sp,(o.s1.open+o.s2.open+o.s3.open)/3*.55),x(g.ga,o.great_a.open),x(g.gb,o.great_b.open),x(g.al,o.pearl.open*.7),x(g.ch,n.chute.open?.6:0),g.lip.u.uC.value.y=this.lv[0]+.25,g.ga.u.uC.value.y=g.gb.u.uC.value.y=this.lv[2]+.3,g.sp.u.uC.value.y=this.lv[1]+.15,this.gpuDt=Math.min(.05,this.gpuDt+e)}view(e,t){let a=e.position.z,i=[a>-34||this.force,a<6&&a>-58||this.force,a<-30||this.force,a<-58||this.force];for(let r=0;r<4;r++){let o=this.act[r]>.55&&i[r];this.waves.active[r]=o;let c=this.surf[r];c.userData.u.uLevel.value=this.lv[r],c.visible=[a>-45,a<8&&a>-66,a<-28,a<-44][r]||!!this.force;let h=this.L.pools[Ii[r]];Le.uPoolLv.value[r].set(this.lv[r],this.act[r],Math.max(Le.uPoolLv.value[r].z,this.lv[r]),Le.uPoolLv.value[r].w),c.userData.u.uTurb.value=Math.max(0,this.act[r]-.5)*1.4,c.userData.u.uAmb.value.copy(t[r]),c.userData.u.uLampK.value=Math.max(Le.uLamps.value[r].x,Le.uLamps.value[r].y)}let n=a>-17?0:a>-42?1:a>-76?2:3;this.uAmb.value.lerp(t[n],.1),this.uLK.value=Math.max(Le.uLamps.value[n].x,Le.uLamps.value[n].y);for(let r in this.rb)this.rb[r].userData.u.uAmb.value.copy(t[{trough:0,groove:1,grL:1,grR:1,stair:2,inA:2,inB:2,runnel:3}[r]]);this.comp.visible=this.falls.list.some(r=>r.mesh.visible)}gpu(e){let t=this.falls,a=this.pipe;t.uDepth.value=a.uScene.tDepth.value,t.uRes.value.set(a.W>>1,a.H>>1),t.uNF.value.copy(a.uScene.uNF.value),this.waves.update(e,this.gpuDt,this.lv),this.gpuDt=0}};var Zo=class{constructor(e,t){Object.assign(this,e),this.L=t,this.N=this.nx*this.nz,this.ok=new Uint8Array(this.N),this.comp=new Int16Array(this.N),this.clear=new Uint8Array(this.N),this.g=new Float32Array(this.N),this.par=new Int32Array(this.N),this.st=new Uint32Array(this.N),this.gen=0,this.key=""}ix(e,t){let a=Math.floor((e-this.x0)/this.c),i=Math.floor((t-this.z0)/this.c);return a<0||i<0||a>=this.nx||i>=this.nz?-1:i*this.nx+a}px(e){return this.x0+(e%this.nx+.5)*this.c}pz(e){return this.z0+(Math.floor(e/this.nx)+.5)*this.c}H(e){return this.h[e]/100}refresh(e){let t=`${e.moat|0}|${e.door|0}|${e.deep.toFixed(1)}`;if(t===this.key)return!1;this.key=t;let{ok:a,k:i,nx:n,nz:r}=this;for(let h=0;h<this.N;h++){let l=i[h],d=l>0;if(l===2&&(d=this.H(h)>e.deep-.1),l===3&&(d=!!e.moat),d&&!e.door){let p=this.pz(h);p<-40.6&&p>-41.6&&(d=!1)}a[h]=d?1:0}this.comp.fill(-1);let o=0,c=new Int32Array(this.N);this.size=[];for(let h=0;h<this.N;h++){if(!a[h]||this.comp[h]>=0)continue;let l=0,d=0;for(c[d++]=h,this.comp[h]=o;l<d;){let p=c[l++];for(let f of this.nb(p))this.comp[f]<0&&(this.comp[f]=o,c[d++]=f)}this.size[o++]=d}for(let h=0;h<this.N;h++){let l=3,d=h%n,p=h/n|0;for(let f=1;f<=2&&l===3;f++)for(let[u,b]of[[f,0],[-f,0],[0,f],[0,-f]]){let m=d+u,g=p+b;if(m<0||g<0||m>=n||g>=r||!a[g*n+m]){l=f;break}}this.clear[h]=l}return!0}nb(e){let t=[],{nx:a,nz:i,ok:n,h:r}=this,o=e%a,c=e/a|0,h=(b,m)=>{let g=o+b,x=c+m;if(g<0||x<0||g>=a||x>=i)return!1;let S=x*a+g;return n[S]&&Math.abs(r[S]-r[e])<=48?S:!1},l=h(1,0),d=h(-1,0),p=h(0,1),f=h(0,-1);l!==!1&&t.push(l),d!==!1&&t.push(d),p!==!1&&t.push(p),f!==!1&&t.push(f);let u;return l!==!1&&p!==!1&&(u=h(1,1))!==!1&&t.push(u),d!==!1&&p!==!1&&(u=h(-1,1))!==!1&&t.push(u),l!==!1&&f!==!1&&(u=h(1,-1))!==!1&&t.push(u),d!==!1&&f!==!1&&(u=h(-1,-1))!==!1&&t.push(u),t}near(e,t,a=-1,i=130){let n=-1,r=1e9,o=this.c,c=Math.floor((e-this.x0)/o),h=Math.floor((t-this.z0)/o);for(let l=0;l<i/o&&!(n>=0&&(l-1)*o>Math.sqrt(r));l++)for(let d=h-l;d<=h+l;d++)for(let p=c-l;p<=c+l;p+=d===h-l||d===h+l?1:Math.max(1,2*l)){if(p<0||d<0||p>=this.nx||d>=this.nz)continue;let f=d*this.nx+p;if(!this.ok[f]||a>=0&&this.comp[f]!==a)continue;let u=(this.px(f)-e)**2+(this.pz(f)-t)**2+(this.clear[f]<2?.02:0);u<r&&(r=u,n=f)}return n}at(e,t){let a=this.ix(e,t);return a>=0&&this.ok[a]?a:-1}height(e,t){let a=(e-this.x0)/this.c-.5,i=(t-this.z0)/this.c-.5,n=Math.floor(a),r=Math.floor(i),o=a-n,c=i-r,h=0,l=0,d=this.ix(e,t),p=d>=0&&this.k[d]?this.h[d]:null;for(let[f,u,b]of[[0,0,(1-o)*(1-c)],[1,0,o*(1-c)],[0,1,(1-o)*c],[1,1,o*c]]){let m=n+f,g=r+u;if(m<0||g<0||m>=this.nx||g>=this.nz)continue;let x=g*this.nx+m;!this.k[x]||p!==null&&Math.abs(this.h[x]-p)>48||(h+=this.h[x]*b,l+=b)}return l>.01?h/l/100:(p??0)/100}line(e,t){let a=this.px(e),i=this.pz(e),n=this.px(t),r=this.pz(t),o=Math.ceil(Math.hypot(n-a,r-i)/.12),c=e;for(let h=1;h<=o;h++){let l=this.ix(a+(n-a)*h/o,i+(r-i)*h/o);if(l<0||!this.ok[l]||Math.abs(this.h[l]-this.h[c])>48||this.clear[l]<2&&this.clear[e]>1&&this.clear[t]>1)return!1;c=l}return!0}path(e,t){if(e<0||t<0||this.comp[e]!==this.comp[t])return null;let{g:a,par:i,st:n,nx:r}=this,o=++this.gen,c=t%r,h=t/r|0,l=[],d=[],p=(S,y)=>{let w=l.length;for(l.push(S),d.push(y);w;){let M=w-1>>1;if(d[M]<=d[w])break;[d[M],d[w]]=[d[w],d[M]],[l[M],l[w]]=[l[w],l[M]],w=M}},f=()=>{let S=l[0],y=l.pop(),w=d.pop();if(l.length){l[0]=y,d[0]=w;let M=0;for(;;){let v=2*M+1;if(v>=l.length||(v+1<l.length&&d[v+1]<d[v]&&v++,d[v]>=d[M]))break;[d[v],d[M]]=[d[M],d[v]],[l[v],l[M]]=[l[M],l[v]],M=v}}return S},u=S=>{let y=Math.abs(S%r-c),w=Math.abs((S/r|0)-h);return Math.max(y,w)+.414*Math.min(y,w)};a[e]=0,n[e]=o,i[e]=-1,p(e,u(e));let b=new Uint8Array(this.N);for(;l.length;){let S=f();if(b[S])continue;if(b[S]=1,S===t)break;let y=S%r,w=S/r|0;for(let M of this.nb(S)){if(b[M])continue;let v=M%r!==y&&(M/r|0)!==w?1.414:1,_=a[S]+v*(this.clear[M]===1?1.9:this.clear[M]===2?1.2:1);(n[M]!==o||_<a[M])&&(n[M]=o,a[M]=_,i[M]=S,p(M,_+u(M)))}}if(!b[t])return null;let m=[];for(let S=t;S>=0;S=i[S])m.push(S);m.reverse();let g=[e],x=0;for(;x<m.length-1;){let S=Math.min(m.length-1,x+90);for(;S>x+1&&!this.line(m[x],m[S]);)S-=S-x>12?5:1;g.push(m[S]),x=S}return g.map(S=>[this.px(S),this.pz(S)])}};var Bh=s=>s*s*(3-2*s),Ji=(s,e,t,a)=>s+(e-s)*(1-Math.exp(-t*a)),bi=(s,e,t)=>new O(s,e,t),Qo=class{constructor(e){this.cam=e,this.yaw=Math.PI,this.pitch=.2,this.dist=5.6,this.tgt=bi(0,1,10),this.k=0,this.shot=null,this.idle=9,this.pos=bi(0,0,0),this.look=bi(0,0,0),this.zoom=1,this.shake=0,this.fovBase=42}off(e,t){let a=Math.atan2(e.x-t[0],e.z-t[2])-this.yaw;return Math.atan2(Math.sin(a),Math.cos(a))}sweep(e,t){this.sw={a:this.yaw,d:e,t:0,s:t,p:this.pitch}}drag(e,t){this.sw=null,this.di=0,this.yaw-=e*.0052,this.pitch=Math.min(1.15,Math.max(-.62,this.pitch+t*.004)),this.idle=0,this.shot&&this.shot.t>.8&&this.endShot()}show(e,t,a=4,i={}){this.shot={p:bi(...e),l:typeof t=="function"?t:()=>t,d:a,t:0,fov:i.fov??42,drift:i.drift??[0,0,0],in:i.in??1.1,out:i.out??1.2},this.k<.02&&(this.k=.02),this.q=this.q??null,this.from={p:this.cam.position.clone(),l:this.lastL.clone(),fov:this.cam.fov},this.kk=0}endShot(){this.shot&&(this.from={p:this.cam.position.clone(),l:this.lastL.clone(),fov:this.cam.fov},this.outD=this.shot.out,this.shot=null,this.kk=0)}path(e,t,a,i){let n=this.from;if(n.arc===void 0){let p=e.x-i.x,f=e.z-i.z,u=t.x-e.x,b=t.z-e.z,m=u*u+b*b||1,g=Math.min(1,Math.max(0,-(p*u+f*b)/m)),x=Math.hypot(p+u*g,f+b*g),S=Math.hypot(p,f),y=Math.hypot(t.x-i.x,t.z-i.z);n.arc=x<1.9&&Math.min(S,y)>.8&&Math.max(S,y)<16;let w=Math.atan2(t.x-i.x,t.z-i.z)-Math.atan2(p,f);n.sgn=Math.sin(w)>=0?1:-1;let M=this.avoid;if(M&&Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))>2.2){let v=Math.atan2(M[0]-i.x,M[1]-i.z)-Math.atan2(p,f);n.sgn=Math.sin(v)>=0?-1:1}}if(!n.arc)return e.clone().lerp(t,a);let r=Math.hypot(e.x-i.x,e.z-i.z),o=Math.hypot(t.x-i.x,t.z-i.z),c=Math.atan2(e.x-i.x,e.z-i.z),h=Math.atan2(t.x-i.x,t.z-i.z)-c;h=Math.atan2(Math.sin(h),Math.cos(h)),h*n.sgn<-.6&&(h+=2*Math.PI*n.sgn),n.slow=1.45;let l=Math.max(r+(o-r)*a,Math.min(r,o,2.6)),d=c+h*a;return bi(i.x+Math.sin(d)*l,e.y+(t.y-e.y)*a,i.z+Math.cos(d)*l)}update(e,t,a){this.idle+=e,this.di=(this.di??9)+e;let i=this.shot;if(this.tgt.x=Ji(this.tgt.x,t.x,7,e),this.tgt.z=Ji(this.tgt.z,t.z,7,e),this.tgt.y=Ji(this.tgt.y,t.y+.92,5,e),this.sw){let y=this.sw;y.t=Math.min(1,y.t+e/y.s);let w=Bh(y.t);this.yaw=y.a+y.d*w,this.pitch=y.p+(.2-y.p)*w,y.t>=1&&(this.sw=null)}else if(this.idle>1.6&&t.speed>.3){let y=t.yaw+Math.PI-this.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));let w=Math.abs(y)>2.5?.25:1;this.yaw+=y*(1-Math.exp(-.85*w*Math.min(1,t.speed/2)*e)),this.pitch=Ji(this.pitch,.2,.5,e)}let n=Math.max(0,Math.min(1,(-76.6-this.tgt.z)/1.6))*Math.max(0,Math.min(1,(this.tgt.z+82.4)/1.4))*Math.max(0,Math.min(1,(-Math.cos(this.yaw)-.1)/.5))*Math.max(0,Math.min(1,(2.9-Math.abs(this.tgt.x))/1.2));this.lift=Ji(this.lift??0,n,4,e);let r=this.dist*this.zoom*(1-.12*this.lift),o=Math.max(this.pitch,this.pitch+(.46-this.pitch)*this.lift),c=Math.cos(o),h=r,l=Math.sin(this.yaw)*c,d=Math.cos(this.yaw)*c,p=Math.sin(o),f=(y,w,M,v)=>w>1e-4?(v-y)/w:w<-1e-4?(M-y)/w:99,u=this.tgt.z<-76?9.6:this.tgt.z<-48&&this.tgt.z>-69?8.8:12;h=Math.min(h,Math.max(1.2,f(this.tgt.x,l,-u,u)),Math.max(1.2,f(this.tgt.z,d,-97.5,19)));for(let[y,w]of[[-41,-42.1]]){let M=this.tgt.z>(y+w)/2?y+.35:w-.35,v=this.tgt.z>(y+w)/2?w:y,_=this.tgt.z+d*h;if((this.tgt.z-y)*(_-y)<0||(this.tgt.z-w)*(_-w)<0){let R=(v-this.tgt.z)/d,E=this.tgt.x+l*Math.min(R,h);Math.abs(E)>1.75&&(h=Math.min(h,Math.max(1.5,(M-this.tgt.z)/d)))}}this.cd=this.cd===void 0?h:h<this.cd?Ji(this.cd,h,9,e):Ji(this.cd,h,2,e),h=this.cd,this.pos.set(this.tgt.x+l*h,this.tgt.y+p*h+.25,this.tgt.z+d*h);let b=-99,m=a.ix(this.pos.x,this.pos.z);m>=0&&a.k[m]&&(b=a.H(m)),this.pos.y=Math.max(this.pos.y,b+.35,t.y+.28),this.look.set(this.tgt.x,this.tgt.y+.18+Math.max(0,-this.pitch)*2.2,this.tgt.z);let g=this.pos,x=this.look,S=this.fovBase;if(i){i.t+=e;let y=i.t/i.d,w=bi(i.p.x+i.drift[0]*y,i.p.y+i.drift[1]*y,i.p.z+i.drift[2]*y),M=i.l(i.t);this.sl=this.sl??bi(...M),i.t<=e*1.5&&this.sl.set(...M),this.sl.lerp(bi(...M),1-Math.exp(-5*e)),this.kk=Math.min(1,i.t/(i.in*(this.from.slow??1)));let v=Bh(this.kk);g=this.path(this.from.p,w,v,t),x=this.from.l.clone().lerp(this.sl,v),S=this.from.fov+(i.fov-this.from.fov)*v,i.t>=i.d&&this.endShot()}else if(this.from){this.kk=Math.min(1,this.kk+e/((this.outD??1.1)*(this.from.slow??1)));let y=Bh(this.kk);g=this.path(this.from.p,this.pos,y,t),x=this.from.l.clone().lerp(this.look,y),S=this.from.fov+(this.fovBase-this.from.fov)*y,this.kk>=1&&(this.from=null)}this.cam.position.copy(g),this.lastL=(this.lastL??bi()).copy(x),this.cam.lookAt(x),Math.abs(this.cam.fov-S)>.01&&(this.cam.fov=S,this.cam.updateProjectionMatrix()),Le.uFocus.value.set(t.x,t.y+.75,t.z,i?0:1)}snap(e){this.tgt.set(e.x,e.y+.92,e.z),this.cd=void 0,this.shot=null,this.from=null,this.sl=void 0}};var Ot=O,ks=kt,u0=`
#include <skinning_pars_vertex>
attribute vec4 color;
#ifdef MORPH
attribute vec3 m0,m1,m2;uniform vec3 uM;
#endif
#ifdef HAIR
attribute vec4 aux;varying vec4 vT;
#endif
#ifdef EYES
attribute vec4 aux;varying float vS;
#endif
varying vec3 vW,vN,vC,vL;varying float vA;varying vec2 vUv;
void main(){ vec3 p=position,n=normal;
#ifdef MORPH
 p+=m0*uM.x+m1*uM.y+m2*uM.z;
#endif
 vL=p;vUv=uv;vC=color.rgb*color.rgb;vA=color.a;
 #include <skinbase_vertex>
 vec4 sv=bindMatrix*vec4(p,1.);vec4 s=boneMatX*sv*skinWeight.x+boneMatY*sv*skinWeight.y+boneMatZ*sv*skinWeight.z+boneMatW*sv*skinWeight.w;
 mat4 sm=boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w;
 vec4 w=modelMatrix*(bindMatrixInverse*s);mat3 m3=mat3(modelMatrix)*mat3(sm);vN=normalize(m3*n);
#ifdef HAIR
 vT=vec4(normalize(m3*aux.xyz),aux.w);
#endif
#ifdef EYES
 vS=aux.x;
#endif
 vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,b0=`varying vec3 vW,vN,vC,vL;varying float vA;varying vec2 vUv;uniform vec2 uGaze;uniform float uCrown;
#ifdef HAIR
varying vec4 vT;
#endif
#ifdef EYES
varying float vS;
#endif
void main(){ vec3 n=normalize(vN),V=cameraPosition-vW;V=normalize(V);if(dot(n,V)<-.02)n=-n;float nv=sat(dot(n,V));Lit L=probeLit(vW);vec3 alb=vC;float rough=.5,under;vec3 wl=waterLight(vW,n,alb,rough,L.sun*uSunDir.y,under);float ca=mix(1.,seaCaustic(vW),.7);
 float sh=mix(.35,1.,heroShadow(vW+n*.012,n));vec3 amb=max(L.amb,vec3(.10,.20,.22))*mix(.62,1.18,n.y*.5+.5)+vec3(.05,.045,.04);vec3 sun=uSunCol*L.sun*ca*sh/3.14159;vec3 lamp=L.lamp*(.8+.3*nv);float nl=dot(n,uSunDir);vec3 R=reflect(-V,n);vec3 env=seaBase(R.y*.85+.1);vec3 c;
 vec3 rimc=mix(vec3(.55,.95,.98),vec3(1.,.95,.8),L.sun)*(.25+L.amb.g*.5+L.sun*.35);float rim=pow(1.-nv,3.)*sat(.55+.45*n.y);
#if defined(SKIN)
 vec3 d3=vec3(sat((nl+.45)/1.45),sat((nl+.22)/1.22),sat((nl+.14)/1.14));d3=d3*d3*(3.-2.*d3)*.35+d3*.65; c=alb*(amb*vec3(1.24,1.0,.90)+sun*d3*vec3(1.06,1.,.95)+lamp+wl*.6)+alb*vec3(.055,.018,.012)*(1.-nv)*(amb+sun);c+=env*(.018+.20*pow(1.-nv,5.))*1.1;c+=uSunCol*L.sun*sh*ggx(n,V,uSunDir,.42)*.016;c+=rimc*rim*.13;
#elif defined(HAIR)
 float st=noise(vec2(vUv.x*34.+vT.w*50.,vUv.y*.9+vT.w*9.))*.6+noise(vec2(vUv.x*90.+vT.w*80.,vUv.y*1.7))*.4;vec3 T=normalize(vT.xyz+n*(st-.5)*.42);alb*=.74+.52*st;alb=mix(alb,alb*vec3(1.08,.90,.72),(1.-nv)*.35);
 float th=dot(T,uSunDir);float dif=sqrt(max(1.-th*th,0.))*sat(nl*.6+.55);vec3 H=normalize(uSunDir+V);float a=dot(normalize(T+n*.10),H),b=dot(normalize(T-n*.16),H);float s1=pow(max(1.-a*a,0.),46.),s2=pow(max(1.-b*b,0.),16.);
 vec3 Hy=normalize(vec3(0.,1.,0.)+V*.8);float ay=dot(normalize(T+n*.12),Hy);float s3=pow(max(1.-ay*ay,0.),26.);c=alb*(amb+sun*dif+lamp+wl*.5);c+=(sun*(s1*.34+s2*alb*.85)+amb*s3*(alb*.9+.10)*.75+lamp*s3*alb*.5)*(.55+.6*st)*sat(nl*.5+.8);c+=rimc*rim*alb*.75;
#elif defined(EYES)
 float gs=1.;vec2 q=vUv-uGaze*vec2(1.,1.);float r=length(q);float an=atan(q.y,q.x);float ir=.575,pu=.235;vec3 wh=vec3(.86,.90,.91)*(.80+.20*smoothstep(.95,.35,length(vUv)));wh=mix(wh,vec3(.80,.62,.58),smoothstep(.55,.95,abs(vUv.x))*.25);
 float fb=.55+.45*noise(vec2(an*6.,r*4.));vec3 iris=mix(vec3(.030,.23,.30),vec3(.16,.62,.60),smoothstep(.12,-.55,q.y/ir)*.85+.22*fb*smoothstep(pu,ir,r));iris=mix(iris,vec3(.95,.80,.45),.16*smoothstep(pu+.12,pu,r));iris*=mix(1.,.22,smoothstep(ir-.12,ir,r));
 float aa=fwidth(r)*1.2+.006;vec3 e=mix(iris,vec3(.012,.018,.035),smoothstep(pu+aa,pu-aa,r));e=mix(e,wh,smoothstep(ir-aa,ir+aa,r));float lid=smoothstep(.62,.18,vUv.y+.05*0.);e*=mix(.50,1.,lid);
 c=e*(amb*.95+sun*sat(nl*.5+.6)*.8+lamp)*1.12;vec2 h1=q-vec2(-.20,.235),h2=q-vec2(.20,-.20);c+=vec3(1.,.99,.95)*(smoothstep(.125,.085,length(h1*vec2(1.,.92)))*1.35+smoothstep(.062,.036,length(h2))*.7)*(.55+.45*sat(L.amb.g+L.sun));c+=env*(.03+.35*pow(1.-nv,4.));
#elif defined(DRESS)
 vec2 w=vUv*vec2(420.,160.);float wv=.5+.5*sin(w.x)*sin(w.y);float gold=step(vA,.35);float trans=.35*sat(-nl*.6+.2);float d=sat((nl+.28)/1.28)+trans;vec3 ir=.5+.5*cos(6.2831*(nv*1.35+vL.y*1.2+vec3(0.,.33,.62)));alb*=mix(vec3(1.),.88+.24*ir,.55*vA);c=alb*(amb*1.05+sun*d+lamp+wl*.7);
 float sheen=pow(1.-nv,2.6);c+=(alb*.45+.12)*(amb*.9+sun*.25)*sheen;c+=mix(vec3(1.),ir,.7)*env*.16*pow(1.-nv,2.)*(.6+.5*wv);float gl=pow(sat(noise(vL.xy*430.+vL.z*300.)-.72)*3.6,3.)*pow(sat(dot(n,normalize(V+uSunDir*.7))),6.);c+=vec3(1.,.96,.88)*gl*(.35+L.sun*.9)*vA;
 vec3 g=alb*(env*1.5+amb*.35)+uSunCol*L.sun*sh*ggx(n,V,uSunDir,.28)*alb*.35;c=mix(c,g+alb*lamp,gold*.75);c+=rimc*rim*.10;
#elif defined(JEWEL)
 float pearl=step(vA,.05),gold=step(.75,vA);vec3 ir=.5+.5*cos(6.2831*(nv*.9+vec3(.1,.40,.72)));vec3 pc=mix(alb,ir,.18)*(amb*1.05+sun*sat((nl+.3)/1.3)+lamp)+env*(.10+.7*pow(1.-nv,4.));vec3 h=normalize(V+vec3(-.2,.9,.4));pc+=vec3(1.,.97,.9)*pow(sat(dot(n,h)),70.)*.8;vec3 g=alb*(env*1.7+amb*.4+lamp+sun*.25)+uSunCol*L.sun*sh*ggx(n,V,uSunDir,.22)*alb*.6;vec3 s=alb*(amb+sun*sat((nl+.3)/1.3)+lamp)+ir*env*.35;c=mix(mix(s,g,gold),pc,pearl);
 c+=uCrown*pearl*vec3(1.,.90,.72)*.18*(.75+.25*sin(uTime*3.+vL.x*40.));
#else
 c=alb*(amb+sun*sat((nl+.3)/1.3)+lamp);c+=env*.04;
#endif
 gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.);}`,Ci=(s,e=Ya,t={})=>new Ce({uniforms:rt({uGaze:{value:new xe},uCrown:{value:0},uM:{value:new Ot(0,1,0)},...t}),vertexShader:ei(s)+Pe+u0,fragmentShader:ei({...s,USE_WATERLIGHT:!0,USE_HEROSHADOW:!0})+Pe+As+b0,side:e}),$o=new ks,ff=new ks,Ts=new Ot,uf=new Ot,bf=new Ot,Fn=new Ae,Rs=(s,e,t,a)=>s+(e-s)*(1-Math.exp(-t*a)),Pi=(s,e,t)=>(t=Math.min(1,Math.max(0,(t-s)/(e-s))),t*t*(3-2*t)),ec=class{constructor(e,t,a,i){this.root=new Ja,a.add(this.root);let n=this.B=t.bones.map(u=>{let b=new Mn;return b.name=u.n,b.userData.q=new Ot(...u.q),b});this.b={},t.bones.forEach((u,b)=>{this.b[u.n]=n[b];let m=u.p;m<0?(this.root.add(n[b]),n[b].position.copy(n[b].userData.q)):(n[m].add(n[b]),n[b].position.copy(n[b].userData.q).sub(n[m].userData.q))});for(let u of n)u.userData.r=u.position.clone();this.root.updateMatrixWorld(!0);let r=this.sk=new is(n);this.uM={value:new Ot(0,1,0)},this.uGaze={value:new xe},this.uCrown={value:0};let o={uM:this.uM,uGaze:this.uGaze,uCrown:this.uCrown},c={pr_head:Ci({SKIN:!0,MORPH:!0},0,o),pr_skin:Ci({SKIN:!0},0),pr_hair:Ci({HAIR:!0},2),pr_dress:Ci({DRESS:!0},2),pr_jewel:Ci({JEWEL:!0},2,o),pr_eyes:Ci({EYES:!0},0,o),pr_lash:Ci({MORPH:!0},2,o),pr_mouth:Ci({},2)},h=this.castM=new Ce({vertexShader:`precision highp float;
#include <skinning_pars_vertex>
varying float z;void main(){
#include <skinbase_vertex>
vec4 v=vec4(position,1.);vec4 s=boneMatX*v*skinWeight.x+boneMatY*v*skinWeight.y+boneMatZ*v*skinWeight.z+boneMatW*v*skinWeight.w;gl_Position=projectionMatrix*viewMatrix*modelMatrix*s;z=gl_Position.z/gl_Position.w*.5+.5;}`,fragmentShader:"precision highp float;varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}",side:2});this.croot=new Ja,i.add(this.croot),this.meshes={};for(let u in c){let b=new yn(e[u].g,c[u]);if(e[u].g.attributes.color||e[u].g.setAttribute("color",new Ge(new Uint8Array(e[u].nv*4).fill(255),4,!0)),b.bind(r,new Ae),b.bindMode="detached",b.bindMatrixInverse.identity(),b.frustumCulled=!1,a.add(b),b.matrixAutoUpdate=!1,b.matrix.identity(),this.meshes[u]=b,["pr_hair","pr_dress","pr_skin","pr_head"].includes(u)){let m=new yn((e[u+"_lo"]??e[u]).g,h);m.bind(r,new Ae),m.bindMode="detached",m.bindMatrixInverse.identity(),m.frustumCulled=!1,m.matrixAutoUpdate=!1,i.add(m)}}this.x=0,this.y=0,this.z=0,this.yaw=Math.PI,this.speed=0,this.ph=0,this.w=0,this.act=null,this.t=0,this.blink=2,this.look=null,this.lx=0,this.ly=0,this.smile=.55,this.smileT=.55,this.mouth=0,this.hop=0,this.arm={L:{w:0,t:new Ot},R:{w:0,t:new Ot}},this.spin=0,this.happy=0;let l=t.strand,d=l.map((u,b)=>b).sort((u,b)=>Math.abs(b-11.6)-Math.abs(u-11.6));this.sp=d.map(u=>new Ot(...l[u]).sub(this.b.chest.userData.q)),this.sk_=l.map(()=>0);let p=new ta(1,12,9);p.setAttribute("glow",new ht(new Float32Array(24),1)),this.strand=new Et(p,Nn({hue:.1}),24),this.strand.frustumCulled=!1,this.strand.count=0,this.b.chest.add(this.strand),this.pearls=0,this.ch=[];let f=(u,b)=>{let m=u.map((g,x)=>{let S=this.b[g],y=this.b[u[x+1]],w=y?y.userData.r.clone():S.userData.r.clone().normalize().multiplyScalar(b.tip);return{b:S,d:w,l:w.length(),dn:w.clone().normalize(),p:new Ot,v:new Ot,...b,i:x}});this.ch.push(m)};for(let u=0;u<12;u++)f([0,1,2,3].map(b=>`sk${u}_${b}`),{tip:.1,st:62,dr:6.5,g:.8,lim:[.34,.3,.34,.42],w:.012});for(let u=0;u<3;u++)f([0,1,2,3,4].map(b=>`hr${u}_${b}`),{tip:.1,st:26,dr:4,g:1.2,lim:[.12,.3,.42,.55,.6],w:.02,back:!0});for(let u=0;u<2;u++)f([0,1,2].map(b=>`bw${u}_${b}`),{tip:.12,st:24,dr:3.6,g:1,lim:[.4,.6,.7],w:.03});this.reset=!0,this.legs={}}place(e,t,a,i){this.x=e,this.y=t,this.z=a,i!==void 0&&(this.yaw=i),this.reset=!0}play(e,t,a={}){this.act={n:e,d:t,t:0,...a}}rot(e,t,a,i){this.b[e].quaternion.setFromEuler(new Ut(t,a,i,"YXZ"))}ik(e,t,a){if(a<.002)return;let i=this.b["arm"+e],n=this.b["fore"+e],r=this.b["hand"+e],o=i.parent;Fn.copy(o.matrixWorld).invert();let c=Ts.copy(t).applyMatrix4(Fn).sub(i.position),h=n.userData.r.length(),l=r.userData.r.length()+.035,d=Math.min(Math.max(c.length(),Math.abs(h-l)+.02),(h+l)*.995),p=c.normalize(),f=(h*h+d*d-l*l)/(2*h*d),u=Math.sqrt(Math.max(0,1-f*f)),b=e==="L"?1:-1,m=uf.set(.55*b,-.8,-.45);m.addScaledVector(p,-m.dot(p)).normalize();let g=bf.copy(p).multiplyScalar(h*f).addScaledVector(m,h*u),x=n.userData.r.clone().normalize(),S=new ks().setFromUnitVectors(x,g.clone().normalize()),y=p.clone().multiplyScalar(d).sub(g).normalize().applyQuaternion(S.clone().invert()),w=new ks().setFromUnitVectors(r.userData.r.clone().normalize(),y);i.quaternion.slerp(S,a),n.quaternion.slerp(w,a),r.quaternion.slerp($o.setFromEuler(new Ut(-.5,0,0)),a*.8)}update(e,t){this.t=t;let a=this.b,i=this.act;i&&(i.t+=e,i.t>=i.d&&(this.act=null));let n=Math.min(1,this.speed/1.4);this.w=Rs(this.w,n,9,e);let r=this.w,o=Pi(2.2,3.2,this.speed);this.ph+=e*this.speed*Math.PI/(.5+.16*o);let c=Math.sin(this.ph),h=Math.cos(this.ph),l=Math.sin(t*1.9),d=1-r,p=(Math.abs(h)*.03-.012)*r*(1+o*.7),f=.05*r+.07*o,u=0,b=0,m=d*.012*Math.sin(t*.9),g=0,x=0,S=0,y=0,w={L:[-c*(.42+.25*o)*r-.02,0,.06*r+.05*d+.02*l*d],R:[c*(.42+.25*o)*r-.02,0,-.06*r-.05*d-.02*l*d]},M={L:-.28*r-.22-.35*o,R:-.28*r-.22-.35*o},v=0,_=0;this.smileT=.5+this.happy*.5,this.happy=Math.max(0,this.happy-e*.35);let R=this.happy>.3?.55:0;if(i){let P=i.t/i.d,F=Pi(0,.22,P)*Pi(1,.8,P);if(i.n==="turn"){let z=i.p,V=[Math.cos(this.yaw),-Math.sin(this.yaw)],j=[Math.sin(this.yaw),Math.cos(this.yaw)],J=Math.PI/3,ie=i.spin?.()??0;for(let[fe,Ue]of[["L",-1.22],["R",Math.PI+.06]]){let q=((-ie-Ue)%J+J)%J,ae=1-q/J,ge=0;if(ae>.74){let oe=(ae-.74)/.26,je=oe*oe*(3-2*oe);q+=(J-q)*je,ge=Math.sin(oe*Math.PI)*.055}q+=Ue;let Ee=-.022-ge;this.arm[fe].t.set(z[0]+V[0]*Math.cos(q)*.262+j[0]*Ee,z[1]+Math.sin(q)*.262,z[2]+V[1]*Math.cos(q)*.262+j[1]*Ee)}v=_=F,f+=.16*F,u=Math.sin(ie*6)*.07*F,g=-.05*F}if(i.n==="touch"&&(_=F,this.arm.R.t.set(...i.p),f+=.13*F,g=.05*F),i.n==="offer"){v=_=F;let L=[Math.sin(this.yaw),Math.cos(this.yaw)],z=[Math.cos(this.yaw),-Math.sin(this.yaw)];for(let[V,j]of[["L",.13],["R",-.13]])this.arm[V].t.set(this.x+L[0]*.34+z[0]*j,this.y+.82+.12*P,this.z+L[1]*.34+z[1]*j);g=-.1*F}if(i.n==="raise"){let L=Pi(.02,.2,P)*Pi(1,.86,P);v=_=L;let z=[Math.sin(this.yaw),Math.cos(this.yaw)],V=[Math.cos(this.yaw),-Math.sin(this.yaw)];for(let[j,J]of[["L",.205],["R",-.205]])this.arm[j].t.set(this.x+z[0]*.05+V[0]*J,this.y+1.36,this.z+z[1]*.05+V[1]*J);g=-.16*L,this.happy=Math.max(this.happy,.9*L),R=.6*L}if(i.n==="cheer"){let L=F;w.L=[-.25*L,0,2.05*L+w.L[2]*(1-L)],w.R=[-.25*L,0,-2.05*L+w.R[2]*(1-L)],M.L=M.R=-.45*L,b=Math.abs(Math.sin(i.t*5.6))*.13*L,g=-.16*L,this.happy=Math.max(this.happy,.9*L),R=.9*L}i.n==="spin"?(this.spin=Pi(.05,.95,P)*Math.PI*4,w.L=[0,0,.95*F+.05],w.R=[0,0,-.95*F-.05],M.L=M.R=-.15,g=-.12*F,this.happy=Math.max(this.happy,F),R=.6*F,b=.02*F):this.spin=0,i.n==="wave"&&(w.R=[-.35*F,0,-2.3*F-.05],M.R=-.5*F,a.foreR.userData.wz=Math.sin(i.t*9)*.45*F,this.happy=Math.max(this.happy,.7*F),S=.08*F,R=.4*F),i.n==="pick"&&(y=Math.sin(Math.min(1,P)*Math.PI)*.16,f+=y*2.1,_=Pi(.05,.4,P)*Pi(1,.7,P),this.arm.R.t.set(...i.p),g=-.2*y),i.n==="hop"&&(b=Math.sin(Math.min(1,P)*Math.PI)*.32,w.L[2]+=.7*F,w.R[2]-=.7*F,this.happy=Math.max(this.happy,.5*F)),i.n==="wow"&&(w.L=[-1.25*F,0,.35*F],w.R=[-1.25*F,0,-.35*F],M.L=M.R=-1.65*F,g=-.16*F,this.happy=Math.max(this.happy,.8*F),R=F)}else this.spin=0;{let P=this.strand;P.count=this.pearls,P.visible=this.pearls>0;let F=!1;for(let L=0;L<24;L++){let z=L<this.pearls?1:0;if(this.sk_[L]!==z&&(this.sk_[L]=z?Math.min(1,this.sk_[L]+e*2.2):0,F=!0),z){let V=this.sk_[L],j=V<1?1+1.6*Math.sin(V*Math.PI)*(1-V):1;Fn.makeScale(.0072*j*V**.3,.0072*j*V**.3,.0072*j*V**.3).setPosition(this.sp[L]),P.setMatrixAt(L,Fn)}}F&&(P.instanceMatrix.needsUpdate=!0)}this.root.position.set(this.x,this.y+b,this.z),this.root.rotation.set(0,this.yaw+this.spin,0);let E=a.hips;E.position.set(m*2+c*.01*r,E.userData.r.y+p-y+l*.0015,0),E.position.z=E.userData.r.z,E.quaternion.setFromEuler(new Ut(f*.35,c*.1*r,h*.035*r+m,"YXZ")),this.rot("spine",f*.4+.01*l,u*.5-c*.06*r,-h*.02*r-m),this.rot("chest",f*.35+.014*l,u*.6-c*.1*r,-h*.025*r-m*.5);for(let[P,F]of[["L",1],["R",-1]]){let L=w[P];this.rot("arm"+P,L[0],L[1],L[2]),this.rot("fore"+P,M[P],0,P==="R"?a.foreR.userData.wz??0:0),this.rot("hand"+P,.06,0,0);let z=F*c,V=Math.max(0,-F*h);this.rot("leg"+P,(-z*(.5+.2*o)-.1*V)*r-y*2.4,0,0),this.rot("shin"+P,(V*.85+.1)*r+y*4.4,0,0),this.rot("foot"+P,.22*z*r-y*1.6,0,0)}a.foreR.userData.wz=0;let k=Math.sin(t*.37)*.12*d,N=.02;if(this.look){let P=this.look[0]-this.x,F=this.look[2]-this.z,L=this.look[1]-(this.y+1),z=Math.atan2(P,F)-this.yaw;z=Math.atan2(Math.sin(z),Math.cos(z)),Math.abs(z)<2.2&&(k=Math.max(-1,Math.min(1,z)),N=-Math.max(-.5,Math.min(.75,Math.atan2(L,Math.hypot(P,F)))))}this.lx=Rs(this.lx,k,5,e),this.ly=Rs(this.ly,N,5,e),this.rot("neck",this.ly*.35+g*.4-f*.5,this.lx*.35,S*.4),this.rot("head",this.ly*.55+g*.6-f*.5,this.lx*.5+c*.03*r,S*.6+.03*Math.sin(t*.53)*d),this.uGaze.value.set(Math.sin(this.lx*.3+Math.sin(t*.37)*.03),-Math.sin(this.ly*.28)+.015),this.root.updateMatrixWorld(!0),this.ik("L",this.arm.L.t,v),this.ik("R",this.arm.R.t,_);for(let P of["L","R"])a["slv"+P].quaternion.identity().slerp(a["arm"+P].quaternion,.56);a.clavL.updateMatrixWorld(!0),a.clavR.updateMatrixWorld(!0),this.blink-=e,this.blink<0&&(this.blink=1.8+Math.random()*3.4);let I=this.blink<.16?Math.sin(this.blink/.16*Math.PI):0;this.smile=Rs(this.smile,this.smileT,6,e),this.mouth=Rs(this.mouth,R,9,e),this.uM.value.set(Math.min(1,Math.max(I,(this.happy>.85,0))+this.smile*.06),1-this.mouth,this.smile),this.springs(Math.min(e,.04),t)}springs(e,t){let a=this.b.chest.matrixWorld,i=Math.sin(this.yaw+this.spin),n=Math.cos(this.yaw+this.spin),r=new Ot,o=new ks,c=new Ot,h=new Ot,l=new Ot,d=e>.017?2:1,p=e/d;if(this.reset||this.lp&&Math.hypot(this.x-this.lp[0],this.z-this.lp[2],this.y-this.lp[1])>.9){this.reset=!1;for(let f of this.ch)for(let u of f)u.b.quaternion.identity(),u.b.updateMatrixWorld(!0),u.p.copy(u.d).applyMatrix4(u.b.matrixWorld),u.v.set(0,0,0)}this.lp=[this.x,this.y,this.z];for(let f=0;f<d;f++)for(let u of this.ch)for(let b of u){let m=b.b.parent.matrixWorld;m.decompose(r,o,c),r.copy(b.b.position).applyMatrix4(m),l.copy(b.dn).applyQuaternion(o);let g=Math.sin(t*1.3+b.i*.7+r.x)*b.w,x=Math.cos(t*1.1+b.i*.5+r.z)*b.w;h.copy(l).multiplyScalar(b.l).add(r),b.v.x+=((h.x-b.p.x)*b.st+g*9)*p,b.v.y+=((h.y-b.p.y)*b.st-b.g*.35)*p,b.v.z+=((h.z-b.p.z)*b.st+x*9)*p,b.v.multiplyScalar(Math.exp(-b.dr*p));let S=b.v.length();if(S>6&&b.v.multiplyScalar(6/S),b.p.addScaledVector(b.v,p),b.back){Ts.setFromMatrixPosition(a);let v=(b.p.x-Ts.x)*i+(b.p.z-Ts.z)*n;v>-.065&&(b.p.x-=i*(v+.065),b.p.z-=n*(v+.065))}h.copy(b.p).sub(r).normalize();let y=Math.acos(Math.min(1,Math.max(-1,h.dot(l)))),w=b.lim[b.i];y>w&&($o.setFromUnitVectors(l,h),ff.identity().slerp($o,w/y),h.copy(l).applyQuaternion(ff));let M=uf.copy(h).multiplyScalar(b.l).add(r);b.v.addScaledVector(bf.copy(M).sub(b.p),.35/p*.25),b.p.copy(M),h.applyQuaternion($o.copy(o).invert()),b.b.quaternion.setFromUnitVectors(b.dn,h),b.b.updateMatrix(),b.b.matrixWorld.multiplyMatrices(m,b.b.matrix)}}crownAt(e,t){Fn.makeRotationFromEuler(new Ut(-.12,0,0)).scale(Ts.set(t,t,t)).setPosition(0,.186,-.006),e.matrixAutoUpdate=!1,e.matrix.multiplyMatrices(this.b.head.matrixWorld,Fn),e.matrixWorldNeedsUpdate=!0}handPos(e="R",t=new Ot){return t.setFromMatrixPosition(this.b["hand"+e].matrixWorld)}headPos(e=new Ot){return e.set(0,.09,0).applyMatrix4(this.b.head.matrixWorld)}};var pi=O,Is=(s,e,t,a)=>s+(e-s)*(1-Math.exp(-t*a));function p0(s){return new Ce({uniforms:rt({...s,uWob:{value:1}}),transparent:!0,depthWrite:!1,vertexShader:Pe+`uniform float uWob;varying vec3 vN,vW;varying vec2 vS;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec3 o=M[3].xyz;vec3 p=position;p*=1.+uWob*.035*(sin(uTime*3.1+position.y*4.+o.x)+sin(uTime*2.3+position.x*5.+o.z));vec4 w=M*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:Pe+"uniform sampler2D tScene;uniform vec2 uRes;varying vec3 vN,vW;void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float nv=sat(dot(n,V));vec3 vn=mat3(viewMatrix)*n;vec2 uv=gl_FragCoord.xy/uRes;float k=pow(1.-nv,1.6);vec3 bg=texture2D(tScene,clamp(uv-vn.xy*vec2(1./uAspect,1.)*.045*k,.002,.998)).rgb;vec3 R=reflect(-V,n);float fr=.03+.97*pow(1.-nv,3.6);vec3 ir=.5+.5*cos(6.2831*(nv*1.1+vW.y*.6+uTime*.05+vec3(0.,.33,.62)));vec3 c=bg*mix(vec3(1.),vec3(.80,.96,.97),.5+k*.5)+seaBase(R.y*.8+.2)*fr*.85*mix(vec3(1.),.6+.8*ir,.45);vec3 h=normalize(V+vec3(-.35,.9,.25));c+=vec3(1.,.99,.95)*(pow(sat(dot(n,h)),190.)*1.6+pow(sat(dot(n,normalize(V*.6+vec3(.6,-.6,.1)))),60.)*.12);gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.);}"})}var m0={attr:"attribute vec4 fa,fb;attribute float fs;",hook:"float t=uTime*fb.x+fb.y;float an=t+fa.w;float R=fa.x*(1.+.10*sin(t*2.3+fa.w*7.));vec3 c=vec3(cos(an)*R,fa.y+fa.z*sin(t*1.9+fa.w*5.),sin(an)*R);vec3 fw=normalize(vec3(-sin(an),.12*cos(t*1.9+fa.w*5.)*fa.z,cos(an))*sign(fb.x));vec3 sd=normalize(cross(vec3(0.,1.,0.),fw)),upv=cross(fw,sd);float wig=sin(uTime*(7.+fs*2.)+fa.w*40.+position.z*5.)*(.42-p.z)*.16;p.x+=wig;mat3 F=mat3(sd,upv,fw);{float tl=(fs-.5)*.5+.10*sin(uTime*.7+fs*30.);p=vec3(p.x,p.y*cos(tl)-p.z*sin(tl),p.y*sin(tl)+p.z*cos(tl));} /* \u4E00\u5339\u305A\u3064\u3001\u4E0A\u3084\u4E0B\u3092\u5411\u304F */ p=F*p*fb.w+c+vec3(sin(fa.w*91.),sin(fa.w*47.)*.6,cos(fa.w*73.))*fb.z;n=F*n;"},tc=class{constructor(e,t,a){this.pipe=t;let i=t.opaque;this.t=0;let n=p0(t.uScene),r=(d=1)=>({attr:"attribute vec4 aux;uniform vec4 uAct;",hook:"if(aux.x>.5&&aux.x<1.5){float a=(sin(uAct.x-aux.y*.9)*.55+.12)*aux.y;float s=aux.z;vec3 h=vec3(s*.055,-.01,.045);vec3 q=p-h;float c=cos(a),d=sin(a)*s;q=vec3(q.x*c-q.y*d,q.x*d+q.y*c,q.z);float b=cos(uAct.x-1.2)*.35*aux.y;q.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.yz;p=q+h;}else if(aux.x>1.5&&aux.x<2.5){float a=sin(uAct.x*.9+2.)*.35*aux.y*aux.z;p.x+=a*.03;p.y+=sin(uAct.x+1.5)*.018*aux.y;}else if(aux.x>2.5){vec3 h=vec3(0.,.01,.06);vec3 q=p-h;float a=uAct.y*aux.y,b=uAct.z*aux.y;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;q.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.yz;p=q+h;}"});this.uP={uAct:{value:new Re}},this.poco=new Ie(e.cr_poco.g,lt({rough:.38,spec:1.1,trans:.35,nosee:!0,side:0,u:this.uP,...r()})),this.poco.frustumCulled=!1,this.poco.scale.setScalar(1.55),i.add(this.poco),this.pb=new Ie(new ta(.42,40,28),n),this.pb.renderOrder=13,t.trans.add(this.pb),this.pp=new pi(1.4,1.2,9),this.pv=new pi,this.pyaw=0,this.pph=0,this.spin=0,this.pgo=new pi(1.4,1.2,9);let o={attr:"attribute vec4 aux;uniform vec4 uAct;",hook:"float k=p.z*.42;float A=smoothstep(3.,-6.,p.z);p.y+=sin(uAct.x+k)*(.10+.62*A*A);float sl=cos(uAct.x+k)*(.05+.20*A);n.z-=n.y*sl*.5;if(aux.x>.5){float a=sin(uAct.x*.8+1.)*.30*aux.y;p.y+=a*max(abs(p.x)-.9,0.);p.z-=a*.25*max(abs(p.x)-.9,0.);}"};this.whales=[[3.7,0,1],[1.45,.16,1.75]].map(([d,p,f],u)=>{let b={uAct:{value:new Re(u*2,0,0,0)}},m=new Ie(e.cr_whale.g,lt({rough:.5,spec:.8,trans:.1,nosee:!0,side:0,u:b,...o}));return m.frustumCulled=!1,m.scale.setScalar(d),i.add(m),{m,u:b,off:p,sp:f,s:d}}),this.wa=2.1,this.wv=.02,this.wh=34,this.wr=90,this.sing=0;let c=(d,p,f,u,b,m,g,x=0,S={})=>{let y=new Qt,w=e["cr_"+d].g;for(let k in w.attributes)y.setAttribute(k,w.attributes[k]);y.setIndex(w.index),y.instanceCount=p;let M=new Float32Array(p*4),v=new Float32Array(p*4),_=new Float32Array(p),R=Math.random()*6.28;for(let k=0;k<p;k++){let N=Math.random()+Math.random()-1;M.set([f+(Math.random()-.5)*5,u+(Math.random()-.5)*g*.7,1.5+Math.random()*1.5,N*(x?.62:.34)+k%1e3*1e-4],k*4),v.set([b,R,g*.22,m*(x?.62+.76*Math.random()**1.4:.8+.4*Math.random())],k*4),_[k]=Math.random()}y.setAttribute("fa",new ht(M,4)),y.setAttribute("fb",new ht(v,4)),y.setAttribute("fs",new ht(_,1));let E=new Ie(y,lt({rough:.32,spec:1.4,iri:.25,trans:.3,nosee:!0,...m0,...S}));return E.frustumCulled=!1,E.position.set(0,0,-42),i.add(E),E.userData.c0=R,E.userData.sp=b,E.userData.r=f,E.userData.y=u,E};this.schools=[c("fishA",130,84,13,.03,2.3,13),c("fishC",190,88,30,-.038,2,15),c("fishB",24,84,8,.022,2.9,17,1),c("fishC",150,86,46,.045,1.7,14),c("fishA",80,83,5,-.026,2.1,9)];let h={attr:"uniform vec4 uAct;",hook:"float wg=abs(p.x);p.y+=sin(uAct.x-wg*2.2+p.z*.8)*.34*wg*wg;n.x-=sign(p.x)*cos(uAct.x-wg*2.2)*.5*wg;"};this.rays=[0,1].map(d=>{let p={uAct:{value:new Re(d*2.4)}},f=new Ie(e.cr_ray.g,lt({rough:.5,spec:.7,trans:.2,nosee:!0,u:p,...h}));return f.scale.setScalar(5.2-d*1.2),f.frustumCulled=!1,i.add(f),{m:f,u:p,a:d*.35}});let l=[["petB",[3.1,1.8,6],1.3],["petA",[5.4,2.3,-2.4],1.3],["petB",[7.4,3.6,-29.5],1.5],["petA",[-7.2,3.9,-33.6],1.4],["petA",[4.6,5.2,-47.6],1.5],["petB",[-3.6,8.3,-81.8],1.4],["petA",[5.8,8.5,-88.5],1.5]];this.bf=l.map(([d,p,f],u)=>{let b={uAct:{value:new Re(u)}},m=new Ie(e["cr_"+d].g,lt({rough:.3,spec:1.3,iri:.3,trans:.3,nosee:!0,u:b,attr:"uniform vec4 uAct;",hook:"p.x+=sin(uAct.x+position.z*5.)*(.42-p.z)*.20;"}));m.frustumCulled=!1,m.scale.setScalar(.34),i.add(m);let g=new Ie(new ta(.3,32,22),n);return g.renderOrder=13,t.trans.add(g),{m,b:g,u:b,c:p,r:f,a:u*1.7,boost:0,x:p[0],y:p[1],z:p[2]}}),this.crabs=[[2,0,4.6,0],[-6.3,0,-2,1.2],[4.8,1.8,-36.4,2],[-5.4,3.4,-47.6,0],[3.4,6.6,-92.4,1]].map(([d,p,f,u],b)=>({x:d,y:p,z:f,hx:d,hz:f,a:u,w:0,t:2+b*1.3,tx:d,tz:f,wave:0}))}initCrabs(e,t,a){this.nav=a;let i=e.clone();this.cw=new ht(new Float32Array(this.crabs.length),1).setUsage(ga),i.setAttribute("walk",this.cw),this.cm=new Et(i,t,this.crabs.length),this.cm.frustumCulled=!1,this.pipe.opaque.add(this.cm);let n=new Et(e,new Ce({vertexShader:"precision highp float;varying float z;void main(){vec4 p=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);z=p.z/p.w*.5+.5;gl_Position=p;}",fragmentShader:"precision highp float;varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}",side:ut}),this.crabs.length);n.instanceMatrix=this.cm.instanceMatrix,n.frustumCulled=!1,this.pipe.casters.add(n);let r=new Et(new fa(.74,.6).rotateX(-Math.PI/2),Bo(.235,.165,.6,.34),this.crabs.length);r.instanceMatrix=this.cm.instanceMatrix,r.frustumCulled=!1,r.renderOrder=1,this.pipe.trans.add(r)}update(e,t,a){this.t=t;let i=a.hero,n=this.pgo,r=[Math.sin(i.yaw),Math.cos(i.yaw)],o=0;if(this.pose){let x=this.pose;n.set(x[0],x[1]+.05*Math.sin(t*1.4),x[2]),this.pp.distanceTo(n)>1.2&&(this.pp.copy(n),this.pv.set(0,0,0),this.pyaw=Math.atan2(x[3]-x[0],x[4]-x[2])+.7)}else if(a.guide){let x=a.guide[0]-i.x,S=a.guide[2]-i.z,y=Math.hypot(x,S);if(y<6.5){o=1;let w=this.pipe.cam.position,M=a.guide[0]-w.x,v=a.guide[2]-w.z,_=Math.hypot(M,v)||1,R=-v/_,E=M/_,k=(i.x-a.guide[0])*R+(i.z-a.guide[2])*E;(this.gk!==a.gk||Math.abs(k)>.9)&&(this.gs=k>0?-1:1,this.gk=a.gk);let N=new pi(...a.guide).project(this.pipe.cam).x,I=this.gs*N>.46,P=/^spring|^altar/.test(a.gk)?2.1:/^valve/.test(a.gk)?1.55:1.36;this.gw=Is(this.gw??this.gs*P,I?-this.gs*.75:this.gs*P,2.5,e),this.gu=Is(this.gu??.42,I?1.15:.42,2.5,e);let F=this.gw*(1+.08*Math.sin(t*.8)),L=-.25;n.set(a.guide[0]+R*F+M/_*L,a.guide[1]+this.gu+Math.sin(t*1.9)*.13,a.guide[2]+E*F+v/_*L),this.wt=(this.wt??0)+1}else{let w=a.way??[x/y,S/y],M=2.5+.35*Math.sin(t*.9);n.set(i.x+w[0]*M+w[1]*.55,i.y+1.18+.12*Math.sin(t*1.7),i.z+w[1]*M-w[0]*.55)}}else{let x=t*.35;n.set(i.x+Math.cos(x)*1.35,i.y+1.25+.16*Math.sin(t*1.3),i.z+Math.sin(x)*1.35)}if(!this.pose&&!o){let x=this.pipe.cam.position,S=i.x-x.x,y=i.z-x.z,w=Math.hypot(S,y)||1,M=-y/w,v=S/w,_=n.x-i.x,R=n.z-i.z,E=(_*S+R*y)/w,k=_*M+R*v;(Math.abs(k)>.3||!this.os)&&(this.os=k<0?-1:1);let N=E<.3?1.25:1.05;if(k*this.os<N){let I=this.os*N-k;n.x+=M*I,n.z+=v*I}}this.pp.distanceTo(n)>16&&this.pp.copy(n);let c=o?5:3.2;this.pv.addScaledVector(new pi().copy(n).sub(this.pp),c*e*2.2),this.pv.multiplyScalar(Math.exp(-2.9*e)),this.pp.addScaledVector(this.pv,e);{let x=(y,w,M)=>{let v=this.pipe.cam.position,_=new pi(...y).sub(v),R=_.length();_.divideScalar(R);let E=this.pp.clone().sub(v),k=E.dot(_);if(k<.5||k>R+6||R>16)return;let N=E.sub(_.clone().multiplyScalar(k)),I=N.length(),P=w*k/R+.47;I>=P||(I<.05?N.set(-_.z,.4,_.x).normalize():N.divideScalar(I),this.pp.addScaledVector(N,(P-I)*(1-Math.exp(-M*e))))},S=a.guide&&a.gk!=="wait"?[a.guide,a.gk[0]]:i.z<-76.5&&i.z>-81?[[0,8.1,-80.9],"a"]:null;S&&!this.pose&&x(S[0],{v:.88,s:.8,a:1.35,r:1.4}[S[1]]??.55,7),this.pose||x([i.x,i.y+.98,i.z],.24,9)}{let x=this.pp,S=x.x<0?-1:1,y=x.z<-80.9?-1:1,w=1.76-Math.abs(x.x),M=1.14-Math.abs(x.z+80.9),v=8.18-x.y,_=1-Math.exp(-14*e);w>0&&M>0&&v>0&&v<2&&(v<w&&v<M?x.y+=v*_:w<M?x.x+=S*w*_:x.z+=y*M*_)}let h=a.floor(this.pp.x,this.pp.z);this.pp.y<h+.55&&(this.pp.y=Is(this.pp.y,h+.55,8,e));let l=this.pv.length(),p=(l>.35?Math.atan2(this.pv.x,this.pv.z):this.pose?Math.atan2(this.pose[3]-this.pose[0],this.pose[4]-this.pose[2])+.6:Math.atan2(i.x-this.pp.x,i.z-this.pp.z))-this.pyaw;p=Math.atan2(Math.sin(p),Math.cos(p)),this.pyaw+=p*(1-Math.exp(-4*e)),this.pph+=e*(3.2+l*2.4),this.spin=Math.max(0,this.spin-e);let f=this.spin>0?(1-Math.cos((1-this.spin/1.1)*Math.PI))*Math.PI:0;this.poco.position.copy(this.pp),this.poco.rotation.set(-this.pv.y*.25+f,this.pyaw,-p*.5,"YXZ"),this.uP.uAct.value.set(this.pph,Math.max(-.6,Math.min(.6,p*.6+.15*Math.sin(t*.8))),.1*Math.sin(t*1.1),0),this.pb.position.copy(this.pp),this.wa+=this.wv*e,this.sing=Math.max(0,this.sing-e);for(let x of this.whales){let S=this.wa-x.off,y=this.wr-x.off*24,w=this.wh+Math.sin(t*.11+x.off*9)*4-x.off*22;x.m.position.set(Math.cos(S)*y,w,-42+Math.sin(S)*y);let M=Math.sign(this.wv);x.m.rotation.set(-Math.cos(t*.11+x.off*9)*.08,Math.atan2(-Math.sin(S)*M,Math.cos(S)*M),-.22*M,"YXZ"),x.u.uAct.value.x+=e*x.sp*(.75+(this.sing>0?.5:0))}this.rays.forEach((x,S)=>{let y=-t*.021+1.2+x.a,w=82+S*3,M=22+6*Math.sin(t*.07+S);x.m.position.set(Math.cos(y)*w,M,-42+Math.sin(y)*w),x.m.rotation.set(0,Math.atan2(Math.sin(y),-Math.cos(y)),.25,"YXZ"),x.u.uAct.value.x+=e*1.6});for(let x of this.bf){x.boost=Math.max(0,x.boost-e*.5),x.a+=e*(.35+x.boost*2.4);let S=x.c[0]+Math.cos(x.a)*x.r,y=x.c[2]+Math.sin(x.a)*x.r,w=x.c[1]+Math.sin(x.a*1.7)*.25+x.boost*.3;{let M=this.pipe.cam.position,v=S-M.x,_=w-M.y,R=y-M.z,E=Math.hypot(v,_,R),k=Math.max(0,3.4-E);x.av=Is(x.av??0,k,3,e),x.av>.01&&(S+=v/E*x.av*.6,w+=.7*x.av,y+=R/E*x.av*.6)}x.x=S,x.y=w,x.z=y,x.m.visible=x.b.visible=(S-this.pipe.cam.position.x)**2+(y-this.pipe.cam.position.z)**2<1200,x.m.position.set(S,w,y),x.m.rotation.set(0,Math.atan2(-Math.sin(x.a),Math.cos(x.a)),0),x.b.position.set(S,w,y),x.u.uAct.value.x+=e*(5+x.boost*14)}let u=new Ae,b=new kt,m=new pi(0,1,0),g=new pi(1.15,1.15,1.15);this.crabs.forEach((x,S)=>{x.t-=e,x.wave=Math.max(0,x.wave-e);let y=Math.hypot(i.x-x.x,i.z-x.z),w=Math.abs(i.y-x.y)<1,M=(N,I)=>{let P=this.nav?.at(N,I)??-1;return P>=0&&Math.abs(this.nav.H(P)-x.y)<.2},v=0;if(w&&y<1.55&&(x.wave<=0||y<1)){let N=-1e9;for(let I=0;I<16;I++){let P=I/16*6.283,F=x.x+Math.cos(P)*.4,L=x.z+Math.sin(P)*.4;if(!M(F,L)||!M(x.x+Math.cos(P)*.8,x.z+Math.sin(P)*.8))continue;let z=Math.hypot(i.x-F,i.z-L)+.1*Math.cos(P-(x.fa??P));z>N&&(N=z,x.tx=F,x.tz=L,x.fb=P)}N>-1e9&&(x.fa=x.fb,v=Math.min(1,(1.7-y)/.6),x.wave=0,x.t=1.2+Math.random())}else x.fa=void 0;if(x.t<0){x.t=2+Math.random()*4;let N=1e9;for(let I=0;I<10;I++){let P=Math.random()*6.28,F=.4+Math.random()*1.1,L=x.x+Math.cos(P)*F,z=x.z+Math.sin(P)*F;if(!M(L,z)||!M((L+x.x)/2,(z+x.z)/2)||Math.hypot(i.x-L,i.z-z)<1.7)continue;let V=Math.max(1.3,Math.hypot(L-x.hx,z-x.hz))+Math.random()*.3;V<N&&(N=V,x.tx=L,x.tz=z)}}let _=x.tx-x.x,R=x.tz-x.z,E=Math.hypot(_,R),k=E>.04&&x.wave<=0?1:0;if(x.w=Is(x.w,k,9,e),k){let N=Math.min((.55+2.4*v)*x.w*e,E);x.x+=_/E*N,x.z+=R/E*N;let P=Math.atan2(_,R)+Math.PI/2-x.a;P=Math.atan2(Math.sin(P),Math.cos(P)),Math.abs(P)>1.57&&(P-=Math.sign(P)*Math.PI),x.a+=P*(1-Math.exp(-7*e))}else if(x.wave>0){let N=Math.atan2(i.x-x.x,i.z-x.z)-x.a;N=Math.atan2(Math.sin(N),Math.cos(N)),x.a+=N*(1-Math.exp(-6*e))}this.cm.setMatrixAt(S,u.compose(new pi(x.x,x.y+(x.wave>0?Math.abs(Math.sin(x.wave*9))*.07:0),x.z),b.setFromAxisAngle(m,x.a),g)),this.cw&&(this.cw.array[S]=Math.max(x.w,x.wave>0?.9:0))}),this.cm.instanceMatrix.needsUpdate=!0,this.cw&&(this.cw.needsUpdate=!0)}callWhale(e,t=40){this.wa=Math.atan2(Math.cos(e),Math.sin(e))-.3*Math.sign(this.wv),this.wh=t,this.sing=8}};var ac=class{constructor(e,t,a=420){this.N=a,this.i=0;let i=this.g=new Qt;i.setAttribute("position",new Ge(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]);let n=(o,c)=>{let h=new ht(new Float32Array(a*c),c).setUsage(ga);return i.setAttribute(o,h),h};this.p=n("p",4),this.v=n("v",4),this.c=n("c",4),this.k=n("k",4),i.instanceCount=a;for(let o=0;o<a;o++)this.p.array[o*4+3]=-99;let r=new Ce({uniforms:rt(t),transparent:!0,depthWrite:!1,depthTest:!0,blending:ba,blendSrc:bt,blendDst:bs,vertexShader:Pe+"attribute vec4 p,v,c,k;varying vec2 q;varying vec4 vc;varying float a,kd,sd;void main(){q=position.xy;float t=uTime-p.w,u=t/v.w;kd=c.w;sd=k.w;vc=c;float on=step(0.,t)*step(t,v.w);float dr=k.z;vec3 w=p.xyz+v.xyz*(dr>0.?(1.-exp(-dr*t))/dr:t)+vec3(0.,-.5*k.y*t*t,0.);if(kd>.5&&kd<1.5)w.xz+=vec2(sin(t*5.+sd*40.),cos(t*4.+sd*30.))*.03;a=on*(kd<.5?smoothstep(0.,.12,u)*(1.-u)*(.55+.45*sin(uTime*22.+sd*60.)):kd>1.5&&kd<2.5?smoothstep(0.,.15,u)*(1.-u)*.5:smoothstep(0.,.1,u)*smoothstep(1.,.75,u));vec4 o=viewMatrix*vec4(w,1.);float s=k.x*(kd>1.5&&kd<2.5?(.6+1.6*u):1.);o.xy+=q*s*on;gl_Position=on>0.?projectionMatrix*o:vec4(2.,2.,2.,1.);}",fragmentShader:Pe+`varying vec2 q;varying vec4 vc;varying float a,kd,sd;void main(){float r=length(q);if(r>1.||a<.004)discard;if(kd<.5){float s=pow(max(1.-r,0.),3.)*.8+pow(max(1.-abs(q.x)*(1.+7.*abs(q.y)),0.),7.)*.7+pow(max(1.-abs(q.y)*(1.+7.*abs(q.x)),0.),7.)*.7;gl_FragColor=vec4(vc.rgb*s*a*1.7,0.);}
      else if(kd<1.5){float rim=smoothstep(.62,.95,r)*smoothstep(1.,.95,r);float h=smoothstep(.30,.0,length(q-vec2(-.35,.42)));vec3 c=vc.rgb*(rim*.75+h*1.3+.06);gl_FragColor=vec4(c*a,rim*.35*a);}
      else if(kd<2.5){float n=noise(q*2.4+sd*20.);float s=pow(1.-r,1.3)*(.4+.9*n)*a*.55;gl_FragColor=vec4(vc.rgb*s,s);}
      else{float s=pow(1.-r*r,1.5)*a;gl_FragColor=vec4(vc.rgb*s*.8,s*.55);}}`});this.mesh=new Ie(i,r),this.mesh.frustumCulled=!1,this.mesh.renderOrder=15,e.add(this.mesh),this.t=0}put(e,t,a,i,n,r,o=0,c=0,h=0){let l=this.i++%this.N;this.p.array.set([e[0],e[1],e[2],this.t+h],l*4),this.v.array.set([t[0],t[1],t[2],a],l*4),this.c.array.set([i[0],i[1],i[2],n],l*4),this.k.array.set([r,o,c,Math.random()],l*4),this.dirty=!0}sparkle(e,t=12,a=.3,i=[1,.86,.55]){for(let n=0;n<t;n++){let r=Math.random()*6.28,o=Math.random()*2-1,c=Math.sqrt(1-o*o),h=.3+Math.random()*.9;this.put([e[0]+Math.cos(r)*c*a,e[1]+o*a,e[2]+Math.sin(r)*c*a],[Math.cos(r)*c*h,o*h+.35,Math.sin(r)*c*h],.7+Math.random()*.8,i,0,.035+Math.random()*.055,-.1,2.2,Math.random()*.15)}}bubbles(e,t=6,a=.2,i=.6){for(let n=0;n<t;n++)this.put([e[0]+(Math.random()-.5)*2*a,e[1]+(Math.random()-.5)*a,e[2]+(Math.random()-.5)*2*a],[(Math.random()-.5)*.25,i*(.6+Math.random()*.7),(Math.random()-.5)*.25],1.2+Math.random()*1.3,[.75,1,1],1,.02+Math.random()*.05,0,0,Math.random()*.4)}dust(e,t=6){for(let a=0;a<t;a++){let i=Math.random()*6.28;this.put(e,[Math.cos(i)*.5,.25+Math.random()*.4,Math.sin(i)*.5],.7+Math.random()*.5,[.5,.56,.54],2,.12+Math.random()*.12,.1,3)}}splash(e,t=12,a=1){for(let i=0;i<t;i++){let n=Math.random()*6.28,r=Math.random();this.put([e[0]+Math.cos(n)*.08,e[1],e[2]+Math.sin(n)*.08],[Math.cos(n)*(.4+r)*a,(1.4+1.6*Math.random())*a,Math.sin(n)*(.4+r)*a],.45+.35*Math.random()*a,[.8,.94,.94],3,(.02+.035*Math.random())*a,9.8,0)}}update(e){if(this.t=e,this.dirty){this.dirty=!1;for(let t of[this.p,this.v,this.c,this.k])t.needsUpdate=!0}}};var zn=s=>{let e=document.createElement("template");return e.innerHTML=s.trim(),e.content.firstChild},jh="./assets/ui/",ic=class{constructor(e){this.g=e;let t=this.r=document.getElementById("ui");t.innerHTML="";let a=this.N=e.P.length,i=372,n=[];for(let d=0;d<a;d++){let p=d/(a-1),f=30+p*(i-60),u=20+136*p*(1-p)*.62+4*p*(1-p)*6;n.push([f,u])}let r="M"+[[14,10],...n,[i-14,10]].map(d=>d.map(p=>p.toFixed(1)).join(" ")).join("L");this.pe=zn(`<svg class="pearls" viewBox="0 0 ${i} 66" width="${i}" height="66"><defs><radialGradient id="pg" cx=".36" cy=".30" r=".8"><stop offset="0" stop-color="#fffdf7"/><stop offset=".45" stop-color="#f6e6dc"/><stop offset=".78" stop-color="#d3c6d6"/><stop offset="1" stop-color="#8fa6bb"/></radialGradient><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#e9c878"/><stop offset=".5" stop-color="#fff0bf"/><stop offset="1" stop-color="#d9a95a"/></linearGradient></defs><path d="${r}" fill="none" stroke="#04222d" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" transform="translate(0 1.5)"/><path d="${r}" fill="none" stroke="url(#gg)" stroke-width="1.8" stroke-linecap="round"/>${n.map((d,p)=>`<g class="b" transform="translate(${d[0].toFixed(1)} ${d[1].toFixed(1)})"><circle r="6.6" fill="#062a36" fill-opacity=".42" stroke="#cfeee6" stroke-opacity=".62" stroke-width="1.1"/><circle class="f" r="7.4" fill="url(#pg)"/></g>`).join("")}</svg>`),t.append(this.pe),this.beads=[...this.pe.querySelectorAll(".b")],this.tr=zn(`<div class="tre">${["conch","coral","star"].map(d=>`<div class="t"><img class="g" src="${jh}${d}.webp" alt=""><img class="c" src="${jh}${d}.webp" alt=""></div>`).join("")}</div>`),t.append(this.tr),this.slots=[...this.tr.children];let o=58;this.wa=zn(`<svg class="water" viewBox="0 0 ${o*4+24} 58" width="${o*4+24}" height="58"><defs>${[0,1,2,3].map(d=>`<clipPath id="cb${d}"><path d="${this.bowl(d*o+41)}"/></clipPath>`).join("")}<linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b6fff0"/><stop offset=".25" stop-color="#55d3d6"/><stop offset="1" stop-color="#0f7f9c"/></linearGradient></defs>${[0,1,2].map(d=>`<path d="M${d*o+41+21} 40h${o-42}" stroke="#ecd08a" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`).join("")}${[0,1,2,3].map(d=>`<g><path d="${this.bowl(d*o+41)}" fill="#04222d" fill-opacity=".42"/><g clip-path="url(#cb${d})"><path class="w" fill="url(#wg)"/></g><path d="${this.bowl(d*o+41)}" fill="none" stroke="#f0d694" stroke-width="2.2" stroke-linejoin="round"/></g>`).join("")}</svg>`),t.append(this.wa),this.wp=[...this.wa.querySelectorAll(".w")],this.lv=[0,0,0,0],this.bw=o,this.snd=zn('<button class="snd" aria-label="\u97F3"><svg viewBox="0 0 48 48"><path d="M9 19v10h7l10 8V11L16 19z" fill="#f4e3b4"/><path class="on" d="M31 17q5 7 0 14M36 12q9 12 0 24" fill="none" stroke="#f4e3b4" stroke-width="3" stroke-linecap="round"/><path class="off" d="M32 18l11 12M43 18L32 30" stroke="#f3a58f" stroke-width="3.2" stroke-linecap="round"/></svg></button>'),this.snd.onclick=d=>{d.stopPropagation(),this.snd.classList.toggle("mute",e.sound.mute())},t.append(this.snd);let c=e.constructor.saved(),h=c&&(c.g||c.p?.length);this.st=zn(`<div class="start"><h1 aria-label="\u6D77\u5E95\u795E\u6BBF\u3068\u59EB"><span>\u6D77\u5E95\u795E\u6BBF</span><i>\u3068</i><span>\u59EB</span></h1><div class="btns"><button class="play" aria-label="\u306F\u3058\u3081\u308B"><img src="${jh}play.webp" alt=""><svg viewBox="0 0 100 100"><path d="M41 32 Q41 28 45 30L70 46Q74 49.500 70 53L45 69Q41 71 41 67z" fill="#fff8e6" stroke="#c98a5a" stroke-width="2.500" stroke-linejoin="round"/></svg></button>${h?`<button class="again" aria-label="\u306F\u3058\u3081\u304B\u3089">${this.arrow()}</button>`:""}</div></div>`),t.append(this.st),t.classList.add("title"),this.st.querySelector(".play").onclick=()=>{h&&e.restore(c),e.start()};let l=this.st.querySelector(".again");l&&(l.onclick=()=>{try{localStorage.removeItem("ocean-temple-1")}catch{}e.start()}),this.end=zn(`<button class="again end" aria-label="\u306F\u3058\u307E\u308A\u306E\u753B\u9762\u3078">${this.arrow()}</button>`),this.end.onclick=()=>location.reload(),t.append(this.end),this.sync()}arrow(){return'<svg viewBox="0 0 64 64"><path d="M49 32a17 17 0 1 1-6-13" fill="none" stroke="#fff3cf" stroke-width="5.500" stroke-linecap="round"/><path d="M45 7l1 15-15-1z" fill="#fff3cf"/></svg>'}bowl(e){return`M${e-23} 12 Q${e-25} 46 ${e} 50 Q${e+25} 46 ${e+23} 12 Q${e+17} 16 ${e+11.5} 12 Q${e+5.7} 16 ${e} 12 Q${e-5.7} 16 ${e-11.5} 12 Q${e-17} 16 ${e-23} 12z`}begin(){this.r.classList.remove("title"),this.st.classList.add("out"),setTimeout(()=>this.st.remove(),900)}sync(){let e=this.g.S;this.n=e.pearls.size,this.beads.forEach((t,a)=>t.classList.toggle("on",a<this.n)),this.slots.forEach((t,a)=>t.classList.toggle("on",e.tr.has(["conch","coral","star"][a]))),e.end&&this.end.classList.add("on")}pearl(e){this.n=Math.max(this.n,e);let t=this.beads[e-1];t&&(t.classList.add("on","pop"),setTimeout(()=>t.classList.remove("pop"),700)),e>=this.N&&(this.pe.classList.add("full"),this.g.allPearls?.())}treasure(e){let t=this.slots[e];t.classList.add("on","pop"),setTimeout(()=>t.classList.remove("pop"),900)}need(){this.slots.forEach(e=>{e.classList.contains("on")||(e.classList.add("need"),setTimeout(()=>e.classList.remove("need"),2400))})}slot(e){let t=this.slots[e].getBoundingClientRect();return[(t.left+t.width/2)/innerWidth*2-1,1-(t.top+t.height/2)/innerHeight*2]}finish(){this.end.classList.add("on")}update(e){if(this.ft=(this.ft??0)+e,this.ft<.066)return;this.ft=0;let t=this.g,a=t.water,i=t.L.pools;["moat","spring","deep","altar"].forEach((n,r)=>{let o=Math.min(1,Math.max(0,(a.lv[r]-i[n].start)/(i[n].full-i[n].start)));this.lv[r]=o;let c=r*this.bw+41,h=o<.006?62:46.5-o*32,l=o>.01&&o<.995?2.2:1.1,d=t.t*3+r,p=`M${c-26} 54`;for(let f=-26;f<=26;f+=4)p+=`L${c+f} ${(h+Math.sin(f*.22+d)*l).toFixed(1)}`;this.wp[r].setAttribute("d",p+`L${c+26} 54z`)})}};var Hh=s=>440*2**((s-69)/12);var nc=class{constructor(){this.on=!1,this.st=0,this.muted=!1,this.t=0,this.w=[0,0,0]}start(){if(this.on){this.c.resume?.();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.c=new e({latencyHint:"interactive"});this.on=!0,t.resume?.();let a=this.m=t.createGain();a.gain.value=0,a.gain.linearRampToValueAtTime(.9,t.currentTime+2.5);let i=t.createDynamicsCompressor();i.threshold.value=-14,i.ratio.value=5,i.attack.value=.004,i.release.value=.22,a.connect(i),i.connect(t.destination);let n=t.sampleRate,r=t.createBuffer(2,n*3.2,n);for(let p=0;p<2;p++){let f=r.getChannelData(p),u=0;for(let b=0;b<f.length;b++){let m=b/n,g=.12+.55*Math.exp(-m*1.5);u+=(Math.random()*2-1-u)*g,f[b]=u*Math.exp(-m*1.55)*(m<.012?m/.012:1)}}let o=t.createConvolver();o.buffer=r,this.rev=t.createGain(),this.rev.gain.value=.55,this.rev.connect(o),o.connect(a),this.mus=t.createGain(),this.mus.gain.value=.5,this.mus.connect(a);let c=t.createGain();c.gain.value=.6,this.mus.connect(c),c.connect(this.rev),this.fx=t.createGain(),this.fx.gain.value=.75,this.fx.connect(a);let h=t.createGain();h.gain.value=.32,this.fx.connect(h),h.connect(this.rev);let l=this.nb=t.createBuffer(2,n*4,n);for(let p=0;p<2;p++){let f=l.getChannelData(p);for(let u=0;u<f.length;u++)f[u]=Math.random()*2-1}let d=(p,f,u,b)=>{let m=t.createBufferSource();m.buffer=l,m.loop=!0,m.playbackRate.value=b;let g=t.createBiquadFilter();g.type=p,g.frequency.value=f,g.Q.value=u;let x=t.createGain();x.gain.value=0,m.connect(g),g.connect(x),x.connect(a);let S=t.createGain();return S.gain.value=.18,x.connect(S),S.connect(this.rev),m.start(0,Math.random()*3),{g:x,b:g}};this.wl=[d("bandpass",2600,.55,1),d("bandpass",720,.6,.8),d("lowpass",210,.4,.55)],this.sea=d("lowpass",260,.3,.5),this.sea.g.gain.linearRampToValueAtTime(.055,t.currentTime+4),this.pl=this.pluck(220,2.6,.996,.5),this.gl=this.bell([[1,1,2.2],[2.76,.35,.9],[5.4,.16,.45],[8.9,.07,.22]],2.6),this.ch=this.bell([[1,1,1.3],[3,.3,.55],[4,.22,.7],[6.1,.06,.2]],1.8),this.next=t.currentTime+.6,this.bar=0,this.pad=[]}pluck(e,t,a,i){let n=this.c,r=n.sampleRate,o=n.createBuffer(1,r*t,r),c=o.getChannelData(0),h=Math.round(r/e),l=new Float32Array(h),d=0;for(let u=0;u<h;u++)d+=(Math.random()*2-1-d)*i,l[u]=d;let p=0,f=0;for(let u=0;u<c.length;u++){let b=l[p],m=l[(p+1)%h];c[u]=b*Math.min(1,u/60)*Math.min(1,(c.length-u)/(r*.3)),l[p]=a*(.5*b+.5*m),p=(p+1)%h}return o.f=r/(h+.5),o}bell(e,t){let a=this.c,i=a.sampleRate,n=a.createBuffer(1,i*t,i),r=n.getChannelData(0),o=440;for(let[c,h,l]of e)for(let d=0;d<r.length;d++){let p=d/i;r[d]+=Math.sin(6.28318*o*c*p)*h*Math.exp(-p/l*2.2)*.5}for(let c=0;c<r.length;c++)r[c]*=Math.min(1,c/(i*.003))*Math.min(1,(r.length-c)/(i*.2));return n.f=o,n}note(e,t,a,i,n=this.mus,r=0){let o=this.c,c=o.createBufferSource();c.buffer=e,c.playbackRate.value=Hh(t)/e.f;let h=o.createGain();if(h.gain.value=i,c.connect(h),o.createStereoPanner&&r){let l=o.createStereoPanner();l.pan.value=r,h.connect(l),l.connect(n)}else h.connect(n);c.start(a)}tone(e,t,a,i,n="sine",r=this.fx,o=this.c.currentTime,c=.008){let h=this.c,l=h.createOscillator(),d=h.createGain();return l.type=n,l.frequency.setValueAtTime(e,o),l.frequency.exponentialRampToValueAtTime(Math.max(20,t),o+a),d.gain.setValueAtTime(0,o),d.gain.linearRampToValueAtTime(i,o+c),d.gain.exponentialRampToValueAtTime(4e-4,o+a),l.connect(d),d.connect(r),l.start(o),l.stop(o+a+.05),{o:l,g:d}}nz(e,t,a,i,n="bandpass",r=this.c.currentTime,o=.004,c){let h=this.c,l=h.createBufferSource();l.buffer=this.nb;let d=h.createBiquadFilter();d.type=n,d.frequency.setValueAtTime(e,r),c&&d.frequency.exponentialRampToValueAtTime(c,r+a),d.Q.value=t;let p=h.createGain();p.gain.setValueAtTime(0,r),p.gain.linearRampToValueAtTime(i,r+o),p.gain.exponentialRampToValueAtTime(4e-4,r+a),l.connect(d),d.connect(p),p.connect(this.fx),l.start(r,Math.random()*3),l.stop(r+a+.05)}stage(e){this.st=Math.max(this.st,e)}mute(){return this.muted=!this.muted,this.on&&this.m.gain.setTargetAtTime(this.muted?0:.9,this.c.currentTime,.1),this.muted}hush(e){this.on&&(e?this.c.suspend():this.c.resume())}sfx(e,t=1,a=0){if(!this.on||this.muted)return;let i=this.c,n=i.currentTime,r=[74,76,78,81,83,86,88,90,93,95,98],o=Math.random;switch(e){case"tap":this.tone(520,900,.09,.05*t);break;case"step":this.nz(420+o()*200,1.1,.07,.1*t,"bandpass"),this.nz(2600,1.5,.03,.018*t);break;case"wade":this.nz(900,.8,.22,.12*t,"bandpass",n,.01,1900),this.tone(300,620,.09,.04*t);break;case"pearl":{let c=r[a%11]+(a>11,0);this.note(this.gl,c,n,.3*t,this.fx),this.note(this.gl,c+7,n+.09,.2*t,this.fx),this.tone(700,1500,.1,.05);break}case"treasure":[62,69,74,78,81,86,90].forEach((c,h)=>{this.note(this.pl,c,n+h*.075,.55,this.fx),this.note(this.gl,c+12,n+.1+h*.075,.14,this.fx)});break;case"done":[74,78,81,86].forEach((c,h)=>this.note(this.ch,c,n+h*.11,.26,this.fx));break;case"happy":[81,86,90].forEach((c,h)=>this.note(this.ch,c,n+h*.08,.2,this.fx));break;case"bell":this.note(this.gl,r[(a*3+2)%11]-0,n,.13*t,this.fx);break;case"shell":this.note(this.pl,69+a%3*5,n,.5,this.fx),this.tone(180,240,.5,.05,"triangle");break;case"turn":for(let c=0;c<9;c++)this.tone(150+o()*40,95,.1,.055,"triangle",this.fx,n+.1+c*.2),this.nz(1100+o()*500,5,.05,.045,"bandpass",n+.1+c*.2);break;case"creak":this.tone(210,150,.35,.05,"triangle"),this.nz(800,6,.2,.04);break;case"gate":this.nz(130,.7,2.4,.32*t,"lowpass",n,.5,420),this.nz(700,.5,2.8,.1*t,"bandpass",n+.4,.8,1600);break;case"rise":this.tone(147,294,2.6,.05,"sine",this.fx,n,.8),this.tone(220,440,2.8,.035,"sine",this.fx,n+.2,.9);for(let c=0;c<7;c++)this.tone(260+c*60,620+c*80,.1,.03,"sine",this.fx,n+c*.27+o()*.1);break;case"splash":this.nz(1500,.5,.4,.17*t,"bandpass",n,.006,700),this.nz(3800,.7,.26,.07*t,"bandpass",n+.02);break;case"plip":this.tone(420+o()*120,1100,.1,.1*t),this.nz(1800,.8,.12,.05*t);break;case"bubble":for(let c=0;c<5;c++)this.tone(300+o()*300,800+o()*600,.08,.055*t,"sine",this.fx,n+c*.07+o()*.03);break;case"dust":this.nz(900,.5,.28,.07*t,"bandpass",n,.02,400),this.tone(130,90,.1,.1*t,"triangle");break;case"chain":for(let c=0;c<7;c++)this.nz(3200+o()*1800,9,.06,.09,"bandpass",n+c*.06+o()*.02);break;case"hop":this.tone(300,620,.2,.06);break;case"door":for(let c=0;c<13;c++)this.nz(1300+c*90,7,.09,.16*t,"bandpass",n+c*.13*(t<1?.4:1)),this.tone(240+c*14,180,.08,.05*t,"triangle",this.fx,n+c*.13*(t<1?.4:1));t>=1&&this.tone(98,131,2.4,.09,"triangle",this.fx,n,.5);break;case"oyster":this.nz(260,.8,2.6,.16,"lowpass",n,.8,700),[50,57,62,66,69].forEach((c,h)=>this.note(this.pl,c,n+.5+h*.28,.6,this.fx));break;case"crab":for(let c=0;c<4;c++)this.nz(4200,9,.035,.1,"bandpass",n+c*.09);break;case"poco":{for(let[c,h,l]of[[0,760,1060],[.17,900,1320]]){let d=this.tone(h,l,.15,.075,"sine",this.fx,n+c,.02),p=i.createOscillator(),f=i.createGain();p.frequency.value=24,f.gain.value=26,p.connect(f),f.connect(d.o.frequency),p.start(n+c),p.stop(n+c+.2)}break}case"whale":{let c=i.createOscillator(),h=i.createOscillator(),l=i.createGain(),d=i.createBiquadFilter();d.type="lowpass",d.frequency.value=620;let p=(b,m)=>{b.setValueAtTime(104*m,n),b.exponentialRampToValueAtTime(196*m,n+1.1),b.exponentialRampToValueAtTime(147*m,n+2),b.exponentialRampToValueAtTime(262*m,n+3),b.exponentialRampToValueAtTime(131*m,n+4.4)};p(c.frequency,1),p(h.frequency,2.003),h.type="triangle",l.gain.setValueAtTime(0,n),l.gain.linearRampToValueAtTime(.16,n+.6),l.gain.setValueAtTime(.15,n+3),l.gain.linearRampToValueAtTime(0,n+4.6);let f=i.createGain();f.gain.value=.22,c.connect(l),h.connect(f),f.connect(l),l.connect(d),d.connect(this.rev);let u=i.createGain();u.gain.value=.3,d.connect(u),u.connect(this.m),c.start(n),h.start(n),c.stop(n+4.8),h.stop(n+4.8);break}}}update(e,t){if(!this.on)return;let a=this.c,i=t.water,n=t.hero;if(this.u=(this.u??0)+e,this.u>.12){this.u=0;let r=i.falls,o=[["lip",1,.25],["gate",.4,.2],["s1",.45,.1],["s2",.45,.1],["s3",.45,.1],["fount",.5,.1],["tier",.35,.02],["great_a",2.1,1],["great_b",2.1,1],["chute",.8,.25],["pearl",.7,.1],["bucketL",.12,0],["bucketR",.12,0]],c=0,h=0,l=0;for(let[f,u,b]of o){let m=r[f];if(!m.open)continue;let g=m.d.p,x=(g[0]-n.x)**2+(g[2]-n.z)**2+6,S=u*m.flow*26/(x+26);c+=S*.55,h+=S*.5,l+=S*b}let d=this.wl,p=a.currentTime;d[0].g.gain.setTargetAtTime(Math.min(.085,.055*Math.sqrt(c)),p,.35),d[1].g.gain.setTargetAtTime(Math.min(.13,.085*Math.sqrt(h)),p,.35),d[2].g.gain.setTargetAtTime(Math.min(.24,.2*Math.sqrt(l)),p,.4),d[0].b.frequency.setTargetAtTime(2300+500*Math.sin(t.t*.7)+300*Math.sin(t.t*2.3),p,.2)}a.currentTime+.6>this.next&&a.state==="running"&&(this.music(this.next,this.bar++),this.next+=60/76*4)}music(e,t){let a=.7894736842105263,i=t%8,n=this.st,r=[[50,57,62,66,69],[47,54,59,62,66],[43,55,59,62,66],[45,52,57,62,64],[50,57,62,66,69],[54,57,61,66,69],[43,50,59,62,67],[45,52,57,61,64]][i],o=()=>(Math.random()-.5)*.014;this.strings(r,e,a*4,n>=4?1:.55,n>=5);let c=[0,2,3,4,3,2,4,3];for(let l=0;l<8;l++)n<1&&l%2||n<1&&t%2&&l>3||this.note(this.pl,r[c[l]]+12,e+l*a/2+o(),(l%4?.26:.38)*(n?1:.8),this.mus,(l%4-1.5)*.22);n>=1&&this.note(this.pl,r[0],e+o(),.42);let h=[[[0,81],[1.5,83],[2,86],[3,83]],[[0,81],[2,78],[3,76]],[[0,74],[1,76],[2,78],[3,83]],[[0,81],[2.5,76],[3,78]],[[0,81],[1.5,83],[2,86],[3,90]],[[0,88],[2,85],[3,81]],[[0,83],[1,81],[2,78],[3,76]],[[0,76],[1.5,78],[2,73]]][i];if(n>=2&&(t>>3)%3!==2)for(let[l,d]of h)this.note(this.ch,d,e+l*a+o(),.3,this.mus,.15);if(n>=3)for(let l=0;l<4;l++)this.note(this.gl,r[(l*2+i)%5]+24,e+(l+.5)*a+o(),.075,this.mus,-.3+.2*l)}strings(e,t,a,i,n){let r=this.c,o=r.createBiquadFilter();o.type="lowpass",o.frequency.setValueAtTime(420,t),o.frequency.linearRampToValueAtTime(980+420*i,t+a*.5),o.frequency.linearRampToValueAtTime(420,t+a*1.25);let c=r.createGain();c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(.04*i,t+a*.4),c.gain.setValueAtTime(.04*i,t+a*.85),c.gain.linearRampToValueAtTime(0,t+a*1.35),o.connect(c),c.connect(this.mus);for(let h of e.slice(1,5))for(let l of[-5,5]){let d=r.createOscillator();d.type="sawtooth",d.frequency.value=Hh(h),d.detune.value=l,d.connect(o),d.start(t),d.stop(t+a*1.4)}if(n)for(let h of[e[3]+12,e[4]+12]){let l=r.createOscillator(),d=r.createGain(),p=r.createOscillator(),f=r.createGain();l.type="triangle",l.frequency.value=Hh(h),p.frequency.value=4.8,f.gain.value=3.5,p.connect(f),f.connect(l.frequency),d.gain.setValueAtTime(0,t),d.gain.linearRampToValueAtTime(.045,t+a*.45),d.gain.linearRampToValueAtTime(0,t+a*1.2),l.connect(d),d.connect(this.mus),l.start(t),p.start(t),l.stop(t+a*1.25),p.stop(t+a*1.25)}}};var Gh={valve_a:["\u6C34\u9580\u306E\u8F2A\uFF08\u524D\u5EAD\uFF09","\u7720\u3063\u3066\u3044\u308B\u795E\u6BBF\u306E\u6C34\u3092\u3001\u306F\u3058\u3081\u306B\u8D77\u3053\u3059\u9752\u9285\u306E\u8F2A\u3002\u8C9D\u3068\u771F\u73E0\u306E\u304B\u305F\u3061\u3092\u3057\u3066\u3044\u308B","\u59EB\u304C\u4E21\u624B\u3067\u8F2A\u3092\u56DE\u3059\u3002\u6C34\u9580\u306E\u677F\u304C\u4E0A\u304C\u308A\u3001\u6C34\u304C\u6E9D\u3078\u51FA\u308B\u3002\u8D77\u3053\u3057\u305F\u5F8C\u306F\u8F2A\u304C\u304F\u308B\u308A\u3068\u56DE\u308A\u3001\u3057\u3076\u304D\u304C\u5149\u308B","sluice \u2192 trough \u2192 wheel \u2192 moat \u2192 shells",1,"\u4ED5\u639B\u3051"],sluice:["\u6C34\u9580\u306E\u677F","\u6C34\u3092\u305B\u304D\u6B62\u3081\u3066\u3044\u308B\u677F\u3002\u8F2A\u3068\u304F\u3055\u308A\u3067\u3064\u306A\u304C\u3063\u3066\u3044\u308B","\u8F2A\u3068\u540C\u3058\u306F\u305F\u3089\u304D\u3002\u59EB\u304C\u8F2A\u307E\u3067\u6B69\u3044\u3066\u56DE\u3059","trough",1,"\u4ED5\u639B\u3051"],trough:["\u77F3\u306E\u6E9D","\u9AD8\u3044\u6240\u306E\u6C34\u3092\u304A\u5800\u307E\u3067\u904B\u3076\u901A\u308A\u9053","\u6D41\u308C\u308B\u524D\u306F\u3001\u6E9D\u306E\u5E95\u3067\u5C0F\u3055\u306A\u7802\u304C\u304A\u3069\u308B\u3002\u6D41\u308C\u305F\u5F8C\u306F\u3001\u6C34\u3057\u3076\u304D\u304C\u306F\u306D\u3066\u6C34\u97F3\u304C\u9CF4\u308B","wheel",1,"\u6C34\u306E\u9053"],wheel:["\u6C34\u8ECA","\u843D\u3061\u308B\u6C34\u306E\u529B\u3067\u56DE\u308B\u3002\u6C34\u304C\u6765\u305F\u3053\u3068\u3092\u77E5\u3089\u305B\u308B\u76EE\u5370","\u6C34\u304C\u6765\u308B\u524D\u306F\u3001\u304E\u3044\u3068\u5C11\u3057\u3086\u308C\u308B\u3002\u6765\u305F\u5F8C\u306F\u3001\u3057\u3076\u304D\u3092\u4E0A\u3052\u3066\u52E2\u3044\u3088\u304F\u56DE\u308B","moat",1,"\u6C34\u306E\u9053"],moat:["\u304A\u5800\u306E\u6C34","1\u3064\u3081\u306E\u300C\u6E9C\u307E\u308B\u6C34\u300D\u3002\u6C34\u4F4D\u306F\u6D41\u308C\u3053\u3093\u3060\u91CF\u3060\u3051\u4E0A\u304C\u308B","\u89E6\u3063\u305F\u6240\u306B\u6CE2\u306E\u8F2A\u304C\u5E83\u304C\u308B","shells",1,"\u6E9C\u307E\u308B\u6C34"],shells:["\u6D6E\u304D\u8C9D","\u5E95\u3067\u7720\u3063\u3066\u3044\u308B\u5927\u304D\u306A\u8C9D\u3002\u6C34\u304C\u6E80\u3061\u308B\u3068\u6D6E\u3044\u3066\u3001\u6A4B\u306B\u306A\u308B","\u6C88\u3093\u3067\u3044\u308B\u9593\u306F\u3001\u6CE1\u3092\u3077\u304F\u3077\u304F\u51FA\u3059\u3002\u6D6E\u3044\u305F\u5F8C\u306F\u3001\u59EB\u304C\u8C9D\u3092\u308F\u305F\u308B","conch",1,"\u9053"],conch:["\u3042\u304A\u3044\u5DFB\u8C9D","1\u3064\u3081\u306E\u6D77\u306E\u5B9D\u3002\u304A\u5800\u3092\u308F\u305F\u3063\u305F\u5148\u3067\u5F85\u3063\u3066\u3044\u308B","\u59EB\u304C\u6B69\u3044\u3066\u62FE\u3044\u3001\u8C9D\u306E\u76C6\u306B\u306E\u305B\u3066\u982D\u306E\u4E0A\u3078\u304B\u304B\u3052\u308B\u3002\u753B\u9762\u306E\u5B9D\u306E\u76BF\u306B\u5165\u308B","altar",1,"\u5B9D\u7269"],spring:["\u8C9D\u306E\u6CC9\uFF083\u3064\uFF09","\u7720\u3063\u3066\u3044\u308B\u5674\u304D\u51FA\u3057\u53E3\u3002\u59EB\u306E\u624B\u306E\u306C\u304F\u3082\u308A\u3067\u76EE\u3092\u3055\u307E\u3059","\u59EB\u304C\u305D\u3063\u3068\u624B\u3092\u3042\u3066\u308B\u3068\u3001\u6C34\u304C\u5F27\u3092\u3048\u304C\u3044\u3066\u4E38\u3044\u6C60\u3078\u98DB\u3076\u30021\u3064\u3054\u3068\u306B\u6C34\u4F4D\u304C3\u5206\u306E1\u305A\u3064\u4E0A\u304C\u308B","pool2",2,"\u4ED5\u639B\u3051"],fountain:["\u6CC9\u306E\u5854","3\u3064\u306E\u6CC9\u304C\u305D\u308D\u3046\u3068\u3001\u6C60\u306E\u6C34\u306B\u304A\u3055\u308C\u3066\u5674\u304D\u4E0A\u304C\u308B","\u305D\u308D\u3046\u524D\u306F\u3001\u8C9D\u306E\u76BF\u304C\u3053\u3064\u3093\u3068\u9CF4\u308A\u3001\u6CE1\u304C1\u3064\u51FA\u308B\u3002\u305D\u308D\u3063\u305F\u5F8C\u306F\u3001\u9AD8\u304F\u5674\u304D\u4E0A\u304C\u308B","pool2",2,"\u6C34\u306E\u9053"],pool2:["\u4E38\u3044\u6C60\u306E\u6C34","2\u3064\u3081\u306E\u300C\u6E9C\u307E\u308B\u6C34\u300D\u3002\u3044\u3063\u3071\u3044\u306B\u306A\u308B\u3068\u5317\u306E\u53E3\u304B\u3089\u3042\u3075\u308C\u308B","\u89E6\u3063\u305F\u6240\u306B\u6CE2\u306E\u8F2A\u304C\u5E83\u304C\u308B","groove",2,"\u6E9C\u307E\u308B\u6C34"],groove:["\u5E8A\u306E\u6E9D","\u3042\u3075\u308C\u305F\u6C34\u3092\u3001\u6249\u306E\u304A\u3082\u308A\u307E\u3067\u904B\u3076","\u7802\u304C\u304A\u3069\u308B\u3002\u6D41\u308C\u305F\u5F8C\u306F\u6C34\u304C\u306F\u306D\u308B","bucket",2,"\u6C34\u306E\u9053"],bucket:["\u304A\u3082\u308A\u306E\u5668","\u6C34\u304C\u305F\u307E\u308B\u3068\u91CD\u304F\u306A\u3063\u3066\u4E0B\u304C\u308A\u3001\u304F\u3055\u308A\u3067\u6249\u3092\u958B\u304F","\u304F\u3055\u308A\u304C\u3086\u308C\u3066\u9CF4\u308B","door",2,"\u4ED5\u639B\u3051"],door:["\u8C9D\u6BBB\u306E\u6249","\u6247\u306E\u3088\u3046\u306B\u305F\u305F\u307E\u308C\u308B\u5927\u304D\u306A\u8C9D\u306E\u6249\u3002\u304A\u3082\u308A\u306E\u529B\u3067\u958B\u304F","\u9589\u307E\u3063\u3066\u3044\u308B\u9593\u306F\u3001\u8C9D\u304C\u3072\u3089\u3072\u3089\u3068\u3075\u308B\u3048\u3001\u30DD\u30B3\u304C\u6B21\u306E\u6CC9\u3078\u6848\u5185\u3059\u308B\u3002\u958B\u3044\u305F\u5F8C\u306F\u3001\u6249\u3092\u304F\u3050\u3063\u3066\u9032\u3080","coral",2,"\u9053"],coral:["\u3082\u3082\u3044\u308D\u73CA\u745A","2\u3064\u3081\u306E\u6D77\u306E\u5B9D","\u59EB\u304C\u6B69\u3044\u3066\u62FE\u3044\u3001\u8C9D\u306E\u76C6\u306B\u306E\u305B\u3066\u982D\u306E\u4E0A\u3078\u304B\u304B\u3052\u308B","altar",3,"\u5B9D\u7269"],valve_c:["\u5DE6\u306E\u6C34\u9580\u306E\u8F2A","\u5DE6\u306E\u5927\u6EDD\u3092\u8D77\u3053\u3059\u8F2A","\u59EB\u304C\u8F2A\u3092\u56DE\u3059\u3068\u3001\u5DE6\u306E\u6EDD\u304C\u843D\u3061\u3001\u6DF1\u3044\u6C60\u304C\u4E2D\u306E\u6BB5\u307E\u3067\u6E80\u3061\u308B","fall \u2192 pool3 \u2192 raft",3,"\u4ED5\u639B\u3051"],fall:["\u5927\u6EDD","\u4E0A\u306E\u6C34\u8DEF\u304B\u3089\u843D\u3061\u308B\u6C34\u30022\u3059\u3058\u3042\u308B","\u843D\u3061\u308B\u524D\u306F\u3001\u6EDD\u53E3\u306E\u5CA9\u304B\u3089\u7802\u304C\u3053\u307C\u308C\u308B\u3002\u843D\u3061\u305F\u5F8C\u306F\u3001\u3057\u3076\u304D\u304C\u5927\u304D\u304F\u306F\u306D\u308B","pool3",3,"\u6C34\u306E\u9053"],pool3:["\u6DF1\u3044\u6C60\u306E\u6C34","3\u3064\u3081\u306E\u300C\u6E9C\u307E\u308B\u6C34\u300D\u30022\u6BB5\u968E\u3067\u6E80\u3061\u308B","\u89E6\u3063\u305F\u6240\u306B\u6CE2\u306E\u8F2A\u304C\u5E83\u304C\u308A\u3001\u821F\u304C\u4F7F\u3048\u308B\u9593\u306F\u3001\u59EB\u304C\u821F\u3067\u305D\u3053\u3078\u9032\u3080","raft",3,"\u6E9C\u307E\u308B\u6C34"],raft:["\u5927\u304D\u306A\u6D6E\u304D\u8C9D","\u6C34\u4F4D\u3068\u3044\u3063\u3057\u3087\u306B\u59EB\u3092\u4E0A\u3078\u904B\u3076\u3001\u8C9D\u306E\u821F","\u59EB\u304C\u4E57\u308A\u3001\u6B21\u306E\u884C\u304D\u5148\u3078\u3059\u3079\u3063\u3066\u3044\u304F\u3002\u6C34\u306E\u4E0A\u306A\u3089\u3001\u89E6\u3063\u305F\u6240\u3078\u81EA\u7531\u306B\u9032\u3081\u308B","valve_d",3,"\u9053"],valve_d:["\u53F3\u306E\u6C34\u9580\u306E\u8F2A","\u6C34\u306E\u4E0A\u304B\u3089\u3057\u304B\u5C4A\u304B\u306A\u3044\u3001\u304B\u3079\u306E\u8F2A\u3002\u53F3\u306E\u5927\u6EDD\u3092\u8D77\u3053\u3059","\u59EB\u304C\u821F\u306E\u4E0A\u304B\u3089\u8F2A\u3092\u56DE\u3059\u3002\u53F3\u306E\u6EDD\u304C\u843D\u3061\u3001\u821F\u3054\u3068\u4E0A\u306E\u6BB5\u307E\u3067\u4E0A\u304C\u308B","fall \u2192 pool3 \u2192 star",3,"\u4ED5\u639B\u3051"],star:["\u304D\u3093\u306E\u30D2\u30C8\u30C7","3\u3064\u3081\u306E\u6D77\u306E\u5B9D","\u59EB\u304C\u6B69\u3044\u3066\u62FE\u3044\u3001\u8C9D\u306E\u76C6\u306B\u306E\u305B\u3066\u982D\u306E\u4E0A\u3078\u304B\u304B\u3052\u308B","altar",3,"\u5B9D\u7269"],altar:["\u796D\u58C7","\u6D77\u306E\u5B9D\u30923\u3064\u306A\u3089\u3079\u308B\u53F0","\u305D\u308D\u3063\u3066\u3044\u306A\u3044\u9593\u306F\u3001\u8DB3\u308A\u306A\u3044\u5B9D\u306E\u304B\u305F\u3061\u304C\u5149\u308B\u3002\u305D\u308D\u3046\u3068\u3001\u5B9D\u3092\u7F6E\u3044\u3066\u5927\u8C9D\u304C\u76EE\u3092\u3055\u307E\u3057\u3001\u3055\u3044\u3054\u306B\u5B9D\u3092\u3042\u3057\u3089\u3063\u305F\u304B\u3093\u3080\u308A\u304C\u59EB\u306B\u5C4A\u304F","oyster",4,"\u4ED5\u639B\u3051"],oyster:["\u7720\u308B\u5927\u8C9D","\u795E\u6BBF\u306E\u6C34\u306E\u6E90\u3092\u5B88\u308B\u8C9D\u3002\u4E2D\u306B\u5927\u304D\u306A\u771F\u73E0\u304C\u3042\u308B","\u7720\u3063\u3066\u3044\u308B\u9593\u306F\u3001\u3075\u3046\u3068\u6CE1\u3092\u306F\u304F\u3002\u76EE\u3092\u3055\u307E\u3057\u305F\u5F8C\u306F\u3001\u771F\u73E0\u304C\u660E\u308B\u304F\u306A\u308B","pool4",4,"\u751F\u304D\u3082\u306E"],pool4:["\u8F2A\u306E\u6C60\u306E\u6C34","4\u3064\u3081\u306E\u300C\u6E9C\u307E\u308B\u6C34\u300D\u3002\u6E80\u3061\u308B\u3068\u6C34\u306E\u968E\u6BB5\u3078\u3042\u3075\u308C\u308B","\u89E6\u3063\u305F\u6240\u306B\u6CE2\u306E\u8F2A\u304C\u5E83\u304C\u308B","stair",4,"\u6E9C\u307E\u308B\u6C34"],stair:["\u6C34\u306E\u968E\u6BB5","\u796D\u58C7\u306E\u6C34\u304C\u3001\u5927\u6EDD\u306E\u9593\u306E\u6C60\u307E\u3067\u6D41\u308C\u304A\u3061\u308B\u9053","\u6D41\u308C\u308B\u524D\u306F\u3001\u6BB5\u306E\u8C9D\u3082\u3088\u3046\u304C\u304D\u3089\u308A\u3068\u3059\u308B\u3002\u6D41\u308C\u305F\u5F8C\u306F\u3001\u3057\u3076\u304D\u304C\u306F\u306D\u308B","pool3",4,"\u6C34\u306E\u9053"],pearl:["\u771F\u73E0\uFF0824\u3053\uFF09","\u96C6\u3081\u3066\u5897\u3048\u308B\u5C0F\u3055\u306A\u5B9D\u7269\u3002\u5C0F\u3055\u306A\u8C9D\u306E\u76BF\u306B\u306E\u3063\u3066\u3044\u308B","\u59EB\u304C\u6B69\u3044\u3066\uFF08\u6C34\u306E\u4E0A\u306A\u3089\u821F\u3067\uFF09\u62FE\u3046\u3002\u753B\u9762\u306E\u9996\u304B\u3056\u308A\u306B1\u3064\u5897\u3048\u308B","\u2015",1,"\u5B9D\u7269"],lamp:["\u771F\u73E0\u306E\u706F\u308A","\u6C34\u304C\u6765\u305F\u6240\u304B\u3089\u3068\u3082\u308B\u706F\u308A\u3002\u3082\u3046\u8D77\u3053\u3057\u305F\u5834\u6240\u306E\u3057\u308B\u3057","\u7720\u3063\u3066\u3044\u308B\u9593\u306F\u3001\u4E00\u77AC\u3060\u3051\u307B\u306E\u304B\u306B\u5149\u308B\u3002\u3068\u3082\u3063\u305F\u5F8C\u306F\u3001\u9234\u306E\u3088\u3046\u306B\u9CF4\u3063\u3066\u660E\u308B\u304F\u306A\u308B","\u2015",1,"\u304B\u3056\u308A"],flower:["\u30A4\u30BD\u30AE\u30F3\u30C1\u30E3\u30AF\u306E\u82B1","\u6C34\u304C\u6765\u308B\u3068\u958B\u304F\u3001\u82B1\u306E\u3088\u3046\u306A\u751F\u304D\u3082\u306E","\u304D\u3085\u3063\u3068\u9589\u3058\u3066\u3001\u307E\u305F\u3086\u3063\u304F\u308A\u958B\u304F","\u2015",1,"\u751F\u304D\u3082\u306E"],poco:["\u30DD\u30B3\uFF08\u5B50\u30AC\u30E1\uFF09","\u59EB\u306E\u306A\u304B\u307E\u3002\u6B21\u306B\u89E6\u308B\u3068\u3088\u3044\u5834\u6240\u306E\u3068\u306A\u308A\u3067\u3001\u3075\u308F\u3075\u308F\u6D6E\u3044\u3066\u5F85\u3064","\u6CE1\u306E\u4E2D\u3067\u5B99\u8FD4\u308A\u3057\u3066\u9CF4\u304F","\u6B21\u306E\u4ED5\u639B\u3051",1,"\u751F\u304D\u3082\u306E"],princess:["\u30DF\u30CA\u30E2\u59EB","\u4E3B\u4EBA\u516C","\u624B\u3092\u3075\u308B\u3002\u771F\u73E0\u304C\u591A\u3044\u307B\u3069\u3001\u3088\u308D\u3053\u3073\u65B9\u304C\u5927\u304D\u304F\u306A\u308B","\u2015",1,"\u3072\u3068"],crab:["\u30AB\u30CB","\u77F3\u7573\u3092\u3055\u3093\u307D\u3059\u308B\u5C0F\u3055\u306A\u4F4F\u4EBA","\u306F\u3055\u307F\u3092\u4E0A\u3052\u3066\u306F\u306D\u308B","\u2015",1,"\u751F\u304D\u3082\u306E"],bubblefish:["\u6CE1\u306E\u9B5A","\u81EA\u5206\u306E\u6C34\u306E\u6CE1\u306B\u5165\u3063\u3066\u3001\u795E\u6BBF\u306E\u4E2D\u3092\u305F\u3060\u3088\u3046\u9B5A","\u6CE1\u306E\u4E2D\u3092\u3050\u308B\u3050\u308B\u901F\u304F\u6CF3\u3050","\u2015",1,"\u751F\u304D\u3082\u306E"],coralplant:["\u73CA\u745A\u3068\u6D77\u306E\u8349","\u6CE1\u306E\u4E2D\u306B\u751F\u3048\u305F\u3001\u6D77\u306E\u5EAD","\u3086\u308C\u3066\u3001\u5C0F\u3055\u306A\u6CE1\u3092\u51FA\u3059","\u2015",1,"\u304B\u3056\u308A"],shellpiece:["\u30AA\u30A6\u30E0\u30AC\u30A4\u306E\u6BBB\u30FB\u307B\u305F\u3066\u8C9D","\u6D77\u304B\u3089\u6765\u305F\u98FE\u308A\u3002\u5B9D\u3068\u306F\u5F62\u3082\u8272\u3082\u3061\u304C\u3046","\u8C9D\u306E\u97F3\u304C\u9CF4\u308A\u3001\u304D\u3089\u3081\u304F","\u2015",1,"\u304B\u3056\u308A"],whale:["\u30AF\u30B8\u30E9\u306E\u89AA\u5B50\u3068\u6D77","\u6CE1\u306E\u5916\u306E\u6D77\u3002\u30AF\u30B8\u30E9\u3068\u9B5A\u3068\u30A8\u30A4\u304C\u6CF3\u3044\u3067\u3044\u308B","\u30AF\u30B8\u30E9\u304C\u6B4C\u3044\u306A\u304C\u3089\u8FD1\u304F\u3092\u6CF3\u3044\u3067\u304F\u308B","\u2015",1,"\u751F\u304D\u3082\u306E"],floor:["\u77F3\u7573\u30FB\u968E\u6BB5","\u6B69\u3051\u308B\u5834\u6240","\u89E6\u3063\u305F\u5834\u6240\u3078\u59EB\u304C\u6B69\u3044\u3066\u3044\u304F\u3002\u8DB3\u3082\u3068\u306B\u6CE2\u306E\u3057\u308B\u3057\u304C\u51FA\u308B","\u2015",1,"\u9053"],stone:["\u67F1\u30FB\u304B\u3079\u30FB\u5CA9","\u795E\u6BBF\u306E\u77F3","\u89E6\u3063\u305F\u6240\u304B\u3089\u7802\u307C\u3053\u308A\u304C\u3075\u308F\u308A\u3068\u7ACB\u3061\u3001\u59EB\u304C\u8FD1\u304F\u307E\u3067\u6B69\u3044\u3066\u898B\u3042\u3052\u308B","\u2015",1,"\u304B\u3056\u308A"]};var g0=(s,e,t,a)=>s+(e-s)*(1-Math.exp(-t*a)),sc=class{constructor(e){this.c=e.map(([t,a,i,n,r])=>({x:t,z:a,y0:i,y1:n,r:r*1.95+.06,ro:r,k:0}))}setCaps(e,t){let a=this.caps=new Et(e,t,4);return a.frustumCulled=!1,a.count=0,a}hit(e,t,a,i){let n=a[0]-t[0],r=a[2]-t[2],o=n*n+r*r||1,c=((e.x-t[0])*n+(e.z-t[2])*r)/o;if(c<0||c>1)return 0;let h=t[1]+(a[1]-t[1])*c;if(h<e.y0-.3||h>e.y1+.4)return 0;let l=Math.hypot(t[0]+n*c-e.x,t[2]+r*c-e.z),d=e.r*.72+i*c;return l<d?1:l<d+.3?1-(l-d)/.3:0}update(e,t,a,i){let n=a.w>.5,r=[t.x,t.y,t.z],o=[a.x,a.y+.15,a.z],c=[];for(let d of this.c){let p=0,f=Math.hypot(d.x-r[0],d.z-r[2]);if(n){let u=d.on?.16:0;(f<d.r+1.5+u*2&&r[1]<d.y1+.5||this.hit(d,r,o,.42+u)>=.5||i&&this.hit(d,r,i,.25+u)>=.5)&&(p=1)}d.on=p>0,d.k=g0(d.k,p,p>d.k?7:4,e),Math.abs(d.k-p)<.02&&(d.k=p),d.k>.015&&c.push(d)}c.sort((d,p)=>p.k-d.k);let h=Le.uColA.value,l=Le.uColB.value;for(let d=0;d<4;d++){let p=c[d];p?(h[d].set(p.x,p.z,p.r,p.k),l[d].set(p.y0,p.y1)):h[d].set(0,0,-1,0)}if(this.on=c.slice(0,4),this.caps){let d=new Ae,p=this.on.filter(f=>f.k>.3);p.forEach((f,u)=>this.caps.setMatrixAt(u,d.makeScale(f.ro*.955,1,f.ro*.955).setPosition(f.x,f.y0+.572,f.z))),this.caps.count=p.length,this.caps.visible=p.length>0,this.caps.instanceMatrix.needsUpdate=!0}}};function pf(){let s=new Ce({uniforms:rt(),side:Nt,depthWrite:!1,vertexShader:Pe+"varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*200.,1.);gl_Position=p.xyww;}",fragmentShader:Pe+`varying vec3 d;void main(){vec3 D=normalize(d);vec3 c=seaBase(D.y);
    // \u9060\u304F\u306E\u6D77\u5E95\u306E\u5C71\u306A\u307F
    vec2 dn=normalize(D.xz+1e-5);float h=.018+.050*noise(dn*3.+9.)+.022*noise(dn*9.+4.)+.008*noise(dn*31.);float h2=.045+.075*noise(dn*2.2+23.)+.02*noise(dn*12.+2.)+.006*noise(dn*40.+5.);
    // \u9060\u304F\u306E\u5CA9\u5C71\u3068\u3001\u304B\u3059\u3093\u3060\u53E4\u3044\u67F1\u306E\u5F71
    float az=atan(D.x,-D.z)*.1591549;float cn=az*90.,ci=mod(floor(cn),90.),cf=fract(cn)-.5;float hs=hash(vec2(ci,3.)),cl=smoothstep(.50,.72,noise(dn*2.6+41.));float top=.050+.060*hs*cl;float w=.13+.05*hs;float col=step(.45,hash(vec2(ci,9.)))*cl*smoothstep(w+.05,w,abs(cf))*smoothstep(.004,-.002,D.y-top);float cap=step(.45,hash(vec2(ci,9.)))*cl*smoothstep(w+.17,w+.10,abs(cf))*smoothstep(.003,-.001,abs(D.y-top+.003)-.004);
    c=mix(c,seaBase(-.02)*.92,smoothstep(.012,-.012,D.y-h2)*.35);c=mix(c,seaBase(-.06)*.90,max(col,cap)*.42);c=mix(c,seaBase(-.10)*.95,smoothstep(.008,-.008,D.y-h)*.55);
    if(D.y>.05){ // \u6C34\u9762\uFF1A\u9060\u8FD1\u306E\u3064\u3044\u305F\u6CE2\u306E\u7DB2\u3068\u3001\u592A\u967D\u306E\u306B\u3058\u307F
      vec2 p=D.xz/(D.y+.08)*1.15;float a=causAt(p*.16+uTime*.008),b=causAt(p.yx*.075-uTime*.005);float k=smoothstep(.10,.75,D.y);c+=vec3(.75,1.,.92)*(a*a*.55+b*.25)*k*.62;
      float s=sat(dot(D,uSunDir));vec2 q=(D.xz/D.y-uSunDir.xz/uSunDir.y);float dd=length(q);c+=vec3(1.,.96,.80)*(1.6*exp(-dd*dd*7.)*(.55+1.2*a)+.40*exp(-dd*1.9));
      vec2 qn=normalize(q+1e-5);float ray=noise(qn*7.+uTime*.10)*noise(qn*19.+4.-uTime*.13);c+=vec3(.62,.95,.90)*ray*exp(-dd*.85)*.75*smoothstep(.05,.35,D.y);}
    gl_FragColor=vec4(c,1.);}`}),e=new Ie(new ta(1,48,32),s);return e.frustumCulled=!1,e.renderOrder=-10,e}function mf(){let s=new Ce({uniforms:rt(),side:Nt,transparent:!0,depthWrite:!1,blending:aa,vertexShader:Pe+"varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",fragmentShader:Pe+`varying vec3 vW;void main(){vec3 n=normalize(uDome.xyz-vW),V=normalize(cameraPosition-vW);float nv=sat(dot(n,V));vec2 p=vW.xz*.045+vW.y*.03;float f=noise(p*2.+uTime*.05)+.5*noise(p*5.-uTime*.04);float th=f*1.5+nv*2.2+vW.y*.02;vec3 ir=.5+.5*cos(6.2831*(th+vec3(0.,.33,.62)));float band=smoothstep(.55,.95,noise(vec2(vW.y*.10+f*1.2,uTime*.03)));
    vec3 c=ir*(.018+.10*pow(1.-nv,2.))*(.5+band)*vec3(.9,1.,1.);vec3 R=reflect(-V,n);c+=vec3(1.,.97,.86)*pow(sat(dot(R,uSunDir)),60.)*.5;gl_FragColor=vec4(c*smoothstep(-14.,6.,vW.y),1.);}`}),e=new Ie(new ta(1,64,40),s);return e.position.set(0,-6,-42),e.scale.setScalar(78),e.frustumCulled=!1,e.renderOrder=1,e}function gf(s,e){let t=s.length,a=new Qt;a.setAttribute("position",new Ge(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]),a.setAttribute("a",new ht(Float32Array.from(s.flat()),4)),a.instanceCount=t;let i=new Ce({uniforms:rt({...e,uK:{value:1}}),transparent:!0,depthWrite:!1,depthTest:!1,blending:aa,side:ut,vertexShader:Pe+"attribute vec4 a;varying vec2 q;varying float vz,sd;void main(){q=position.xy;sd=a.x*3.1+a.z;vec3 b=a.xyz;vec3 c=b+uSunDir*position.y*30.;vec3 s=normalize(cross(uSunDir,cameraPosition-c));c+=s*position.x*a.w*(1.-.25*position.y);vec4 v=viewMatrix*vec4(c,1.);vz=-v.z;gl_Position=projectionMatrix*v;}",fragmentShader:Pe+"uniform sampler2D tDepth;uniform vec2 uRes,uNF;uniform float uK;varying vec2 q;varying float vz,sd;void main(){float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float s=smoothstep(0.,2.5,zv-vz)*smoothstep(1.,6.,vz);float e=pow(1.-q.x*q.x,1.5)*smoothstep(0.,.12,q.y)*smoothstep(1.,.35,q.y);float st=.35+.9*noise(vec2(q.x*4.+sd,uTime*.16+sd))*noise(vec2(q.x*9.-sd,uTime*.23));float w=.6+.4*sin(uTime*.35+sd*2.);gl_FragColor=vec4(vec3(.60,.86,.78)*e*s*st*w*uK*.115,1.);}"}),n=new Ie(a,i);return n.frustumCulled=!1,n.renderOrder=30,n}function vf(s=260){let e=new Float32Array(s*3);for(let n=0;n<s*3;n++)e[n]=Math.random();let t=new at;t.setAttribute("position",new Ge(e,3));let a=new Ce({uniforms:rt({uPx:{value:1}}),transparent:!0,depthWrite:!1,blending:aa,vertexShader:Pe+"uniform float uPx;varying float k;void main(){vec3 B=vec3(22.,9.,22.);vec3 p=position*B+vec3(sin(uTime*.11+position.y*9.),uTime*.07*(.4+position.x),cos(uTime*.09+position.x*7.))*.8;vec3 o=cameraPosition-B*.5;p=mod(p-o,B)+o;vec4 v=viewMatrix*vec4(p,1.);k=(.4+.6*sin(uTime*(.5+position.z)+position.x*40.))*smoothstep(12.,7.,-v.z)*smoothstep(.6,1.6,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=uPx*(.012+.016*position.z)/max(-v.z,.1)*900.;}",fragmentShader:"precision highp float;varying float k;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vec3(.65,.95,.88)*pow(1.-r,2.)*max(k,0.)*.38,1.);}"}),i=new di(t,a);return i.frustumCulled=!1,i.renderOrder=31,i}var Ha=O,At=(s,e,t,a)=>s+(e-s)*(1-Math.exp(-t*a)),ti=(s,e,t)=>(t=Math.min(1,Math.max(0,(t-s)/(e-s))),t*t*(3-2*t)),ai=(s,e,t)=>Math.min(t,Math.max(e,s));var rc=class{constructor(e,t,a){this.A=e,this.pipe=t,this.q=a,this.L=e.L,this.t=0;let i=this.L;this.S={gate:!1,sp:[!1,!1,!1],c:!1,d:!1,altar:!1,end:!1,pearls:new Set,tr:new Set},this.world=new Vo(e,t),this.water=new Yo(i,t),this.nav=new Zo(e.nav,i),this.cam=new Qo(t.cam),this.fx=new ac(t.trans,t.uScene),this.hero=new ec(e.C,e.CM,t.opaque,t.casters),this.beasts=new tc(e.C,t,i),this.beasts.initCrabs(e.M.p_crab.g,this.world.mats.crab,this.nav),t.opaque.add(pf()),t.trans.add(mf()),t.trans.add(this.rays=gf([[1.5,0,6,1.7],[-4.5,0,2.5,1.2],[6.5,0,-4,1.4],[0,-1,-10.5,1.6],[-3.2,1.8,-26,1.6],[3.4,1.8,-31,1.4],[-1,1.2,-29,1.1],[5,3.4,-47.5,1.3],[-3.5,0,-57,1.7],[2.5,0,-60,1.9],[0,6.6,-87,2.4],[-6,6.6,-84,1.2],[6,6.6,-90,1.4]],t.uScene)),t.trans.add(this.motes=vf(260)),this.ring=this.mkRing(),this.sound=new nc,t.occl=this.occl=new sc(i.columns??[]),t.opaque.add(this.occl.setCaps(Uh(1,[.8,.78,.73,1]),this.world.mats.stone)),this.scripts=[],this.busy=null,this.path=null,this.then=null,this.pend=null,this.reg={},this.items=[],this.on={raft:!1},this.lampT=i.lamps.map(()=>0),this.flash=i.lamps.map(()=>0),this.doorK=0,this.bfill=0,this.sluice=0,this.vr={a:0,c:0,d:0},this.vv={a:0,c:0,d:0},this.oy=0,this.bp=0,this.spw=[0,0,0],this.wob={},this.sh=i.shells.map(()=>({dip:0,v:0})),this.raft={x:i.raft.sleep[0],z:i.raft.sleep[1],y:i.pools.deep.bottom+.35,v:0,w:0},this.stepAcc=0,this.amb=Ii.map(()=>new Ha(.5,.8,.85)),this.ambT=0,this.readProbe(),this.setPearls(),this.setTreasures(),this.ui=new ic(this),this.items_(),this.refresh(),this.hero.place(...i.start,0),this.cam.yaw=0,this.cam.snap(this.hero),this.pick=new ra(Pe+"uniform sampler2D tD;uniform mat4 uI;uniform vec2 uP;void main(){float z=texture2D(tD,uP).r;vec4 h=uI*vec4(uP*2.-1.,z*2.-1.,1.);gl_FragColor=vec4(h.xyz/h.w,z);}",{tD:{value:null},uI:t.uScene.uInvPV,uP:{value:new xe}}),this.pickRT=sa(1,1,{type:Wt,minFilter:tt,magFilter:tt}),this.started=!1,this.input(),this.perf={ms:16,n:0,lo:0,hi:0},(a.has("play")||a.has("manual"))&&this.start(!1)}readProbe(){let e=this.L,t=r=>{let o=r.image,c=document.createElement("canvas");c.width=o.width,c.height=o.height;let h=c.getContext("2d",{willReadFrequently:!0});return h.drawImage(o,0,0),{d:h.getImageData(0,0,o.width,o.height).data,w:o.width,h:o.height}},a=t(this.A.LM[5].a),i=t(this.A.LM[5].b),n=[-14,-98,28,116];this.probe=(r,o)=>{let c=ai(Math.floor((r-n[0])/n[2]*a.w),0,a.w-1),h=ai(Math.floor((o-n[1])/n[3]*a.h),0,a.h-1),l=(h*a.w+c)*4,d=u=>(a.d[l+u]/255)**2*2.4,p=u=>(i.d[l+u]/255)**2,f=Le.uAmbT.value;return{a:[d(0)*f.x,d(1)*f.y,d(2)*f.z],l:[p(0)*2.4,p(1)*2.4],s:p(2)*1.2}},this.pp=[[[-7,-11],[0,-10],[6,-11],[-8,-7]],[[-3,-27],[3,-30],[0,-25],[0,-32]],[[-4,-61],[4,-61],[0,-57],[0,-53]],[[-3.8,-87],[3.8,-87],[0,-83.2],[0,-90.8]]].map(r=>r.map(([o,c])=>this.probe(o,c)))}ambUpdate(){for(let e=0;e<4;e++){let t=Le.uLamps.value[e],a=Le.uLampCol.value,i=0,n=0,r=0;for(let o of this.pp[e]){let c=o.l[0]*t.x+o.l[1]*t.y;i+=o.a[0]+c*a.x,n+=o.a[1]+c*a.y,r+=o.a[2]+c*a.z}this.amb[e].set(i/4+.06,n/4+.08,r/4+.08)}}mkRing(){let e=new Ce({uniforms:rt({uA:{value:9},uK:{value:1}}),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8,blending:aa,vertexShader:"varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;uniform float uA,uK;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);float sc=r*(1.+.05*cos(a*8.));float w=0.;for(int i=0;i<3;i++){float t=uA*1.15-float(i)*.22;float R=t*.95;w+=smoothstep(.055,.0,abs(sc-R))*smoothstep(1.,.35,t)*step(0.,t);}float c=smoothstep(.12,.0,r)*smoothstep(.5,.0,uA);gl_FragColor=vec4(vec3(.75,1.,.95)*(w*.55+c*.6)*smoothstep(1.,.8,r),1.);}"}),t=new Ie(new fa(2,2).rotateX(-Math.PI/2),e);return t.scale.setScalar(.75),t.visible=!1,t.renderOrder=3,this.pipe.trans.add(t),t}setPearls(){let e=this.L,t=this.world,a={0:()=>!0,1:()=>this.S.gate,3:()=>this.S.sp.every(r=>r),5:()=>this.S.d};this.P=[];let i=r=>this.P.push({k:0,got:!1,up:!1,...r,i:this.P.length});for(let r of e.pearls){let o=this.nav.ix(r[0],r[2]);i({x:r[0],y:r[1],z:r[2],y0:r[1],fl:this.inDeep(r[0],r[2]),on:a[r[3]]??a[5]})}e.floatpearls.forEach((r,o)=>{if(r.pool==="spring"){let c=e.pools.spring.c;i({x:c[0]+Math.cos(r.a)*r.r,z:c[1]+Math.sin(r.a)*r.r,y:0,pool:1,on:()=>this.water.lv[1]>1.15+o*.3,r:2})}else i({x:r.p[0],z:r.p[1],y:0,pool:2,on:()=>this.water.lv[2]>3,r:2})});let n=this.A.M.p_shell_lo.g.clone();this.dish=new Et(n,t.mats.shell,this.P.length),this.dish.frustumCulled=!1,this.pipe.opaque.add(this.dish),this.pfly=[]}setTreasures(){this.T=this.world.treasures.map((e,t)=>({o:e,id:e.userData.id,s:e.userData.s,home:e.userData.home,st:"hide",k:0,on:[()=>this.water.lv[0]>this.L.pools.moat.full-.25,()=>this.doorK>.6,()=>this.S.d&&this.water.lv[2]>2.9][t]}))}start(e=!0){this.started||(this.started=!0,this.beasts.pose=null,this.ui.begin(),e&&this.sound.start(),this.cam.endShot(),this.cam.idle=0,e&&(this.hero.play("wave",1.9),this.sound.sfx("poco"),this.beasts.spin=1.1),this.run((function*(t){yield e?1.7:0,!t.path&&!t.busy&&(t.aim=Math.PI)})(this)))}item(e,t,a){if(!Gh[t])throw new Error("\u610F\u5473\u30DE\u30C3\u30D7\u306B\u7121\u3044: "+t);this.items.push({key:e,sem:t,r:.6,on:()=>!0,...a}),(this.reg[t]??=[]).push(e)}items_(){let e=this.L,t=this.S,a=this.water,i=this.world,n=this.hero,r=(c,h,l,d={})=>({p:c,act:()=>this.goto(h[0],h[1],{then:l,face:c(),...d})}),o=e.valves;this.item("valve_a","valve_a",{r:.75,...r(()=>[o.a.p[0],.98,o.a.p[2]],[o.a.stand[0],o.a.stand[2]],()=>this.turn("a"))}),this.item("sluice","sluice",{r:.8,...r(()=>[-8,2.9,-4.3],[o.a.stand[0],o.a.stand[2]],()=>this.turn("a"))}),this.item("valve_c","valve_c",{r:.75,...r(()=>[o.c.p[0],4.38,o.c.p[2]],[o.c.stand[0],o.c.stand[2]],()=>this.turn("c"))}),this.item("valve_d","valve_d",{r:.8,p:()=>[o.d.p[0]-.4,o.d.p[1],o.d.p[2]],act:()=>this.wantD()}),this.item("trough","trough",{r:.9,p:()=>[-8,1.4,-6.6],act:()=>{this.look([-8,1.3,-6.6]),a.rb.trough.userData.on?(this.fx.splash([-8,1.25,-6.6],14,.8),this.sound.sfx("splash")):(this.fx.dust([-8,1.15,-6.6],6),this.sound.sfx("dust")),this.goto(-5.6,-6.4,{face:[-8,1.3,-6.6]})}}),this.item("wheel","wheel",{r:1.3,p:()=>[-8,.3,-9.75],act:()=>{this.look([-8,0,-9.75]),a.wheelW>.3?(this.wheelKick=2.2,this.fx.splash([-8,.2,-9.4],18,1.2),this.sound.sfx("splash")):(this.wheelKick=.25,this.sound.sfx("creak")),this.goto(-5.4,-7.2,{face:[-8,.2,-9.75]})}}),e.shells.forEach((c,h)=>this.item("shells"+h,"shells",{r:.8,p:()=>i.shells[h].position.toArray(),act:()=>{this.nav.at(c.p[0],c.p[1])>=0?this.goto(c.p[0],c.p[1]):(this.fx.bubbles([c.p[0],a.lv[0],c.p[1]],7,.4,.4),a.waves.drop(0,c.p[0],c.p[1],.4,-.5,.02),this.sound.sfx("bubble"),this.goto(0,-7.2,{face:[c.p[0],-1,c.p[1]]}))}})),["conch","coral","star"].forEach((c,h)=>this.item(c,c,{r:.7,on:()=>this.T[h].st==="wait",p:()=>{let l=this.T[h].o.position;return[l.x,l.y,l.z]},act:()=>this.goto(this.T[h].home[0],this.T[h].home[2]+0)})),e.springs.forEach((c,h)=>this.item("spring"+h,"spring",{r:.95,...r(()=>[c.p[0],c.p[1]+1,c.p[2]],[c.stand[0],c.stand[2]],()=>this.wake(h))})),this.item("fountain","fountain",{r:1,p:()=>[0,3.6,-28.5],act:()=>{this.look([0,3.8,-28.5]),a.fq>.5?(this.fx.splash([0,4.8,-28.5],26,1.5),this.fx.sparkle([0,4.6,-28.5],10,.5,[.6,1,.95]),this.sound.sfx("splash")):(this.fx.bubbles([0,3.5,-28.5],5,.3),this.sound.sfx("shell"));let c=Math.atan2(n.x,n.z+28.5);this.goto(Math.sin(c)*6.1,-28.5+Math.cos(c)*6.1,{face:[0,3,-28.5]})}}),this.item("groove","groove",{r:.55,p:()=>[0,1.8,-36.4],act:()=>{a.rb.groove.userData.on?(this.fx.splash([0,1.85,-36.4],12,.7),this.sound.sfx("splash")):(this.fx.dust([0,1.8,-36.4],5),this.sound.sfx("dust")),this.goto(.9,-36.2,{face:[0,1.8,-36.6]})}}),e.buckets.forEach((c,h)=>this.item("bucket"+h,"bucket",{r:.8,p:()=>[c[0],(a.bucketY??1.55)+.5,c[1]],act:()=>{this.wob["b"+h]=1,this.sound.sfx("chain"),this.goto(c[0]*.75,-38.1,{face:[c[0],1.8,c[1]]})}})),this.item("door","door",{r:1.7,p:()=>[0,3.6,-41],act:()=>{this.doorK>.9?this.goto(0,-43.6):(this.wob.door=1,this.sound.sfx("door",.4),this.goto(0,-37.6,{face:[0,3.2,-41]}),this.pocoHint())}});for(let[c,h,l]of[["great_a",-4.6,"c"],["great_b",4.6,"d"]])this.item(c,"fall",{r:1.7,p:()=>[h*1.2,6.2,-61.2],act:()=>{if(this.look([h*1.3,6,-61.2]),t[l])this.fx.splash([h,a.lv[2]+.1,-61.2],30,2.2),a.waves.drop(2,h,-61.2,.8,-1.8,.3,.1),this.sound.sfx("splash");else{for(let d=0;d<4;d++)this.fx.dust([h*1.5,8.7-d*.5,-61.2+(Math.random()-.5)*2],4);this.sound.sfx("dust")}this.goto(h<0?-1.5:1.5,n.z<-63?-65:-49.6,{face:[h,5,-61.2]})}});this.item("raft","raft",{r:1.4,on:()=>t.c&&a.lv[2]>.55,p:()=>[this.raft.x,this.raft.y+.2,this.raft.z],act:()=>this.boardRaft()}),this.item("altar","altar",{r:1.1,...r(()=>[0,7.6,-80.9],[e.altar.stand[0],e.altar.stand[2]],()=>this.altar())}),this.item("oyster","oyster",{r:1.8,p:()=>[0,7.9,-87],act:()=>{this.wob.oy=1,t.end?(this.fx.sparkle([0,8.3,-87],26,.9),this.sound.sfx("bell"),this.burst=1):(this.fx.bubbles([0,7.9,-85.4],10,.5,.8),this.sound.sfx("bubble"));let c=Math.atan2(n.x,n.z+87);this.goto(Math.sin(c)*6,-87+Math.cos(c)*6,{face:[0,7.6,-87]})}}),this.item("stair","stair",{r:1.1,p:()=>[0,5.2,-72.4],act:()=>{this.look([0,5,-72.4]),a.rb.stair.userData.on?(this.fx.splash([0,5.2,-72.4],18,1),this.sound.sfx("splash")):(this.fx.sparkle([0,5,-72.4],10,.8,[.6,1,.95]),this.sound.sfx("shell")),this.goto(0,-67.6,{face:[0,5,-72]})}}),this.P.forEach((c,h)=>this.item("pearl"+h,"pearl",{r:.5,on:()=>c.up&&!c.got,p:()=>[c.x,c.y+.2,c.z],act:()=>this.goto(c.x,c.z)})),e.lamps.forEach((c,h)=>this.item("lamp"+h,"lamp",{r:.45,p:()=>c.p,act:()=>{this.flash[h]=1,this.sound.sfx(this.lampT[h]?"bell":"shell",.5,h),this.lampT[h]&&this.fx.sparkle(c.p,7,.3),this.look(c.p)}})),this.item("poco","poco",{r:.55,p:()=>this.beasts.pp.toArray(),act:()=>{this.beasts.spin=1.1,this.fx.bubbles(this.beasts.pp.toArray(),8,.3),this.sound.sfx("poco"),this.look(this.beasts.pp.toArray()),n.happy=Math.max(n.happy,.7)}}),this.item("princess","princess",{r:.55,p:()=>[n.x,n.y+.75,n.z],act:()=>{if(this.busy)return;this.path=null;let c=t.pearls.size+t.tr.size*3;this.hero.play(c>14?"spin":c>5?"cheer":"wave",c>14?2.4:1.8),c>5&&this.fx.sparkle([n.x,n.y+1,n.z],10,.5),this.sound.sfx("happy")}}),this.beasts.crabs.forEach((c,h)=>this.item("crab"+h,"crab",{r:.4,p:()=>[c.x,c.y+.15,c.z],act:()=>{c.wave=1.6,this.sound.sfx("crab"),this.look([c.x,c.y,c.z]),n.happy=Math.max(n.happy,.6)}})),this.beasts.bf.forEach((c,h)=>this.item("bf"+h,"bubblefish",{r:.45,p:()=>[c.x,c.y,c.z],act:()=>{c.boost=1,this.fx.bubbles([c.x,c.y,c.z],8,.25),this.sound.sfx("bubble"),this.look([c.x,c.y,c.z])}}));for(let c of["moat","pool2","pool3","pool4","flower","coralplant","shellpiece","whale","floor","stone"]){if(!Gh[c])throw new Error(c);(this.reg[c]??=[]).push("*")}}input(){let e=this.pipe.r.domElement,t=null,a,i,n,r,o,c;e.addEventListener("pointerdown",l=>{if(t===null){t=l.pointerId,a=n=l.clientX,i=r=l.clientY,o=0,c=performance.now();try{e.setPointerCapture(t)}catch{}}}),e.addEventListener("pointermove",l=>{l.pointerId===t&&(o=Math.max(o,Math.hypot(l.clientX-a,l.clientY-i)),o>14&&this.cam.drag(l.clientX-n,l.clientY-r),n=l.clientX,r=l.clientY)});let h=l=>{l.pointerId===t&&(t=null,o<=14&&l.type==="pointerup"&&this.tap(l.clientX,l.clientY))};e.addEventListener("pointerup",h),e.addEventListener("pointercancel",h),addEventListener("visibilitychange",()=>this.sound.hush(document.hidden))}proj(e){let t=new Ha(...e).project(this.pipe.cam),[a,i]=this.pipe.css;return{x:(t.x*.5+.5)*a,y:(-t.y*.5+.5)*i,z:t.z,d:this.pipe.cam.position.distanceTo(new Ha(...e))}}world_(e,t){let[a,i]=this.pipe.css,n=this.pipe.r,r=this.pick.u;r.tD.value=this.pipe.uScene.tDepth.value,r.uP.value.set(e/a,1-t/i),this.pick.render(n,this.pickRT);let o=this.pb_??=new Float32Array(4);return n.readRenderTargetPixels(this.pickRT,0,0,1,1,o),n.setRenderTarget(null),{p:[o[0],o[1],o[2]],sky:o[3]>.99999||new Ha(o[0],o[1],o[2]).distanceTo(new Ha(0,-6,-42))>76}}what(e,t){let a=this.world_(e,t),i=this.pipe.cam.position,n=a.sky?999:i.distanceTo(new Ha(...a.p)),r=null,o=1,c=this.pipe.css[1]/(2*Math.tan(this.pipe.cam.fov*Math.PI/360));for(let x of this.items){if(!x.on())continue;let S=x.p(),y=this.proj(S);if(y.z>1||y.d>46||n<y.d-x.r*1.3-1.6)continue;let w=ai(x.r*c/y.d,x.key==="princess"?26:34,190),M=Math.hypot(y.x-e,y.y-t)/w;M<o&&(o=M,r=x)}if(r)return{it:r,hit:a,sem:r.sem};if(a.sky)return{hit:a,sem:"whale"};let[h,l,d]=a.p,p=i,f=this.water;for(let x=0;x<4;x++){let S=f.waves.pools[x],y=f.lv[x];if(p.y<y||l>y+.03)continue;let w=(p.y-y)/Math.max(p.y-l,.001),M=p.x+(h-p.x)*w,v=p.z+(d-p.z)*w;if(S.shape==="rect"?Math.abs(M-S.cx)<S.hx&&Math.abs(v-S.cz)<S.hz:(R=>R<S.r&&R>(S.r0??0))(Math.hypot(M-S.cx,v-S.cz)))return{hit:a,sem:["moat","pool2","pool3","pool4"][x],pool:x,w:[M,y,v]}}let u=1e9,b=null;for(let x of this.L.decor){let S=Math.hypot(x[1]-h,x[3]-d),y=l-x[2];if(y<-.25||y>2.6*x[5]+.4||y<.06&&S>.25)continue;let w=S/(.55*x[5]+.15);w<1&&w<u&&(u=w,b=x)}if(b)return{hit:a,sem:b[0].startsWith("flower")?"flower":/^(naut|scal)/.test(b[0])?"shellpiece":"coralplant",d:b};let m=this.nav.ix(h,d);if(m>=0&&this.nav.k[m]&&Math.abs(this.nav.H(m)-l)<.45)return{hit:a,sem:"floor"};let g=this.nav.near(h,d,-1,3);return g>=0&&Math.abs(this.nav.H(g)-l)<.25?{hit:a,sem:"floor"}:{hit:a,sem:"stone"}}tap(e,t){if(!this.started)return;this.idleT=0;let a=this.what(e,t);this.lastTap=a.it?.key??a.sem;let i=a.hit.p;if(this.sound.sfx("tap",.5),a.it)return this.busy&&!["lamp","poco","crab","bubblefish"].includes(a.sem)?(this.pend=()=>a.it.act(),a):(a.it.act(),a);let n=this.hero;if(a.sem==="whale"){this.beasts.callWhale(this.cam.yaw+Math.PI,30+14*ai(-this.cam.pitch+.3,0,1)),this.sound.sfx("whale");let r=this.pipe.cam.position;this.look([r.x+(i[0]-r.x)*.3,r.y+(i[1]-r.y)*.3+3,r.z+(i[2]-r.z)*.3]),n.happy=Math.max(n.happy,.8)}else if(a.pool!==void 0){let[r,o,c]=a.w;this.water.waves.drop(a.pool,r,c,.26,-1.5,.03,0),this.fx.splash([r,o+.02,c],12,.9),this.sound.sfx("plip"),this.go(r,c,{face:a.w})}else if(a.sem==="flower"){for(let r of this.world.flowers)Math.hypot(r.x-a.d[1],r.z-a.d[3])<.9&&(r.shut=1.4);this.sound.sfx("bubble"),this.go(i[0],i[2],{face:i,gap:.5})}else a.sem==="coralplant"?(this.fx.bubbles([a.d[1],a.d[2]+.5*a.d[5],a.d[3]],8,.3*a.d[5]),this.sound.sfx("bubble"),this.go(i[0],i[2],{face:i,gap:.5})):a.sem==="shellpiece"?(this.fx.sparkle([a.d[1],a.d[2]+.4*a.d[5],a.d[3]],12,.4),this.sound.sfx("shell"),this.go(i[0],i[2],{face:i,gap:.5})):a.sem==="floor"?this.go(i[0],i[2],{mark:i}):(this.fx.dust(i,8),this.sound.sfx("dust"),this.go(i[0],i[2],{face:i}));return a}look(e){this.hero.look=e,this.lookT=2.6}go(e,t,a={}){if(this.busy){this.pend=()=>this.goto(e,t,a);return}this.goto(e,t,a)}goto(e,t,a={}){if(this.busy){this.pend=()=>this.goto(e,t,a);return}let i=this.nav,n=this.hero,r=this.on.raft?-1:i.near(n.x,n.z),o=i.near(e,t,-1,14);o<0&&(o=i.near(e,t));let c=r<0?-9:i.comp[r];if(a.mark&&(this.ring.position.set(i.px(o),i.height(i.px(o),i.pz(o))+.02,i.pz(o)),this.ringT=0,this.ring.visible=!0),this.inDeep(e,t)&&!(o>=0&&i.comp[o]===c&&Math.hypot(i.px(o)-e,i.pz(o)-t)<.5)&&this.canSail())return this.run(this.sailTo(e,t,a),!0);if(i.comp[o]!==c){if(this.canFerry(i.comp[o]))return this.run(this.ferry(o,e,t,a),!0);if(this.on.raft){a.face&&this.faceTo(a.face);return}o=i.near(e,t,c),a={...a,then:null}}let h=i.path(r,o);if(!h)return;i.ix(e,t)===o&&(h[h.length-1]=[e,t]),this.path=h.slice(h.length>1?1:0),this.then=a.then??null,this.face=a.face??null;let l=0,d=[n.x,n.z];for(let p of this.path)l+=Math.hypot(p[0]-d[0],p[1]-d[1]),d=p;this.len=l,this.hurry=l>5.5}faceTo(e){this.aim=Math.atan2(e[0]-this.hero.x,e[2]-this.hero.z)}ports(){let e=this.nav,t=this.water.lv[2],a=t>3.05,i=(n,r)=>{let o=e.near(n,r,-1,1.2);return o<0?-2:e.comp[o]};return[{id:"ledge",s:[-5.42,-57.6],r:[-3.3,-57.6],ok:this.S.c&&t>.55&&t<.78,c:i(-5.42,-57.6)},{id:"south",s:[3.2,-50.55],r:[3.2,-52.75],ok:a,c:i(3.2,-50.55)},{id:"north",s:[0,-64.45],r:[0,-62.3],ok:a,c:i(0,-64.45)}]}canFerry(e){let t=this.ports().filter(i=>i.ok);if(!t.some(i=>i.c===e))return!1;if(this.on.raft)return!0;let a=this.nav.comp[this.nav.near(this.hero.x,this.hero.z)];return t.some(i=>i.c===a)}*walk(e,t){let a=this.nav,i=this.hero,n=a.near(i.x,i.z),r=a.near(e,t,a.comp[n]),o=a.path(n,r);if(!o)return;o[o.length-1]=[e,t],this.path=o.slice(o.length>1?1:0),this.then=null,this.face=null;let c=0,h=[i.x,i.z];for(let l of this.path)c+=Math.hypot(l[0]-h[0],l[1]-h[1]),h=l;for(this.len=c,this.hurry=c>5.5;this.path;)yield 0}*hop(e,t,a){let i=this.hero,n=i.x,r=i.z,o=i.y;i.yaw=Math.atan2(e-n,t-r),i.play("hop",.55),this.sound.sfx("hop"),this.air=!0;for(let c=0;c<.55;){c+=this.dt;let h=Math.min(1,c/.55);i.x=n+(e-n)*h,i.z=r+(t-r)*h,i.y=o+((typeof a=="function"?a():a)-o)*h,yield 0}this.air=!1}clearOfFalls(e,t){for(let[a,i]of[["great_a",-4.6],["great_b",4.6]]){if(this.water.Q(a)<.05)continue;let n=e-i,r=t+61.2,o=Math.hypot(n,r),c=3.15;if(o>=c)continue;let h=(1-o/c)*2.4,l=n/c-Math.sign(i)*.8*h,d=r/c+.6*h,p=Math.hypot(l,d)||1;e=i+l/p*c,t=-61.2+d/p*c}return[e,t]}*sail(e,t){let a=this.raft,i=a.x,n=a.z,r=Math.hypot(e-i,t-n);if(r<.05)return;let o=Math.max(1.1,r/1.9);for(let c=0;c<o;){c+=this.dt;let h=ti(0,1,c/o);[a.x,a.z]=this.clearOfFalls(i+(e-i)*h,n+(t-n)*h),Math.random()<.5&&this.water.waves.drop(2,a.x-(e-i)/r*1.3,a.z-(t-n)/r*1.3,.3,-.35,.012,0),this.on.raft&&(this.hero.yaw=this.turnTo(this.hero.yaw,Math.atan2(e-i,t-n),3)),yield 0}}turnTo(e,t,a){let i=t-e;return i=Math.atan2(Math.sin(i),Math.cos(i)),e+i*(1-Math.exp(-a*this.dt))}*board(e){yield*this.walk(...e.s),this.faceTo([e.r[0],0,e.r[1]]),yield*this.sail(...e.r),yield*this.hop(this.raft.x,this.raft.z,()=>this.raft.y-.195),this.on.raft=!0,this.raft.v-=.9,this.water.waves.drop(2,this.raft.x,this.raft.z,1.2,-.6,.03),this.sound.sfx("plip"),yield .25}*ferry(e,t,a,i){let n=this.nav.comp[e],r=this.ports().filter(c=>c.ok),o=r.find(c=>c.c===n);if(!this.on.raft){let c=this.nav.comp[this.nav.near(this.hero.x,this.hero.z)];yield*this.board(r.find(h=>h.c===c))}yield*this.sail(...o.r),yield*this.hop(...o.s,()=>this.nav.height(...o.s)),this.on.raft=!1,this.busy=null,this.goto(t,a,i)}inDeep(e,t){return Math.abs(e)<8&&t<-51&&t>-64}canSail(){if(this.on.raft)return!0;let e=this.nav.comp[this.nav.near(this.hero.x,this.hero.z)];return this.ports().some(t=>t.ok&&t.c===e)}*sailTo(e,t,a){let i=this.water.lv[2]>3.05;if(!this.on.raft){let n=this.nav.comp[this.nav.near(this.hero.x,this.hero.z)],r=this.ports().filter(o=>o.ok&&o.c===n);r.sort((o,c)=>Math.hypot(o.s[0]-this.hero.x,o.s[1]-this.hero.z)-Math.hypot(c.s[0]-this.hero.x,c.s[1]-this.hero.z)),yield*this.board(r[0])}yield*this.sail(ai(e,i?-6.5:-3.3,6.4),ai(t,-62.4,-52.6)),a.face&&this.faceTo(a.face)}boardRaft(){if(this.on.raft){if(!this.S.d)return this.run(this.toD(),!0);let i=this.hero.z;return this.goto(0,-65.2)}let e=this.nav.near(this.hero.x,this.hero.z),t=this.nav.comp[e],a=this.ports().find(i=>i.ok&&i.c===t);if(!a)return this.goto(this.raft.x,this.raft.z,{face:[this.raft.x,0,this.raft.z]});this.run((function*(i){yield*i.board(a),i.S.d?yield*i.sail(...a.id==="south"?[0,-62.3]:[3.2,-52.75]):yield*i.sail(...i.L.raft.dock[1]),i.busy=null,i.S.d&&i.goto(...a.id==="south"?[0,-65.6]:[3.2,-49.6])})(this),!0)}*toD(){yield*this.sail(...this.L.raft.dock[1]),this.faceTo(this.L.valves.d.p),yield .3}wantD(){let e=this.S;if(this.wob.vd=1,e.d){this.vv.d+=5,this.fx.sparkle(this.L.valves.d.p,8,.3),this.sound.sfx("bell");return}if(this.on.raft)return this.run((function*(a){yield*a.toD(),a.busy=null,a.turn("d")})(this),!0);let t=this.ports()[0];if(t.ok)return this.run((function*(a){yield*a.board(t),yield*a.toD(),a.busy=null,a.turn("d")})(this),!0);this.sound.sfx("shell"),this.goto(7,-49.8,{face:this.L.valves.d.p}),this.pocoHint()}run(e,t){let a={g:e,w:0};return this.scripts.push(a),t&&(this.path=null,this.busy=a),a}step(e){for(let t=0;t<this.scripts.length;){let a=this.scripts[t];a.w-=e;let i=!1;if(typeof a.u=="function"&&a.u()&&(a.u=null),a.w<=0&&!a.u){let n=a.g.next();n.done?i=!0:typeof n.value=="function"?a.u=n.value:a.w=n.value}i?(this.scripts.splice(t,1),this.busy===a&&(this.busy=null)):t++}if(!this.busy&&this.pend){let t=this.pend;this.pend=null,t()}}pocoHint(){this.beasts.spin=1.1,this.sound.sfx("poco")}turn(e){let t=this.S,a=this.L.valves[e],i=this.hero,n={a:t.gate,c:t.c,d:t.d}[e];this.faceTo(a.p);let r=a.wall?[a.p[0]-.42,a.p[1],a.p[2]]:[a.p[0]+Math.sin(a.yaw)*.42,a.p[1]+.98,a.p[2]+Math.cos(a.yaw)*.42];if(n){this.vv[e]+=6,this.fx.sparkle(r,9,.35,[.6,1,.95]),this.sound.sfx("bell"),i.play("wave",1.4);return}let o=[Math.sin(a.yaw),Math.cos(a.yaw)],c=this.on.raft?this.raft.x:i.x,h=this.on.raft?this.raft.z:i.z,l=a.wall?.42:.3,d=r[0]+o[0]*l,p=r[2]+o[1]*l,f=function*(u,b,m,g){for(let x=0;x<g;){x+=u.dt;let S=ti(0,1,x/g)*(m-b)+b,y=c+(d-c)*S,w=h+(p-h)*S;u.on.raft?u.ride=[y-c,w-h]:(i.x=y,i.z=w),u.stepping=Math.hypot(d-c,p-h)/g,yield 0}u.stepping=0};this.run((function*(u){e==="d"&&u.cam.show([r[0]-4.9,r[1]+1.5,r[2]+3.9],[r[0]-1.1,r[1]+.15,r[2]-.5],4.6,{drift:[.3,.1,-.3],fov:48}),yield .15,yield*f(u,0,1,.55),i.play("turn",2.3,{p:r,spin:()=>u.world.valves[e].rotation.z}),u.sound.sfx("turn"),u.vv[e]=2.3,u.hold=e,yield 1.7,u.hold=null,yield .35,yield*f(u,1,0,.4),u.ride=null,i.play("cheer",1.7),t[e==="a"?"gate":e]=!0,u.save(),e==="a"?u.run(u.chainA()):u.run(u.chainFall(e)),yield 1.2})(this),!0)}*chainA(){let e=this.water,t=this.L;this.sound.sfx("gate"),this.cam.show([-3.3,2.7,-8.9],a=>a<1.6?[-8,2.4,-4.6]:a<3.4?[-8,1.5,-6.4]:[-7.4,-.2,-9.4],6.6,{drift:[.9,.5,-.5]}),this.sluiceT=1,yield .5,e.hy.set("gate",1),this.sound.stage(1),yield()=>e.falls.lip.open,yield .6,this.lampsOn(0,0),this.cam.idle=0,yield()=>e.lv[0]>-1,this.cam.show([3.4,2.5,-4.2],[0,-.6,-10.8],4.6,{drift:[-1.4,.5,0],fov:46}),this.sound.sfx("rise"),yield()=>e.lv[0]>t.pools.moat.full-.14,this.sound.sfx("done"),e.hy.set("gate",.55),this.bloom(1),this.refresh(),this.hero.happy=1,this.save()}wake(e){let t=this.S,a=this.L.springs[e],i=this.hero,n=[a.p[0],a.p[1]+1,a.p[2]];if(this.faceTo(n),t.sp[e]){this.spw[e]=1,this.fx.sparkle(n,9,.4,[.6,1,.95]),this.sound.sfx("bell"),i.play("touch",1.2,{p:n});return}this.run((function*(r){{let o=a.p[0],c=a.p[2]+28.5,h=Math.sign(o*c)*1.22,l=.92,d=(o*Math.cos(h)-c*Math.sin(h))*l,p=-28.5+(o*Math.sin(h)+c*Math.cos(h))*l;r.cam.show([d,4.05,p],[a.p[0]*.92,2.75,a.p[2]],1.7,{fov:46})}yield .25,i.play("touch",1.7,{p:n}),r.sound.sfx("shell"),yield .7,r.spw[e]=1.4,r.fx.sparkle(n,16,.45),t.sp[e]=!0,r.save(),r.run(r.chainSpring(e)),yield .7,i.play("cheer",1.3),yield 1})(this),!0)}springHead(){let e=this.L.pools.spring,t=this.S.sp.filter(a=>a).length;return e.start+(e.full-e.start)*t/3}*chainSpring(e){let t=this.water,a=this.L,i=this.S.sp.filter(r=>r).length;t.w.spring.head=this.springHead(),this.sound.sfx("gate",.4),t.hy.set("s"+(e+1),1);let n=a.springs[e];this.cam.show([n.p[0]*.2,4.3,n.p[2]<-28.5?-21.2:-36.6],r=>r<1.2?[n.p[0],2.8,n.p[2]]:[0,1.7,-28.5],4.4,{drift:[-n.p[0]*.1,.3,0],fov:48}),i===1&&(this.sound.stage(2),this.lampsOn(1,0)),this.bloom(2,i/3),yield()=>t.lv[1]>this.springHead()-.04,this.sound.sfx("rise"),t.hy.set("s"+(e+1),.7),!(i<3)&&(this.d2||(this.d2=!0,this.sound.sfx("done"),this.lampsOn(1,1),yield 1,this.cam.show([2.6,5,-31],r=>r<2.4?[0,1.9,-35.4]:[0,3,-40.6],15,{drift:[-2.4,-.2,-.9],fov:48}),yield()=>this.doorK>.92,yield .9,this.cam.endShot(),this.sound.stage(3),this.refresh(),this.save()))}*chainFall(e){let t=this.water,a=this.L,i=e==="c";i||this.sound.stage(4),this.sound.sfx("gate"),t.w.deep.head=i?a.pools.deep.mid:a.pools.deep.full,this.cam.show(i?[2.6,6.4,-47.2]:[-3.6,this.hero.y+3.6,-51.6],n=>n<2.2?[i?-7:6,i?8.2:5.6,-60.4]:[i?-3.6:3.6,t.lv[2]+1,-59.5],i?6.4:7.5,{drift:[i?-1.2:1,i?-.6:1.6,0],fov:52}),yield .5,t.hy.set(i?"great_a":"great_b",1),this.lampsOn(2,i?0:1),yield()=>t.lv[2]>(i?a.pools.deep.mid:a.pools.deep.full)-.05,t.hy.set("great_a",i?.75:.6),i||t.hy.set("great_b",.6),this.sound.sfx("done"),this.bloom(i?3:4),this.refresh(),this.save(),i&&this.pocoHint()}altar(){let e=this.S,t=this.hero;if(this.faceTo([0,0,-87]),e.altar){this.fx.sparkle([0,7.8,-80.9],16,.8),this.sound.sfx("bell"),t.play("spin",2.2);return}if(e.tr.size<3){this.ui.need(),this.sound.sfx("shell"),t.play("wow",1.2),this.pocoHint();return}this.run((function*(a){yield .3,t.play("offer",2.6),yield .6;for(let i=0;i<3;i++){let n=a.T[i];n.st="fly",n.k=0,n.from=[t.x+(i-1)*.2,t.y+1,t.z-.3],n.to=[(i-1)*.72,7.88,-80.9],a.sound.sfx("pearl",1,i*4),yield .55}e.altar=!0,a.save(),yield .6,a.run(a.finale()),t.play("cheer",2),yield 1.5})(this),!0)}*finale(){let e=this.water,t=this.L,a=this.hero;this.sound.stage(5),this.sound.sfx("oyster"),this.cam.show([3.2,9.3,-80.3],[0,7.9,-87],7.5,{drift:[-3.2,.5,-.2],fov:50}),this.lampsOn(3,0),yield .7,this.oyT=1,yield 2.6,this.bpT=1,this.sound.sfx("treasure"),this.fx.sparkle([0,8.3,-87],40,1.2),yield 1,e.hy.set("pearl",1),this.bloom(5),yield 1.2,this.lampsOn(3,1),yield()=>e.lv[3]>t.pools.altar.full-.03,this.sound.sfx("done"),this.beasts.callWhale(Math.PI,46),this.sound.sfx("whale"),this.cam.show([2.6,7.4,-62.4],[0,5.7,-74],7,{drift:[-1.2,-.9,2.2],fov:48}),yield()=>e.falls.chute.open,yield 1.6,this.cam.show([a.x+.5,a.y+1.98,a.z+2.35],()=>[a.x,a.y+.92,a.z],6.2,{drift:[-1,-.12,-.1],fov:36}),a.look=null,this.faceTo([a.x,0,a.z+9]),yield .8,this.crownFly=0,yield 1.62,this.crownT=1,this.sound.sfx("treasure"),this.fx.sparkle([a.x,a.y+1.25,a.z],34,.35),a.play("spin",2.8),yield 3,a.play("cheer",2.4),this.cam.show([1.25,8.45,-76.3],[.1,8.02,-84],12,{drift:[-.1,.25,.75],fov:52,in:2.4,out:2.6}),this.beasts.callWhale(0,40),this.S.end=!0,this.save(),yield 3.2,a.play("wave",2.4),yield 3.4,this.ui.finish()}lampsOn(e,t){let i=this.L.lamps.map((n,r)=>({l:n,i:r})).filter(n=>n.l.area===e&&n.l.g===t).sort((n,r)=>r.l.p[2]-n.l.p[2]);this.run((function*(n){for(let{l:r,i:o}of i)n.lampT[o]=1,n.fx.sparkle(r.p,8,.3),n.sound.sfx("bell",.35,o),n.lampG??=[[0,0],[0,0],[0,0],[0,0]],n.lampG[e][t]=Math.min(1,n.lampG[e][t]+1/i.length),yield .28;n.lampG[e][t]=1})(this))}bloom(e,t=1){let a=this.world.flowers.filter(n=>n.g===e&&!n.open);a.sort((n,r)=>r.z-n.z);let i=Math.ceil(a.length*t);this.run((function*(n){for(let r=0;r<i;r++)a[r].open=!0,a[r].t=1,r%3===0&&(yield .09)})(this))}collectPearl(e){e.got=!0,this.S.pearls.add(e.i),this.pfly.push({p:[e.x,e.y+.22,e.z],k:0,n:this.S.pearls.size}),this.sound.sfx("pearl",1,this.S.pearls.size),this.fx.sparkle([e.x,e.y+.25,e.z],14,.25,[1,.93,.85]),this.hero.happy=1,!this.busy&&!this.path&&this.hero.play("pick",.7,{p:[e.x,e.y+.2,e.z]}),this.save()}*treasure(e,t){let a=this.hero;this.S.tr.add(e.id),e.st="hold",this.save(),a.play("raise",3),this.sound.sfx("treasure"),this.fx.sparkle([a.x,a.y+1.2,a.z],26,.5);let i=[Math.sin(a.yaw),Math.cos(a.yaw)];this.cam.show([a.x+i[0]*2.9+i[1]*.6,a.y+1.15,a.z+i[1]*2.9-i[0]*.6],()=>[a.x,a.y+1.02,a.z],3,{fov:40,in:.7,out:.9,drift:[-i[1]*.5,0,i[0]*.5]}),yield 2.4,e.st="toUI",e.k=0,yield .5,this.ui.treasure(t),a.play("cheer",1.2),yield .5}refresh(){let e=this.nav.refresh({moat:this.water.lv[0]>this.L.pools.moat.full-.16,deep:this.water.lv[2],door:this.doorK>.9})}next(){let e=this.S,t=this.L,a=this.water,i=this.hero,n=t.valves;if(!e.gate)return["valve_a",[n.a.p[0],1.1,n.a.p[2]],n.a.stand];if(a.lv[0]<t.pools.moat.full-.2)return["wait",[-1.5,.4,-7.6],[-1.5,0,-7.2]];if(!e.tr.has("conch"))return["conch",t.treasures[0].p,t.treasures[0].p];let r=t.springs.map((o,c)=>({s:o,i:c,d:Math.hypot(o.stand[0]-i.x,o.stand[2]-i.z)})).filter(o=>!e.sp[o.i]).sort((o,c)=>o.d-c.d);return r.length?["spring"+r[0].i,[r[0].s.p[0],3.1,r[0].s.p[2]],r[0].s.stand]:this.doorK<.9?["wait",[0,2.6,-39.2],[0,1.8,-37.4]]:e.tr.has("coral")?e.c?e.d?a.lv[2]<3.05?["wait",[this.raft.x,this.raft.y+1.2,this.raft.z],[i.x,i.y,i.z]]:e.tr.has("star")?e.altar?null:["altar",[0,7.9,-80.9],t.altar.stand]:["star",t.treasures[2].p,t.treasures[2].p]:this.on.raft?["valve_d",[6.6,a.lv[2]+1.3,-56.2],[6,0,-57.6]]:a.lv[2]<.6?["wait",[-6.8,3.6,-50.2],[-6.8,3.4,-49.8]]:["raft",[this.raft.x,this.raft.y+.7,this.raft.z],[-5.4,.8,-57.6]]:["valve_c",[n.c.p[0],4.6,n.c.p[2]],n.c.stand]:["coral",t.treasures[1].p,t.treasures[1].p]}tick(e){this.dt=e,this.t+=e,Le.uTime.value=this.t;let t=this.hero,a=this.water,i=this.world,n=this.L,r=this.S;this.step(e),a.tick(e,this.t),(this.rf=(this.rf??0)+e)>.25&&(this.rf=0,this.refresh());let o=0;if(this.path&&!this.air){let f=this.path[0],u=f[0]-t.x,b=f[1]-t.z,m=Math.hypot(u,b),g=Math.min(this.hurry?3.1:2.05,.55+this.len*2.4);this.vel=At(this.vel??0,g,6,e);let x=this.vel*e;if(t.yaw=this.turnTo(t.yaw,Math.atan2(u,b),9),m<=x+.02){if(t.x=f[0],t.z=f[1],this.len-=m,this.path.shift(),!this.path.length){this.path=null,this.vel=0,this.face&&this.faceTo(this.face);let S=this.then;this.then=null,S?.()}}else{let S=Math.max(.35,Math.cos(Math.atan2(Math.sin(Math.atan2(u,b)-t.yaw),Math.cos(Math.atan2(u,b)-t.yaw))));t.x+=u/m*x*S,t.z+=b/m*x*S,this.len-=x*S}o=this.vel}else this.vel=0;if(!this.path&&this.stepping&&(o=Math.min(2,this.stepping)),!this.path&&this.aim!==void 0&&this.aim!==null&&(t.yaw=this.turnTo(t.yaw,this.aim,7),Math.abs(Math.sin((this.aim-t.yaw)/2))<.01&&(this.aim=null)),this.path&&(this.aim=null),t.speed=At(t.speed,o,12,e),this.on.raft&&!this.air)t.x=this.raft.x+(this.ride?.[0]??0),t.z=this.raft.z+(this.ride?.[1]??0),t.y=this.raft.y-.195+.1*(this.ride?Math.min(1,Math.hypot(...this.ride))**3:0);else if(!this.air){let f=this.nav.ix(t.x,t.z),u=this.nav.height(t.x,t.z);if(f>=0&&this.nav.k[f]===3){let b=9,m=0;n.shells.forEach((g,x)=>{let S=Math.hypot(t.x-g.p[0],t.z-g.p[1]);S<b&&(b=S,m=x)}),u=i.shells[m].position.y-.105+.24*Math.min(.36,b*b),this.onShell!==m&&(this.onShell=m,this.sh[m].v-=.55,a.waves.drop(0,n.shells[m].p[0],n.shells[m].p[1],.9,-.5,.02),this.sound.sfx("plip",.5))}else this.onShell=-1;t.y=At(t.y,u,15,e)}if(t.speed>.4&&!this.air&&(this.stepAcc+=e*t.speed,this.stepAcc>.62)){this.stepAcc=0;let f=Math.abs(t.x)<1.35&&t.z<-64&&t.z>-69.2&&a.rb.stair.userData.on;this.sound.sfx(f?"wade":"step",.5),f&&this.fx.splash([t.x,t.y+.06,t.z],7,.6)}(this.lookT=(this.lookT??0)-e)<=0&&!this.busy&&(t.look=this.path?null:Math.sin(this.t*.23)>.2?this.beasts.pp.toArray():null),t.update(e,this.t),Le.uHero.value.set(t.x,t.y,t.z,this.air?.4:1);for(let f of["a","c","d"])this.hold!==f&&(this.vv[f]*=Math.exp(-1.6*e)),this.vr[f]+=this.vv[f]*e,i.valves[f].rotation.z=this.vr[f]+(this.wob["v"+f]?Math.sin(this.t*20)*.05:0);this.sluice=At(this.sluice,r.gate?1:0,1.4,e),i.sluice.position.y=2.28+this.sluice*.98,i.mats.wood.uniforms.uTop.value=3.7-i.sluice.position.y,this.wheelKick=(this.wheelKick??0)*Math.exp(-1.2*e),i.wheel.rotation.x-=(a.wheelW+this.wheelKick)*e;let c=[n.pools.moat,0];i.shells.forEach((f,u)=>{let b=this.sh[u],m=n.shells[u].r,g=n.pools.moat.bottom+.28,x=a.lv[0]+.125,S=x>g+.02,y=Math.max(g,x);b.v+=(-b.dip*38-b.v*4.2)*e,b.dip+=b.v*e;let w=ti(g,g+.7,x);f.position.y=y+b.dip*w+(S?Math.sin(this.t*1.1+u*2)*.022*w:0),f.rotation.x=At(f.rotation.x,w>.3?Math.sin(this.t*.8+u)*.02:.08*(u-1),2,e),f.rotation.z=At(f.rotation.z,w>.3?Math.cos(this.t*.7+u*2)*.02:.1*(u%2?1:-1),2,e)});{let f=this.raft,u=n.pools.deep.bottom+.35,b=a.lv[2]+.21;f.v+=(-f.w*26-f.v*3.2)*e,f.w+=f.v*e,f.y=Math.max(u,b)+(b>u?f.w*.14+Math.sin(this.t*.9)*.025:0),i.raft.position.set(f.x,f.y,f.z),Wo.value[3].set(f.x,f.z,.52),i.shells.forEach((m,g)=>{g<3&&Wo.value[g].set(m.position.x,m.position.z,.115)}),i.raft.rotation.set(Math.sin(this.t*.7)*.018,0,Math.cos(this.t*.8)*.018)}a.bucketFlow>.5&&(this.bfill=Math.min(1,this.bfill+e/2.2));let h=ti(.12,1,this.bfill);a.bucketY=1.55-h*1.55+.1,i.buckets.forEach((f,u)=>{let b=this.wob["b"+u]??0;f.position.y=1.55-h*1.55,f.rotation.z=Math.sin(this.t*9)*.1*b,f.userData.chain.set(f.position.y+.86,-Math.sin(f.rotation.z)*.86)});let l=ti(.3,1,this.bfill);l>this.doorK+.002&&this.doorK<.02&&this.sound.sfx("door"),this.doorK=l,i.setDoor(ai(this.doorK+(this.wob.door??0)*.035*Math.sin(this.t*14),0,1));for(let f in this.wob)this.wob[f]-=e,this.wob[f]<=0&&delete this.wob[f];if(i.springs.forEach((f,u)=>{this.spw[u]=Math.max(0,this.spw[u]-e);let b=this.spw[u];f.scale.setScalar(.8*(1+.06*Math.sin(this.t*22)*Math.min(1,b)+(r.sp[u]?.03:0)))}),this.oy=At(this.oy,this.oyT?1:0,1.1,e),i.oyTop.rotation.x=-this.oy*1.02-(this.oy<.1?.015*Math.sin(this.t*.9)+.06*Math.max(0,Math.sin((this.wob.oy??0)*9))*(this.wob.oy?1:0)+.02:0),i.oyTop.position.y=n.oyster.p[1]+1.34-.2*Math.max(0,1-this.oy*5),i.oyIn.visible=this.oy<.24,i.oyIn.scale.y=Math.max(.02,1-this.oy*4),i.bigPearl.visible=this.oy>.04,i.bigPearl.scale.setScalar(.78+.22*Math.min(1,this.oy*3.5)),this.bp=At(this.bp,this.bpT?1:0,1,e),i.bigPearl.material.uniforms.uLampK.value=this.bp*(.72+.06*Math.sin(this.t*1.7)),t.uCrown.value=At(t.uCrown.value,this.crownT?1:0,1.5,e),this.crownFly!==void 0&&this.crownFly<1){this.crownFly=Math.min(1,this.crownFly+e/1.6);let f=this.crownFly,u=f*f*(3-2*f),b=t.headPos(),m=i.crown,g=[u*b.x,8.5+(b.y+.12-8.5)*u+Math.sin(u*Math.PI)*1.1,-87+(b.z+87)*u];m.visible=!0,m.matrixAutoUpdate=!0,m.position.set(...g),m.rotation.set(0,t.yaw+(1-u)*9,0),m.scale.setScalar(.112+.12*Math.sin(u*Math.PI)),this.fx.sparkle(g,2,.1)}else if(this.crownT){this.crownK=Math.min(1,(this.crownK??0)+e*1.6);let f=this.crownK;i.crown.visible=!0,t.crownAt(i.crown,.112*(1+.25*Math.sin(f*Math.PI)*(1-f)))}for(let f=0;f<4;f++){let u=Le.uLamps.value[f],b=this.lampG?.[f]??[0,0];u.x=At(u.x,b[0],2.2,e),u.y=At(u.y,b[1],2.2,e)}this.lampT.forEach((f,u)=>{let b=this.flash[u]=Math.max(0,this.flash[u]-e*1.3),m=i.lampK[u],g=At(m,f,3,e),x=ai(g+b*(f?.6:.35),0,1.6);(Math.abs(g-m)>5e-4||b>0||this.lf?.[u])&&(i.lampK[u]=g,i.lamps.userData.gl[u]=x,i.lamps.geometry.attributes.glow.needsUpdate=!0,i.halo.userData.k[u]=x,i.halo.geometry.attributes.k.needsUpdate=!0,(this.lf??={})[u]=b>0)}),this.aw=At(this.aw??0,(r.gate?.25:0)+r.sp.filter(f=>f).length*.08+(r.d?.25:0)+(r.end?.26:0),.5,e),Le.uAwake.value=this.aw,this.ambUpdate();for(let f of i.flowers){f.shut=Math.max(0,(f.shut??0)-e);let u=f.shut>0?.1:f.t;Math.abs(f.v-u)>.002&&(f.v=At(f.v,u,f.shut>0?9:1.5,e),f.set(f.v))}t.pearls=this.S.pearls.size,this.pearlsTick(e),this.treasTick(e),this.casterSync(),(this.lodT=(this.lodT??0)-e)<0&&(this.lodT=.2,this.world.lod(this.pipe.cam.position));let d=this.next();this.nx=d;let p=null;if(d){if((this.wayT=(this.wayT??0)-e)<0||this.wayK!==d[0]){this.wayT=.8,this.wayK=d[0];let f=this.nav,u=f.near(t.x,t.z),b=f.near(d[2][0],d[2][2],f.comp[u]),m=this.on.raft?null:f.path(u,b);if(this.way=null,m&&m.length>1){let g=1;for(;g<m.length-1&&Math.hypot(m[g][0]-t.x,m[g][1]-t.z)<1.6;)g++;this.way=m[g]}}if(this.way){let f=this.way[0]-t.x,u=this.way[1]-t.z,b=Math.hypot(f,u);b>.3&&(p=[f/b,u/b])}}if(this.beasts.update(e,this.t,{hero:t,guide:d?.[1],gk:d?.[0],way:p,floor:(f,u)=>{let b=this.nav.ix(f,u),m=b>=0&&this.nav.k[b]&&this.nav.k[b]!==2?this.nav.H(b):-3;return Math.max(m,u<-51&&u>-64&&Math.abs(f)<8?a.lv[2]:-3)}}),this.started&&d&&!this.cam.manual&&!this.busy&&!this.cam.shot&&!this.cam.sw&&d[0]!=="wait"){let f=this.cam;if(d[0]!==this.nk&&(this.nk=d[0],this.nw=this.nk0?.8:.35,this.nk0=!0),this.nw>0){if(this.nw-=e,this.nw<=0){let u=f.off(t,d[1]);f.di>1.2&&Math.abs(u)>.45&&f.sweep(u,1.4+Math.abs(u)*.75)}}else if(f.idle>7&&f.di>7&&t.speed<.1){let u=f.off(t,d[1]);Math.abs(u)>.8&&f.sweep(u,2.6+Math.abs(u))}}this.idleT=(this.idleT??0)+e,this.idleT>14&&d&&this.started&&(this.idleT=6,this.pocoHint());{let f=this.beasts.poco.position;this.cam.avoid=[f.x,f.z]}this.cam.update(e,t,this.nav),this.started||this.titleCam(),this.occl.update(e,this.pipe.cam.position,Le.uFocus.value,d&&Math.hypot(d[1][0]-t.x,d[1][2]-t.z)<15?d[1]:null),this.ring.visible&&(this.ringT+=e,this.ring.material.uniforms.uA.value=this.ringT,this.ringT>1.4&&(this.ring.visible=!1)),a.view(this.pipe.cam,this.amb),this.fx.update(this.t),this.sound.update(e,this),this.ui.update(e)}titleCam(){let e=this.hero,t=this.pipe.cam,a=.3+.025*Math.sin(this.t*.13),i=3.5,n=e.x+Math.sin(a)*i,r=e.z+Math.cos(a)*i,o=[Math.cos(a),-Math.sin(a)],c=[-Math.sin(a),-Math.cos(a)];t.position.set(n+o[0]*.55,e.y+1.16,r+o[1]*.55),this.cam.lastL=new Ha(t.position.x+c[0]*6+o[0]*.22,e.y+1.42,t.position.z+c[1]*6+o[1]*.22),this.beasts.pose=[e.x+o[0]*1.85+c[0]*.3,e.y+1.02,e.z+o[1]*1.85+c[1]*.3,t.position.x,t.position.z],t.lookAt(this.cam.lastL),t.fov!==44&&(t.fov=44,t.updateProjectionMatrix()),this.cam.from={p:t.position.clone(),l:this.cam.lastL.clone(),fov:44},this.cam.kk=0,this.cam.outD=2.6,e.look=[t.position.x,e.y+1.1,t.position.z],this.lookT=1,Le.uFocus.value.w=0}pearlsTick(e){let t=this.world,a=this.hero,i=new Ae,n=new kt,r=this.water;this.P.forEach((o,c)=>{if(!o.up&&o.on()&&(o.up=!0,this.t>.5&&this.fx.sparkle([o.x,o.y+.2,o.z],8,.2)),o.k=At(o.k,o.up?1:0,4,e),o.pool)o.y=r.lv[o.pool]-.03+Math.sin(this.t*1.2+c)*.02;else if(o.fl){let d=r.lv[2]-.03;o.y=Math.max(o.y0,d+Math.sin(this.t*1.2+c)*.02),o.r=d>o.y0?2:.9}if(o.pool===2||o.fl&&o.r>1){let d=this.raft,p=o.x-d.x,f=o.z-d.z,u=Math.hypot(p,f)||1;if(u<1.95){let b=Math.min(1,e*8)*(1.95-u)/u;o.x=ai(o.x+p*b,-7.55,7.55),o.z=ai(o.z+f*b,-63.55,-51.45)}}let h=Math.max(o.k,1e-4);this.dish.setMatrixAt(c,i.compose(new Ha(o.x,o.y+(o.pool||o.fl?.075:.035)*h,o.z),n.setFromEuler(new Ut(0,c*2.4,0)),new Ha(.25*h,.25*h,.25*h)));let l=o.got?1e-4:.115*h;t.pearls.setMatrixAt(c,i.makeScale(l,l,l).setPosition(o.x,o.y+(o.pool||o.fl?.195:.155)*h,o.z)),o.up&&!o.got&&o.k>.6&&this.started&&Math.hypot(a.x-o.x,a.z-o.z)<(o.r??.8)&&Math.abs(a.y-o.y)<1.3&&this.collectPearl(o)}),this.dish.instanceMatrix.needsUpdate=t.pearls.instanceMatrix.needsUpdate=!0;for(let o=this.pfly.length-1;o>=0;o--){let c=this.pfly[o];c.k+=e/.75;let h=this.hero.b.chest.matrixWorld,l=new Ha(0,.06,.07).applyMatrix4(h),d=Math.min(1,c.k),p=d*d*(3-2*d);this.fx.put([c.p[0]+(l.x-c.p[0])*p,c.p[1]+(l.y-c.p[1])*p+Math.sin(p*Math.PI)*.55,c.p[2]+(l.z-c.p[2])*p],[0,0,0],.35,[1,.93,.85],0,.1),d>=1&&(this.pfly.splice(o,1),this.ui.pearl(c.n),this.fx.sparkle(l.toArray(),8,.12))}}treasTick(e){let t=this.hero,a=this.world.tray;a.visible&&(this.hold3=(this.hold3??0)-1)<0&&(a.scale.multiplyScalar(Math.exp(-9*e)),a.scale.x<.02&&(a.visible=!1)),this.T.forEach((i,n)=>{let r=i.o;if(i.st==="hide")if(i.on())i.st="wait",i.k=0,this.fx.sparkle([i.home[0],i.home[1]+.5,i.home[2]],20,.4);else return;r.visible=i.st!=="ui",i.k+=e;{let o=this.world.stands[n],c=this.world.standFx,h=At(c.userData.k[n],i.st==="wait"?1:0,i.st==="wait"?2.5:5,e);h>.004?(o.visible=!0,o.scale.setScalar(.56*ti(0,.8,h)),o.rotation.y=this.pipe.cam.position.z<i.home[2]?Math.PI:0):(o.visible=!1,o.scale.setScalar(1e-4)),o.updateMatrix(),this.world.standSh.setMatrixAt(n,o.matrix),this.world.standSh.instanceMatrix.needsUpdate=!0,c.userData.k[n]=h,c.geometry.attributes.k.needsUpdate=!0}if(i.st==="wait"){let o=ti(0,.6,i.k);r.scale.setScalar(i.s*1.42*o),r.position.set(i.home[0],i.home[1]+{conch:.66,coral:.24,star:.74}[i.id]+.05*Math.sin(this.t*1.6),i.home[2]),r.rotation.set(i.id==="star"?1.25:0,i.id==="star"?Math.atan2(this.pipe.cam.position.x-i.home[0],this.pipe.cam.position.z-i.home[2])+.45*Math.sin(this.t*.7):this.t*.7,0,"YXZ"),Math.random()<e*3&&this.fx.sparkle([r.position.x,r.position.y+.1,r.position.z],1,.35),!this.busy&&this.started&&Math.hypot(t.x-i.home[0],t.z-i.home[2])<1&&Math.abs(t.y-i.home[1])<1&&this.run(this.treasure(i,n),!0)}else if(i.st==="hold"){let o=ti(.12,.75,i.k),c=t.y+.78+.435*o,h=.46*(1-o*o)+.02,l={x:t.x+Math.sin(t.yaw)*h,z:t.z+Math.cos(t.yaw)*h},d=this.world.tray;d.visible=!0,d.position.set(l.x,c,l.z),d.rotation.set(0,t.yaw,0),d.scale.setScalar(Math.max(.01,.235*ti(0,.35,i.k))),this.hold3=2,r.position.set(l.x,c+{conch:.16,coral:.03,star:.25}[i.id]*o+.012*Math.sin(this.t*3),l.z),r.rotation.set(i.id==="star"?1.45:0,t.yaw+Math.sin(this.t*1.2)*.35,0,"YXZ"),r.scale.setScalar(At(r.scale.x,i.s*.92,6,e))}else if(i.st==="toUI"){let o=Math.min(1,i.k/.55),c=this.ui.slot(n),h=new Ha(c[0],c[1],.5).unproject(this.pipe.cam).sub(this.pipe.cam.position).normalize().multiplyScalar(2.2).add(this.pipe.cam.position);r.position.lerp(h,o*o*.6),r.scale.setScalar(i.s*.72*(1-.72*o)),r.rotation.y+=e*8,o>=1&&(i.st="ui",r.visible=!1)}else if(i.st==="fly"||i.st==="set"){let o=Math.min(1,i.k/1),c=o*o*(3-2*o);r.scale.setScalar(i.s*(.4+.5*c)),r.position.set(i.from[0]+(i.to[0]-i.from[0])*c,i.from[1]+(i.to[1]+{conch:.045,coral:-.1,star:.02}[i.id]-i.from[1])*c+Math.sin(c*Math.PI)*.7,i.from[2]+(i.to[2]-i.from[2])*c),r.rotation.set(i.id==="star"?1.35-.95*c:0,(1-c)*9+(i.id==="star"?-.25:.3),i.id==="star"?-.16*c:0,"YXZ"),o>=1&&i.st==="fly"&&(i.st="set",this.fx.sparkle(r.position.toArray(),14,.3),this.sound.sfx("bell",.8,n))}})}casterSync(){for(let e of this.pipe.opaque.children){let t=e.userData.sh;t&&(e.updateMatrixWorld(),t.matrix.copy(e.matrixWorld),t.matrixWorldNeedsUpdate=!0,t.visible=e.visible)}}save(){if(!this.q.has("manual"))try{localStorage.setItem("ocean-temple-1",JSON.stringify({g:this.S.gate,sp:this.S.sp,c:this.S.c,d:this.S.d,a:this.S.altar,e:this.S.end,p:[...this.S.pearls],t:[...this.S.tr],at:this.on.raft?null:[this.hero.x,this.hero.z]}))}catch{}}static saved(){try{return JSON.parse(localStorage.getItem("ocean-temple-1"))}catch{return null}}restore(e){let t=this.S,a=this.water,i=this.L;t.gate=e.g,t.sp=[...e.sp],t.c=e.c,t.d=e.d,t.altar=e.a,t.end=e.a;for(let c of e.p){t.pearls.add(c);let h=this.P[c];h&&(h.got=!0)}for(let c of e.t){t.tr.add(c);let h=this.T.find(l=>l.id===c);if(h.st=e.a?"set":"ui",h.k=9,e.a){let l=this.T.indexOf(h);h.from=[0,8,-80],h.to=[(l-1)*.72,7.88,-80.9],h.o.visible=!0}else h.o.visible=!1}let n=(c,h)=>{this.lampG??=[[0,0],[0,0],[0,0],[0,0]],this.lampG[c][h]=1,i.lamps.forEach((l,d)=>{l.area===c&&l.g===h&&(this.lampT[d]=1)})},r=c=>{for(let h of this.world.flowers)h.g===c&&(h.open=!0,h.t=1)};t.gate&&(a.hy.set("gate",1),n(0,0),r(1));let o=t.sp.filter(c=>c).length;a.w.spring.head=this.springHead(),t.sp.forEach((c,h)=>{c&&a.hy.set("s"+(h+1),1)}),o&&n(1,0),o===3&&(n(1,1),r(2),this.d2=!0),t.c&&(a.w.deep.head=t.d?i.pools.deep.full:i.pools.deep.mid,a.hy.set("great_a",1),n(2,0),r(3)),t.d&&(a.hy.set("great_b",1),n(2,1),r(4)),t.altar&&(a.hy.set("pearl",1),n(3,0),n(3,1),r(5),this.oyT=this.bpT=this.crownT=1);for(let c=0;c<900;c++)this.t+=.05,a.tick(.05,this.t),a.bucketFlow>.5&&(this.bfill=Math.min(1,this.bfill+.05/3));if(t.gate&&a.hy.set("gate",.55),t.sp.forEach((c,h)=>{c&&a.hy.set("s"+(h+1),.7)}),t.c&&a.hy.set("great_a",t.d?.6:.75),t.d&&a.hy.set("great_b",.6),this.doorK=ti(.3,1,this.bfill),t.d&&(this.raft.x=i.raft.dock[2][0],this.raft.z=i.raft.dock[2][1]),this.ui.sync(),this.refresh(),this.sound.stage(t.altar?5:t.d?4:o===3?3:o?2:t.gate?1:0),e.at){let c=this.nav.near(e.at[0],e.at[1]);this.hero.place(this.nav.px(c),this.nav.H(c),this.nav.pz(c),Math.PI)}this.cam.snap(this.hero)}frame(e,t){let a=performance.now();this.tick(e);let i=performance.now();this.pipe.render();let n=this.perf;n.sim=At(n.sim??0,i-a,3,.016),n.cpu=At(n.cpu??0,performance.now()-a,3,.016),n.ms=At(n.ms,t,1.5,.016),this.adapt(t)}adapt(e){if(this.q.has("fix")||this.q.has("manual")||e>200)return;let t=this.perf;if(t.n++,t.n<90)return;let a=this.pipe.opt.scale;t.ms>19.5?(t.lo++,t.hi=0):t.ms<17.2?(t.hi++,t.lo=0):(t.lo=Math.max(0,t.lo-1),t.hi=Math.max(0,t.hi-1)),t.lo>45&&a>.75?(this.pipe.setScale(Math.max(.75,+(a-.125).toFixed(3))),t.lo=0,t.n=30,t.drop=(t.drop??0)+1):t.hi>420&&a<1.5&&(t.drop??0)<3&&(this.pipe.setScale(Math.min(1.5,a+.125)),t.hi=0,t.n=30)}};var Cs=new URLSearchParams(location.search),Ga=s=>document.getElementById(s),yf=Cs.has("manual");Cs.set("play","1");var Bt=new Oo(Ga("c"),{keep:yf,msaa:+(Cs.get("msaa")??4),scale:+(Cs.get("scale")??1.25)}),Mf=()=>Bt.resize(innerWidth,innerHeight,devicePixelRatio||1);Mf();addEventListener("resize",Mf);var v0=await sf(()=>{}),$t=new rc(v0,Bt,Cs);$t.adapt=()=>{};$t.sound.sfx=()=>{};$t.save=()=>{};$t.restore({g:!0,sp:[!0,!0,!0],c:!1,d:!1,a:!1,p:[],t:["conch"],at:[9,-18.6]});Ga("ui").remove();var oc={eye:[5.4,3.9,-21],look:[0,2,-28.7],fov:48},x0=await WebAssembly.compileStreaming?.(fetch("./assets/fullsim.wasm")).catch(()=>null)??await WebAssembly.compile(await(await fetch("./assets/fullsim.wasm")).arrayBuffer()),y0=[[-5.75,2.95,3.55,.19,3.35,4.3,-2.2,0],[5.75,2.95,3.55,.19,-3.35,4.3,-2.2,0],[-5.75,2.95,-3.55,.19,3.35,4.3,2.2,0],[0,4.15,0,.15,0,3.6,0,.75],[0,2.68,0,-1.28,0,.1,0,.55]],xf=[.55,.55,.55,.22,.38],M0=[["\u7C97\u3044",.4,.2],["\u4E2D",.28,.14],["\u7D30\u304B\u3044",.2,.1]],Vh=class{constructor(){this.g=new at,this.u={uR:{value:.1},uH:{value:1},tDepth:Bt.uScene.tDepth,uNF:Bt.uScene.uNF,uRes:{value:new xe}};let e=new Ce({uniforms:this.u,depthTest:!1,depthWrite:!1,transparent:!0,blending:ba,blendEquation:jr,blendSrc:bt,blendDst:bt,blendEquationAlpha:Oa,blendSrcAlpha:bt,blendDstAlpha:bt,vertexShader:"attribute vec3 vel;attribute float rho;uniform float uR,uH;varying float vz,fo,vr;void main(){vec4 c=viewMatrix*vec4(position+vec3(0.,.6,-28.5),1.);vz=-c.z;float sp=smoothstep(.62,.16,rho);fo=smoothstep(3.2,7.,length(vel))*sp;vr=uR*mix(1.,.42,sp);/* \u6563\u3063\u305F\u7C92\u306F\u5C0F\u3055\u306A\u3057\u3076\u304D\u306B */gl_Position=projectionMatrix*c;gl_PointSize=vr*2.*projectionMatrix[1][1]*uH*.5/max(vz,.1);}",fragmentShader:"precision highp float;uniform float uR;uniform sampler2D tDepth;uniform vec2 uNF,uRes;varying float vz,fo,vr;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float h=sqrt(1.-r)*vr;float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float s=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));if(s<vz-h)discard;gl_FragColor=vec4(1./(vz-h),fo*(1.-r)*.8,0.,h*2.);}"});this.pts=new di(this.g,e),this.pts.frustumCulled=!1,this.s=new la,this.s.add(this.pts),this.bl=new ra("uniform sampler2D t;uniform vec2 d;uniform float uR;void main(){vec4 c=texture2D(t,vUv);if(c.r<=0.){gl_FragColor=vec4(0.);return;}float z=1./c.r;float a=0.,w=0.,f=0.;for(int i=-7;i<=7;i++){vec4 s=texture2D(t,vUv+d*float(i)*c.r*6.);if(s.r<=0.)continue;float e=(1./s.r-z)/(uR*2.6);float k=exp(-float(i*i)/22.)*exp(-e*e);a+=k/s.r;f+=k*s.g;w+=k;}gl_FragColor=vec4(w/a,f/w,0.,c.a);}",{t:{value:null},d:{value:new xe},uR:this.u.uR}),this.comp=new Ie(new ra("",{}).mesh.geometry,new Ce({uniforms:{...Le,...Bt.uScene,t:{value:null},uAmb:$t.water.uAmb,e:{value:new xe}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",depthTest:!1,depthWrite:!1,fragmentShader:Pe+`uniform sampler2D t,tScene,tDepth;uniform vec2 e;uniform mat4 uInvPV,projectionMatrix;uniform vec3 uAmb;varying vec2 vUv;
      vec3 P(vec2 uv,float iz){vec2 n=uv*2.-1.;return vec3(n.x/projectionMatrix[0][0],n.y/projectionMatrix[1][1],-1.)/iz;}
      void main(){vec4 c=texture2D(t,vUv);if(c.r<=0.)discard;vec3 p=P(vUv,c.r);vec4 a=texture2D(t,vUv+vec2(e.x,0.)),b=texture2D(t,vUv-vec2(e.x,0.)),u=texture2D(t,vUv+vec2(0.,e.y)),d=texture2D(t,vUv-vec2(0.,e.y)); a.r=a.r>0.?a.r:c.r;b.r=b.r>0.?b.r:c.r;u.r=u.r>0.?u.r:c.r;d.r=d.r>0.?d.r:c.r; vec3 dx=abs(1./a.r-1./c.r)<abs(1./b.r-1./c.r)?P(vUv+vec2(e.x,0.),a.r)-p:p-P(vUv-vec2(e.x,0.),b.r);vec3 dy=abs(1./u.r-1./c.r)<abs(1./d.r-1./c.r)?P(vUv+vec2(0.,e.y),u.r)-p:p-P(vUv-vec2(0.,e.y),d.r); vec3 cr=cross(dx,dy);float cl=length(cr);vec3 n=cl>1e-9?cr/cl:normalize(-p); vec3 V=normalize(-p); vec3 nw=normalize((vec4(n,0.)*viewMatrix).xyz),Vw=normalize((vec4(V,0.)*viewMatrix).xyz);
        float th=c.a; vec2 q=clamp(vUv+n.xy*vec2(1./uAspect,1.)*min(th,1.5)*.10/max(-p.z*.42,.8),.002,.998); vec3 bg=texture2D(tScene,q).rgb; float z=texture2D(tDepth,q).r; vec4 hh=uInvPV*vec4(q*2.-1.,z*2.-1.,1.); float path=min(th*.55,14.); vec3 T=exp(-path*vec3(.36,.075,.060)); vec3 sc=(vec3(.010,.115,.125)+vec3(.0,.02,.03)*uAwake)*(uAmb*1.5); vec3 body=bg*T+sc*(1.-exp(-path*.20)); vec3 R=reflect(-Vw,nw);R.y=abs(R.y); float fr=.02+.98*pow(1.-sat(dot(nw,Vw)),5.); vec3 o=mix(body,seaBase(R.y*.95+.05)*1.05,fr); o+=uSunCol*ggx(nw,Vw,uSunDir,.12)*.02; vec3 li=uAmb*(.75+.35*nw.y)+uSunCol*.16; o=mix(o,vec3(.88,.95,.95)*li,c.g*.9); gl_FragColor=vec4(o,smoothstep(.0,.05,th)); }`,transparent:!0})),this.comp.frustumCulled=!1,this.comp.renderOrder=10,this.comp.visible=!1,Bt.trans.add(this.comp),Bt.mid.push(t=>this.on&&this.draw(t)),this.t={}}async open(e){let[t,a,i]=M0[e],{exports:n}=await WebAssembly.instantiate(x0,{}).then(c=>c.exports?c:c.instance);this.E=n,this.sp=i;let r=14;this.n=n.init(a,i,5,1.45,5.2,.5,r*r/7),new Float32Array(n.memory.buffer,n.pe(),40).set(y0.flat()),this.sub=Math.ceil(1/60/(.34*a/(r+8))),this.acc=xf.map(()=>0),this.f=0,this.u.uR.value=i*.95;let o=(c,h)=>new wi(new Gi(new Float32Array(n.memory.buffer,c,this.n*4),4).setUsage(bh),h,0);this.g.dispose(),this.g=this.pts.geometry=new at,this.g.setAttribute("position",o(n.px(),3)),this.g.setAttribute("vel",o(n.pv(),3)),this.g.setAttribute("rho",new wi(this.g.attributes.position.data,1,3)),this.g.setDrawRange(0,this.n),this.on=!0,this.comp.visible=!0}close(){this.on=!1,this.comp.visible=!1}step(){let e=this.E,t=performance.now();this.f++%20===0&&e.sort(),xf.forEach((a,i)=>{this.acc[i]+=a/60/this.sp**3;let n=Math.floor(this.acc[i]);n&&(e.emit(i,n),this.acc[i]-=n)});for(let a=0;a<this.sub;a++)e.step(1/60/this.sub);this.ms=performance.now()-t,this.g.attributes.position.data.needsUpdate=!0,this.g.attributes.vel.data.needsUpdate=!0}draw(e){let t=Bt.W>>1,a=Bt.H>>1;if(!this.a||this.a.width!==t||this.a.height!==a){this.a?.dispose(),this.b?.dispose();let n={minFilter:tt,magFilter:tt};this.a=sa(t,a,n),this.b=sa(t,a,n)}this.u.uH.value=a,this.u.uRes.value.set(t,a),e.setRenderTarget(this.a),e.setClearColor(0,0),e.clear(),e.render(this.s,Bt.cam);for(let n=0;n<2;n++)this.bl.u.t.value=this.a.texture,this.bl.u.d.value.set(1/t,0),this.bl.render(e,this.b),this.bl.u.t.value=this.b.texture,this.bl.u.d.value.set(0,1/a),this.bl.render(e,this.a);let i=this.comp.material.uniforms;i.t.value=this.a.texture,i.e.value.set(1/t,1/a)}},va=new Vh,qh="h",Ni=$t.water,w0=["s1","s2","s3","fount","tier"];async function Un(s){qh=s,s==="h"||s==="n"?va.close():await va.open(+s[1]),[...Ga("b").children].forEach(e=>e.classList.toggle("on",e.dataset.m===s))}var _0=()=>{let s=qh==="h";for(let e of[$t.beasts.poco,$t.beasts.pb,$t.hero.root,$t.hero.croot])e.visible=!1;for(let e of w0)s||(Ni.falls[e].mesh.visible=!1);Ni.surf[1].visible=s,s||(Ni.mi.sp.mesh.visible=!1,Ni.waves.active[1]=!1,Ni.comp.visible=!1)},mi={};function Wh(s){let e=performance.now();$t.tick(s);let t=performance.now(),a=0;va.on&&(va.step(),a=va.ms);let i=Bt.cam;i.position.set(...oc.eye),i.lookAt(...oc.look),i.fov!==oc.fov&&(i.fov=oc.fov,i.updateProjectionMatrix()),i.updateMatrixWorld(),Ni.view(i,$t.amb),_0();let n=performance.now();Bt.render(),mi.water=a,mi.cpu=performance.now()-e,mi.submit=performance.now()-n}var Ki={n:"\u6C34\u306A\u3057\uFF08\u57FA\u6E96\uFF09",h:"\u6DF7\u6210",f0:"\u5168\u7C92\u5B50 20cm\u9593\u9694",f1:"\u5168\u7C92\u5B50 14cm\u9593\u9694",f2:"\u5168\u7C92\u5B50 10cm\u9593\u9694"};for(let s in Ki){let e=document.createElement("button");e.textContent=Ki[s],e.dataset.m=s,e.onclick=()=>Un(s),Ga("b").append(e)}var Ln=(s,e=.5)=>[...s].sort((t,a)=>t-a)[Math.min(s.length-1,Math.floor(s.length*e))];async function wf(s=6){let e=[];for(let t in Ki){await Un(t);let a=[],i=[],n=[];await new Promise(r=>{let o=null,c=null,h=l=>{o===null&&(o=c=l);let d=l-o;d>1500&&(a.push(l-c),i.push(mi.cpu),n.push(mi.water)),c=l,Ga("s").textContent=`\u8A08\u6E2C\u4E2D\uFF1A${Ki[t]}`,d<1500+s*1e3?requestAnimationFrame(h):r()};requestAnimationFrame(h)}),e.push([Ki[t],1e3/Ln(a),Ln(a,.95),Ln(i),Ln(n),va.on?va.n:0]),Ga("t").innerHTML=`<table><tr><th>\u65B9\u5F0F</th><th>fps\uFF08\u4E2D\u592E\uFF09</th><th>1\u679Ams\uFF0895%\uFF09</th><th>CPU ms</th><th>\u3046\u3061\u6C34 ms</th><th>\u7C92\u306E\u6570</th></tr>${e.map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map((o,c)=>`<td>${c===4?o:o.toFixed(1)}</td>`).join("")}</tr>`).join("")}</table>`}return Ga("s").textContent=`\u8A08\u6E2C\u304A\u308F\u308A\uFF08${innerWidth}\xD7${innerHeight}\u3001\u63CF\u753B\u500D\u7387 ${Bt.opt.scale}\uFF09`,await Un("h"),e}var Xh=document.createElement("button");Xh.textContent="\u81EA\u52D5\u3067\u8A08\u6E2C\uFF08\u7D0440\u79D2\uFF09";Xh.onclick=()=>wf();Ga("b").append(Xh);for(let s=0;s<90;s++)$t.tick(1/30),Ni.gpu(Bt.r);await Un("h");window.__lab={set:Un,frame:Wh,T:mi,full:va,pipe:Bt,g:$t,bench:wf,names:Ki,hybrid(s=2e3){let e=performance.now();for(let t=0;t<s;t++)Ni.tick(1e-5,$t.t);return(performance.now()-e)/s},sim(s){for(let e=0;e<s;e++)va.step()},async run(s,e=40,t=10){await Un(s);let a=Bt.r.getContext(),i=new Uint8Array(4),n=[],r=[];if(va.on)for(let o=0;o<90;o++)va.step();for(let o=0;o<e;o++){let c=performance.now();Wh(1/60),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,i),o>=t&&(r.push(performance.now()-c),n.push(mi.water))}return{m:s,\u6C34ms:s==="h"?+this.hybrid().toFixed(4):+Ln(n).toFixed(2),\u4E00\u679Ams:+Ln(r).toFixed(1),\u7C92:va.on?va.n:0,calls:Bt.stats.calls}}};document.documentElement.dataset.ready="1";if(!yf){let s=performance.now(),e=0,t=a=>{requestAnimationFrame(t);let i=Math.min(.05,Math.max(.001,(a-s)/1e3));++e%20===0&&!Ga("s").textContent.startsWith("\u8A08\u6E2C")&&(Ga("s").textContent=`${Ki[qh]}\u3000${(1e3/(a-s)).toFixed(0)} fps\u3000CPU ${mi.cpu?.toFixed(1)} ms\uFF08\u6C34 ${mi.water?.toFixed(1)} ms\uFF09`),s=a,Wh(i)};requestAnimationFrame(t),Ga("s").textContent=" "}export{oc as CAM};
