// sg_parse.cpp — lexer + recursive-descent parser of the SG language
#include "sg.h"
#include <fstream>
#include <sstream>
namespace sg {
static std::unordered_map<std::string,int>&imap(){static std::unordered_map<std::string,int> m;return m;} static std::vector<std::string>&ivec(){static std::vector<std::string> v;return v;}
int intern(const std::string&s){auto it=imap().find(s);if(it!=imap().end())return it->second;int id=ivec().size();ivec().push_back(s);imap()[s]=id;return id;} const std::string& str(int id){return ivec()[id];}
struct Tok{enum T{END,ID,NUM,STR,OP}t=END;std::string s;double n=0;int line=0;};
struct Lexer{std::vector<Tok> v;std::string err;Lexer(const std::string&src){size_t i=0;int line=1;auto pk=[&](size_t k){return i+k<src.size()?src[i+k]:'\0';};while(i<src.size()){char c=src[i];if(c=='\n'){line++;i++;continue;}if(isspace((unsigned char)c)||c==';'){i++;continue;}if(c=='#'||(c=='/'&&pk(1)=='/')){while(i<src.size()&&src[i]!='\n')i++;continue;}
      Tok t;t.line=line;if(isalpha((unsigned char)c)||c=='_'){t.t=Tok::ID;while(i<src.size()&&(isalnum((unsigned char)src[i])||src[i]=='_'))t.s+=src[i++];}
      else if(isdigit((unsigned char)c)||(c=='.'&&isdigit((unsigned char)pk(1)))){t.t=Tok::NUM;size_t j=i;while(j<src.size()&&(isdigit((unsigned char)src[j])||(src[j]=='.'&&!(j+1<src.size()&&src[j+1]=='.'))||((src[j]=='e'||src[j]=='E')&&j+1<src.size()&&(isdigit((unsigned char)src[j+1])||src[j+1]=='-'))||(src[j]=='-'&&j>i&&(src[j-1]=='e'||src[j-1]=='E'))))j++;t.s=src.substr(i,j-i);t.n=atof(t.s.c_str());i=j;}
      else if(c=='"'){t.t=Tok::STR;i++;while(i<src.size()&&src[i]!='"'){if(src[i]=='\n')line++;t.s+=src[i++];}i++;}
      else{t.t=Tok::OP;std::string two=src.substr(i,2);if(two=="=="||two=="!="||two=="<="||two==">="||two=="&&"||two=="||"||two==".."){t.s=two;i+=2;}else{t.s=std::string(1,c);i++;}}
      v.push_back(t);}Tok e;e.line=line;v.push_back(e);}};
struct Parser{std::vector<Tok>&v;size_t p=0;Module&m;std::string file;Parser(std::vector<Tok>&V,Module&M,std::string f):v(V),m(M),file(f){}
  struct Err{std::string s;};[[noreturn]] void fail(const std::string&s){throw Err{file+":"+std::to_string(v[p].line)+": "+s+" (near '"+v[p].s+"')"};}
  bool is(const char*s,size_t k=0){return p+k<v.size()&&(v[p+k].t==Tok::OP||v[p+k].t==Tok::ID)&&v[p+k].s==s;} bool acc(const char*s){if(is(s)){p++;return true;}return false;} void exp(const char*s){if(!acc(s))fail(std::string("expected '")+s+"'");}
  std::string id(){if(v[p].t!=Tok::ID)fail("expected a name");return v[p++].s;}
  E mk(Expr::K k){auto e=std::make_shared<Expr>();e->k=k;e->line=v[p].line;return e;}
  E bin(char op,E a,E b){auto e=mk(Expr::BIN);e->op=op;e->a=a;e->b=b;return e;}
  E expr(){E c=orE();if(acc("?")){auto e=mk(Expr::TERN);e->a=c;e->b=expr();exp(":");e->c=expr();return e;}return c;}
  E orE(){E a=andE();while(acc("||"))a=bin('|',a,andE());return a;} E andE(){E a=cmp();while(acc("&&"))a=bin('&',a,cmp());return a;}
  E cmp(){E a=add();for(;;){if(acc("<"))a=bin('<',a,add());else if(acc(">"))a=bin('>',a,add());else if(acc("<="))a=bin('l',a,add());else if(acc(">="))a=bin('g',a,add());else if(acc("=="))a=bin('=',a,add());else if(acc("!="))a=bin('!',a,add());else return a;}}
  E add(){E a=mul();for(;;){if(acc("+"))a=bin('+',a,mul());else if(is("-")){p++;a=bin('-',a,mul());}else return a;}} E mul(){E a=un();for(;;){if(acc("*"))a=bin('*',a,un());else if(acc("/"))a=bin('/',a,un());else if(acc("%"))a=bin('%',a,un());else return a;}}
  E un(){if(acc("-")){auto e=mk(Expr::UN);e->op='-';e->a=un();return e;}if(acc("!")){auto e=mk(Expr::UN);e->op='!';e->a=un();return e;}return prim();}
  std::vector<Arg> args(){std::vector<Arg> r;exp("(");while(!is(")")){Arg a;if(v[p].t==Tok::ID&&p+1<v.size()&&v[p+1].t==Tok::OP&&v[p+1].s=="="){a.key=intern(v[p].s);p+=2;}a.e=expr();r.push_back(a);if(!acc(","))break;}exp(")");return r;}
  E prim(){Tok&t=v[p];if(t.t==Tok::NUM){auto e=mk(Expr::NUM);e->n=t.n;p++;return e;}if(t.t==Tok::STR){auto e=mk(Expr::STR);e->s=intern(t.s);p++;return e;}if(acc("(")){E e=expr();exp(")");return e;}
    if(t.t==Tok::ID){std::string n=id();if(is("(")){auto e=mk(Expr::CALL);e->s=intern(n);e->fn=fnIndex(n);if(e->fn<0)fail("unknown function "+n);e->args=args();return e;}auto e=mk(Expr::VAR);e->s=intern(n);return e;}fail("expression expected");}
  Block block(){exp("{");Block b;while(!is("}")){if(v[p].t==Tok::END)fail("missing '}'");b.push_back(stmt());}p++;return b;}
  std::shared_ptr<Stmt> stmt(){auto s=std::make_shared<Stmt>();s->line=v[p].line;
    if(acc("[")){s->k=Stmt::PUSH;while(!is("]")){if(v[p].t==Tok::END)fail("missing ']'");s->body.push_back(stmt());}p++;return s;}
    if(is("{")){s->k=Stmt::PUSH;s->body=block();return s;}
    std::string n=id();
    if(n=="if"){s->k=Stmt::IF;exp("(");s->e=expr();exp(")");s->body=block();if(acc("else")){if(is("if"))s->body2.push_back(stmt());else s->body2=block();}return s;}
    if(n=="for"){s->k=Stmt::FOR;s->name=intern(id());exp("=");s->e=expr();exp("..");s->e2=expr();if(acc("step"))s->e3=expr();s->body=block();return s;}
    if(n=="choose"){s->k=Stmt::CHOOSE;exp("{");while(!is("}")){Item it;it.size=expr();exp(":");if(is("{"))it.body=block();else it.body.push_back(stmt());s->items.push_back(std::move(it));acc("|");}p++;return s;}
    if(n=="split"){s->k=Stmt::SPLIT;std::string a=id();if(a!="x"&&a!="y"&&a!="z")fail("split axis must be x, y or z");s->axis=a[0];exp("{");while(!is("}")){Item it;it.rel=acc("~");it.size=expr();exp(":");if(is("{"))it.body=block();else it.body.push_back(stmt());s->items.push_back(std::move(it));acc("|");}p++;return s;}
    if(is("=")){p++;s->k=Stmt::ASSIGN;s->name=intern(n);s->e=expr();return s;}
    s->k=Stmt::CALL;s->name=intern(n);s->op=opIndex(n);
    if(n=="repeat"){std::string a=id();if(a!="x"&&a!="y"&&a!="z")fail("repeat axis must be x, y or z");s->axis=a[0];}
    if((n=="path"||n=="along"||n=="swarm"||n=="sweep")&&v[p].t==Tok::ID){s->e=mk(Expr::STR);s->e->s=intern(id());} // path name
    if(is("("))s->args=args();else if(s->op<0&&!is("{"))fail("statement '"+n+"' needs ( ) or = ");
    if(is("{")){s->body=block();s->hasBody=true;}
    if(s->op<0&&s->hasBody)fail("'"+n+"' is not an operation that takes a { } body");
    return s;}
  static vec3 lch(const std::vector<double>&q){return {(float)q[0],(float)q[1],(float)q[2]};}
  double cnum(){bool neg=acc("-");if(v[p].t!=Tok::NUM)fail("number expected");double n=v[p++].n;return neg?-n:n;}
  void material(){MatSpec s;s.name=v[p].t==Tok::STR?v[p++].s:id();if(acc("like")){std::string b=v[p].t==Tok::STR?v[p++].s:id();if(auto*q=::findMatSpec(b)){std::string n=s.name;s=*q;s.name=n;}else fail("material 'like' unknown: "+b);}exp("{");while(!acc("}")){std::string k=id();exp("=");
      if(is("oklch")){p++;exp("(");std::vector<double> q;while(!is(")")){q.push_back(cnum());acc(",");}p++;if(q.size()!=3)fail("oklch(L,C,H)");vec3 c=lch(q);if(k=="base")s.base=c;else if(k=="base2")s.base2=c;else if(k=="base3")s.base3=c;else if(k=="trans"){s.trans=c;if(s.transAmt==0)s.transAmt=.4f;}else if(k=="sheen"){s.sheen=c;if(s.sheenAmt==0)s.sheenAmt=.3f;}else if(k=="emit")s.emit=c;else if(k=="siltcol")s.siltCol=c;else if(k=="algaecol")s.algaeCol=c;else fail("unknown colour key "+k);}
      else if(v[p].t==Tok::STR){std::string x=v[p++].s;if(k=="pattern")s.pattern=x;else if(k=="kind")s.kind=x;else if(k=="bumpkind")s.bumpKind=x;else fail("unknown text key "+k);}
      else{float x=cnum();static const std::map<std::string,float MatSpec::*> F={{"scale",&MatSpec::scale},{"contrast",&MatSpec::contrast},{"rough",&MatSpec::rough},{"rough2",&MatSpec::rough2},{"spec",&MatSpec::spec},{"ior",&MatSpec::ior},{"metal",&MatSpec::metal},{"coat",&MatSpec::coat},{"coatrough",&MatSpec::coatRough},{"transamt",&MatSpec::transAmt},{"sheenamt",&MatSpec::sheenAmt},{"film",&MatSpec::film},{"filmscale",&MatSpec::filmScale},{"bump",&MatSpec::bump},{"bumpscale",&MatSpec::bumpScale},{"glow",&MatSpec::glow},{"silt",&MatSpec::silt},{"algae",&MatSpec::algae},{"cavity",&MatSpec::cavity},{"sparkle",&MatSpec::sparkle},{"alpha",&MatSpec::alpha},{"tintvar",&MatSpec::tintVar},{"world",&MatSpec::world}};auto it=F.find(k);if(it==F.end())fail("unknown material key "+k);s.*(it->second)=x;}}
    registerMat(s);}
  void file_(){while(v[p].t!=Tok::END){std::string k=id();if(k=="rule"){auto r=std::make_unique<Rule>();r->mod=&m;std::string n=id();if(!isupper((unsigned char)n[0]))fail("rule names start with a capital letter");r->name=intern(n);if(acc("(")){while(!is(")")){int pn=intern(id());E d;if(acc("="))d=expr();r->par.push_back({pn,d});if(!acc(","))break;}exp(")");}r->body=block();if(m.rules.count(r->name))fail("rule defined twice: "+n);int nm=r->name;m.rules[nm]=std::move(r);}
      else if(k=="const"){int n=intern(id());exp("=");if(v[p].t==Tok::STR)m.consts.push_back({n,Val::S(intern(v[p++].s))});else m.consts.push_back({n,Val(cnum())});}
      else if(k=="material")material();else fail("expected rule / const / material");}}
};
bool parseFile(const std::string&file,Module&m,std::string&err){std::ifstream f(file);if(!f){err="cannot open "+file;return false;}std::stringstream ss;ss<<f.rdbuf();Lexer L(ss.str());Parser P(L.v,m,file);try{P.file_();}catch(Parser::Err&e){err=e.s;return false;}return true;}
}
