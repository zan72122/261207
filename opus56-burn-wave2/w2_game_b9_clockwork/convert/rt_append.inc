
// ---- 変換器のための入口（光線の遮り・放射輝度）
struct RT{Renderer*r;};
RT*rtInit(Scene&S){static std::unique_ptr<Renderer> R;static RT h;if(!R){R=std::make_unique<Renderer>(S);R->clampV=8;R->maxDepth=10;R->pixAng=3e-4f;R->buildPhotons(0,.01f);h.r=R.get();}return &h;}
bool rtOcc(RT*h,vec3 o,vec3 d,float tmax,unsigned layers){RTCRay q;q.org_x=o.x;q.org_y=o.y;q.org_z=o.z;q.dir_x=d.x;q.dir_y=d.y;q.dir_z=d.z;q.tnear=0;q.tfar=tmax;q.time=0;q.mask=layers<<4;q.flags=0;rtcOccluded1(h->r->top,&q);return q.tfar<0;}
bool rtHit(RT*h,vec3 o,vec3 d,float tmax,unsigned layers,float&t,vec3&n){Hit q;q.t=INF;Ray r{o,d,0};if(!h->r->isect(r,q,tmax,layers<<4))return false;t=q.t;n=q.ns;return true;}
// 一本の光線の放射輝度（最初の一本だけ層で選ぶ）
vec3 rtRad(RT*h,vec3 o,vec3 d,int seedx,int seedy,int s,unsigned layers,vec3*alb,vec3*nrm,float*dep,float pix,int depth){Renderer&R=*h->r;R.pixAng=pix;gPrim=layers?layers<<4:~0u;R.maxDepth=depth;Sampler sm(seedx,seedy,s,1);sm.d2();sm.d2();Renderer::Aov av;vec3 c=R.trace({o,d,0},sm,av)+av.sky;if(!std::isfinite(c.x+c.y+c.z))c=vec3(0);if(alb)*alb=av.alb;if(nrm)*nrm=av.nrm;if(dep)*dep=av.depth;return c;}
void rtDenoise(int w,int h,std::vector<vec3>&c,std::vector<vec3>&a,std::vector<vec3>&n,std::vector<vec3>&out){denoiseImg(w,h,c,a,n,out,true);}
