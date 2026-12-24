// 圧縮の後処理: アロー関数の先頭の let を既定引数へ移す。 e=>{let a=X;return Y} → (e,a=X)=>Y
// 有効範囲を解決して「その関数へ実際に渡される引数の最大数」を求め、余分に渡される分は穴埋めの引数で受ける。読み切れない関数は触らない
import {parse} from 'acorn';
const FN=/Function/,kids=n=>{const r=[];for(const k in n){if(k=='type'||k=='start'||k=='end')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&x.type&&r.push([x,k]));else if(v&&v.type)r.push([v,k])}return r};
export const squeeze=src=>{
  const ast=parse(src,{ecmaVersion:'latest',sourceType:'module'});
  // ---- 有効範囲の解決: 識別子 → 宣言 {refs:[識別子ノード]} ----
  const bind=new Map(),par=new Map();                                  // 識別子ノード→宣言 / ノード→[親,欄]
  (function p(n){kids(n).forEach(([c,k])=>{par.set(c,[n,k]);p(c)})})(ast);
  const pat=(q,f)=>{if(!q)return;if(q.type=='Identifier')f(q);else if(q.type=='AssignmentPattern')pat(q.left,f);else if(q.type=='ArrayPattern')q.elements.forEach(e=>pat(e,f));else if(q.type=='ObjectPattern')q.properties.forEach(e=>pat(e.value||e.argument,f));else if(q.type=='RestElement')pat(q.argument,f)};
  const isDecl=new Set();
  const visit=(n,sc)=>{
    const decl=(id,init)=>{const d={id,init,refs:[]};sc.v[id.name]=d;bind.set(id,d);isDecl.add(id)};
    if(FN.test(n.type)){sc={up:sc,v:{}};n.params.forEach(q=>pat(q,i=>decl(i,null)))}
    if(['BlockStatement','Program','ForStatement','ForInStatement','ForOfStatement'].includes(n.type)){sc={up:sc,v:{}};
      const list=n.type=='ForStatement'?[n.init]:n.type.startsWith('For')?[n.left]:n.body;
      list.forEach(s=>s?.type=='VariableDeclaration'&&s.declarations.forEach(d=>pat(d.id,i=>decl(i,d.id==i?d.init:null))))}
    if(n.type=='Identifier'&&!isDecl.has(n)){const[p,k]=par.get(n);if(!(p.type=='MemberExpression'&&k=='property'&&!p.computed)&&!(p.type=='Property'&&k=='key'&&!p.shorthand)){for(let s=sc;s;s=s.up)if(Object.hasOwn(s.v,n.name)){s.v[n.name].refs.push(n);bind.set(n,s.v[n.name]);break}}}
    kids(n).forEach(([c])=>visit(c,sc))};visit(ast,null);
  // ---- 宣言 d が呼ばれる時の引数の最大数（値として漏れていれば null） ----
  const memo=new Map();
  const calls=d=>{if(memo.has(d))return memo.get(d);memo.set(d,0);let m=0;for(const r of d.refs){const x=asValue(r);if(x==null){m=null;break}m=Math.max(m,x)}memo.set(d,m);return m};
  // 式ノード n が関数値として使われる時に渡される引数の数
  const asValue=n=>{const[p,k]=par.get(n)||[];if(!p)return null;
    if(p.type=='CallExpression'&&k=='callee')return p.arguments.some(a=>a.type=='SpreadElement')?null:p.arguments.length;
    if(p.type=='CallExpression'&&k=='arguments'){const c=p.callee,i=p.arguments.indexOf(n);
      if(p.arguments.slice(0,i).some(a=>a.type=='SpreadElement'))return null;
      if(c.type=='MemberExpression'&&!c.computed&&i==0)return{map:3,flatMap:3,some:3,filter:3,sort:2,fill:null}[c.property.name]??null;
      if(c.type!='Identifier')return null;const d=bind.get(c);if(!d||!d.init||!FN.test(d.init.type)||d.reassigned)return null;
      let q=d.init.params[i];if(q?.type=='AssignmentPattern')q=q.left;if(!q)return d.init.params.some(q=>q.type=='RestElement')?null:0;return q.type=='Identifier'?calls(bind.get(q)):null}
    if(p.type=='LogicalExpression'&&k=='left'&&p.operator=='&&')return 0;                                 // f&&f()
    if(p.type=='VariableDeclarator'&&k=='init'&&p.id.type=='Identifier')return calls(bind.get(p.id));
    if(p.type=='ConditionalExpression'&&k!='test'||p.type=='LogicalExpression')return asValue(p);
    return null};
  // ---- 変換箇所の決定 ----
  const ed=[];let made=0;
  (function w(n){if(n.type=='ArrowFunctionExpression'&&n.body.type=='BlockStatement')conv(n);kids(n).forEach(([c])=>w(c))})(ast);
  function conv(n){const b=n.body.body,v=b[0],rest=b.slice(1);if(!v||v.type!='VariableDeclaration'||v.kind!='let'||!rest.length||n.params.some(q=>q.type=='RestElement'))return;
    const a=asValue(n);if(a==null)return;
    const names=new Set();(function w(m){if(m.type=='Identifier')names.add(m.name);kids(m).forEach(([c])=>w(c))})(n);
    const need=Math.max(0,a-n.params.length),pads=[...'$_ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!names.has(c)).slice(0,need);if(pads.length<need)return;
    const P=n.params,head='('+[P.length?src.slice(P[0].start,P.at(-1).end):'',...pads].filter(Boolean).join()+(P.length||pads.length?',':''),D=v.declarations,ds=D[0].start,de=D.at(-1).end;
    const ret=rest.length==1&&rest[0].type=='ReturnStatement'&&rest[0].argument,seq=ret&&(ret.type=='SequenceExpression'||src[ret.start]=='{'),bs=ret?ret.start:rest[0].start,be=ret?ret.end:n.body.end,mid=')=>'+(ret?seq?'(':'':'{'),end=ret&&seq?')':'';
    if(head.length+mid.length+end.length>=(ds-n.start)+(bs-de)+(n.end-be))return;
    if(P.length)ed.push([n.start,P[0].start,'('],[P.at(-1).end,ds,pads.map(c=>','+c).join('')+',']);else ed.push([n.start,ds,head]);
    ed.push([de,bs,mid]);if(n.end>be||end)ed.push([be,n.end,end]);made++}
  ed.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);let out=src,last=Infinity;
  for(const[s,e,t]of ed){if(e>last)throw Error('編集の重なり '+src.slice(s,e));out=out.slice(0,s)+t+out.slice(e);last=s}
  parse(out,{ecmaVersion:'latest',sourceType:'module'});console.log('squeeze',made,'か所',src.length-out.length,'B');return out};

// 引数なしの矢印関数 ()=>X を、中で使っていない1文字の引数 $=>X へ（1か所1バイト）
export const noargs=src=>{const ed=[];
  (function w(n){if(n.type=='ArrowFunctionExpression'&&!n.params.length&&!n.async){const s=new Set();(function q(m){if(m.type=='Identifier')s.add(m.name);kids(m).forEach(([c])=>q(c))})(n);
    const c=[...'$_abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(c=>!s.has(c));c&&src.startsWith('()=>',n.start)&&ed.push([n.start,c])}kids(n).forEach(([c])=>w(c))})(parse(src,{ecmaVersion:'latest',sourceType:'module'}));
  ed.sort((a,b)=>b[0]-a[0]).forEach(([s,c])=>src=src.slice(0,s)+c+src.slice(s+2));parse(src,{ecmaVersion:'latest',sourceType:'module'});return src};
