#pragma once
struct Geo{std::vector<V3> P,N,A;std::vector<V2> U;std::vector<uint16_t> mat,pid;std::vector<uint8_t> rnd,part;std::vector<uint32_t> I;std::vector<uint8_t> grp;/*三角形ごと*/
  std::vector<float> ao,le,hw,he;std::vector<std::array<float,8>> st;size_t nv()const{return P.size();}size_t nt()const{return I.size()/3;}
  void rs(size_t n){P.resize(n);N.resize(n);A.resize(n);U.resize(n);mat.resize(n);pid.resize(n);rnd.resize(n);part.resize(n);}
  uint32_t dup(uint32_t i){P.push_back(P[i]);N.push_back(N[i]);A.push_back(A[i]);U.push_back(U[i]);mat.push_back(mat[i]);pid.push_back(pid[i]);rnd.push_back(rnd[i]);part.push_back(part[i]);return(uint32_t)P.size()-1;}
  uint32_t mid(uint32_t a,uint32_t b){P.push_back((P[a]+P[b])*.5f);N.push_back(norm(N[a]+N[b]));A.push_back((A[a]+A[b])*.5f);U.push_back((U[a]+U[b])*.5f);mat.push_back(mat[a]);pid.push_back(pid[a]);rnd.push_back(rnd[a]);part.push_back((uint8_t)((part[a]+part[b])/2));return(uint32_t)P.size()-1;}};
struct Pid{int sid,kind;V3 piv,ax;float am;};
static float jnum(const std::string&s,const char*k){size_t p=s.find(std::string("\"")+k+"\"");if(p==std::string::npos)return 0;return atof(s.c_str()+s.find(':',p)+1);}
static V3 jv3(const std::string&s,const char*k){size_t p=s.find(std::string("\"")+k+"\"");V3 r;if(p==std::string::npos)return r;sscanf(s.c_str()+s.find('[',p)+1,"%f, %f, %f",&r.x,&r.y,&r.z);return r;}
static std::string jstr(const std::string&s,const char*k){size_t p=s.find(std::string("\"")+k+"\"");if(p==std::string::npos)return"";size_t a=s.find('"',s.find(':',p))+1;return s.substr(a,s.find('"',a)-a);}
