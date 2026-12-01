import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const EC={D:'#DIV/0!',V:'#VALUE!',R:'#REF!',N:'#NAME?',A:'#N/A',M:'#NUM!',C:'#CIRC!'};
const isE=v=>typeof v?.c=='string';
const EP=Date.UTC(1899,11,30),DAY=864e5;
const RX=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function lex(src){
  const ts=[];let m;RX.lastIndex=0;
  while(RX.lastIndex<src.length&&(m=RX.exec(src)))ts.push(m);
  if(src.slice(RX.lastIndex).trim())throw 0;
  return ts;
}
function parse(src){
  const ts=lex(src);let i=0;
  const bad=()=>{throw 0;};
  const op=v=>ts[i]?.[5]==v;
  const P=o=>'=<>'.includes(o[0])?0:o=='&'?1:'+-'.includes(o)?2:'*/'.includes(o)?3:o=='^'?4:-1;
  const e=p=>{
    let a=p==6?un():e(p+1);
    if(p==5){while(op('%')){i++;a={k:'p',a};}return a;}
    let o;
    while((o=ts[i]?.[5])&&P(o)==p){i++;a={k:'b',o,a,b:e(p+1)};}
    return a;
  };
  const prim=()=>{
    const t=ts[i++];
    if(t===undefined)bad();
    if(t[1])return{k:'l',v:+t[1]};
    if(t[2])return{k:'l',v:t[2].slice(1,-1).replace(/""/g,'"')};
    if(t[3]){
      const p=t[3].replace(/\$/g,'').split(':');
      const a=rc(p[0]),b=p[1]?rc(p[1]):a;
      return p[1]?{k:'a',v:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}:{k:'r',v:a};
    }
    if(t[4]){
      const w=t[4].toUpperCase();
      if(op('(')){i++;const args=[];if(!op(')')){do{args.push(e(0));}while(op(',')&&i++);}if(!op(')'))bad();i++;return{k:'f',v:w,args};}
      if(w=='TRUE'||w=='FALSE')return{k:'l',v:w=='TRUE'};
      return{k:'w',v:w};
    }
    if(t[5]=='('){const x=e(0);if(!op(')'))bad();i++;return x;}
    bad();
  };
  const un=()=>op('-')||op('+')?{k:'u',o:ts[i++][5],a:un()}:prim();
  const tree=e(0);
  if(i<ts.length)bad();
  return tree;
}
const constVal=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+\.?\d*$/.test(s)?+s:s;
function workbook(text){
  const fs=[],at={},V={};
  for(const line of text.split('\n')){
    if(!line)continue;
    const tab=line.indexOf('\t'),ref=line.slice(0,tab);
    const content=line.slice(tab+1),f=content[0]=='=';
    const p=rc(ref),cell={ref,c:p[0],r:p[1],f};
    if(f){cell.ast=parse(content.slice(1));fs.push(cell);}else cell.val=constVal(content);
    at[cell.r*32+cell.c]=cell;
  }
  const get=(c,r)=>{
    const x=at[r*32+c];
    if(!x)return null;
    if(!x.f)return x.val;
    if(x.val!=null)return x.val==V?{c:'C'}:x.val;
    x.val=V;
    try{x.val=ev(x.ast)??0;}catch(e){x.val=e;}
    return x.val;
  };
  const th=c=>{throw{c};};
  const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
  const co=(v,k)=>{
    if(isE(v))throw v;
    const t=typeof v;
    if(t=='number')return k==0?v:k==1?''+ +v.toPrecision(15):v!==0;
    if(v===null)return k==0?0:k==1?'':false;
    if(t=='boolean')return k==0?(v?1:0):k==1?(v?'TRUE':'FALSE'):v;
    if(k==0){const m=NR.exec(v);if(!m)th('V');return+m[1]/(m[2]?100:1);}
    if(k==1)return v;
    const u=v.trim().toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:th('V');
  };
  const num=n=>Math.trunc(co(ev(n),0));
  const rank=v=>({number:0,string:1}[typeof v]??2);
  const z=t=>({number:0,string:''}[t]??false);
  const cmp=(a,b)=>{if(isE(a))throw a;if(isE(b))throw b;let x=a,y=b;if(x==null)x=z(typeof y);if(y==null)y=z(typeof x);const ra=rank(x),rb=rank(y);if(ra!==rb)return ra<rb?-1:1;if(ra==1)return(x=x.toLowerCase())<(y=y.toLowerCase())?-1:x>y?1:0;return x<y?-1:x>y?1:0;};
  const fin=x=>isFinite(x)?x:th('M');
  const rect=n=>n?.k=='a'?n.v:n?.k=='r'?[n.v[0],n.v[1],n.v[0],n.v[1]]:null;
  const ci=q=>{const out=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)out.push(get(c,r));return out;};
  const look=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||isE(x)||rank(x)!==rank(v))continue;const o=cmp(x,v);if(!t){if(o==0)return k;}else if(t==1?o<=0:o>=0)f=k;}return f;};
  function ev(n){
    if(!n)th('V');
    switch(n.k){
      case 'l':return n.v;
      case 'r':return get(n.v[0],n.v[1]);
      case 'a':th('V');
      case 'w':th('N');
      case 'u':return n.o=='+'?ev(n.a):-co(ev(n.a),0);
      case 'p':return co(ev(n.a),0)/100;
      case 'f':return call(n.v,n.args);
      default:return bin(n.o,ev(n.a),ev(n.b));
    }
  }
  function bin(op,a,b){
    if(op=='&')return co(a,1)+co(b,1);
    if(!'+-*/^'.includes(op)){const o=cmp(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
    const x=co(a,0),y=co(b,0);
    if(op=='/'){if(y==0)th('D');return fin(x/y);}
    if(op=='^'){const p=Math.pow(x,y);return !x&&!y||p!=p?th('M'):!x&&y<0?th('D'):fin(p);}
    return fin({'+':x+y,'-':x-y,'*':x*y}[op]);
  }
  function call(name,args){
    const ag=m=>{const x=[];for(const a of args){const q=rect(a);if(q!==null){for(const v of ci(q)){if(isE(v))throw v;if(typeof v=='number')x.push(v);}}else x.push(co(ev(a),0));}if(m==1&&!x.length)th('D');let s=0;for(const v of x)s+=v;return m<2?fin(s/(m?x.length:1)):x.length?Math[m==2?'min':'max'](...x):0;};
    switch(name){
      case 'SUM':return ag(0);
      case 'AVERAGE':return ag(1);
      case 'MIN':return ag(2);
      case 'MAX':return ag(3);
      case 'COUNT':{let n=0;for(const a of args){const q=rect(a);if(q!==null){for(const v of ci(q))if(typeof v=='number')n++;continue;}let v;try{v=ev(a);}catch(e){continue;}if(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&NR.test(v))n++;}return n;}
      case 'IF':{const c=co(ev(args[0]),2);return c?ev(args[1]):args.length==3?ev(args[2]):false;}
      case 'VLOOKUP':{const v=ev(args[0]);if(v==null)th('A');const q=rect(args[1]);if(q===null)th('V');const col=num(args[2]);const ap=args.length==4?co(ev(args[3]),2):true;if(col<1)th('V');if(col>q[2]-q[0]+1)th('R');const k=look(v,ci([q[0],q[1],q[0],q[3]]),ap);if(k<0)th('A');return get(q[0]+col-1,q[1]+k);}
      case 'INDEX':{const q=rect(args[0]);if(q===null)th('V');let row=num(args[1]);let col=1;if(args.length==3)col=num(args[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1||row>q[3]-q[1]+1||col>q[2]-q[0]+1)th(row<1||col<1?'V':'R');return get(q[0]+col-1,q[1]+row-1);}
      case 'MATCH':{const v=ev(args[0]);if(v==null)th('A');const q=rect(args[1]);if(q===null)th('V');let t=1;if(args.length==3)t=Math.sign(num(args[2]));if((q[3]-q[1])*(q[2]-q[0]))th('A');const k=look(v,ci(q),t);return k<0?th('A'):k+1;}
      case 'CONCAT':{let s='';for(const a of args){const q=rect(a);for(const v of q!==null?ci(q):[ev(a)])s+=co(v,1);}return s;}
      case 'LEFT':case 'RIGHT':return side(args,name=='LEFT');
      case 'LEN':{return co(ev(args[0]),1).length;}
      case 'DATE':{const p=args.map(num);if(p[0]<1900||p[0]>9999)th('M');const s=(Date.UTC(p[0],p[1]-1,p[2])-EP)/DAY;if(s<61||s>2958465)th('M');return s;}
      case 'YEAR':case 'MONTH':case 'DAY':{const n=co(ev(args[0]),0);const s=Math.floor(n);if(s<61||s>2958465)th('M');const t=new Date(EP+s*DAY);return name[0]=='Y'?t.getUTCFullYear():name[0]=='M'?t.getUTCMonth()+1:t.getUTCDate();}
      default:th('N');
    }
  }
  function side(args,left){
    const t=co(ev(args[0]),1);
    const nv=args.length==2?num(args[1]):1;
    if(nv<0)th('V');
    return left?t.slice(0,nv):t.slice(-nv||t.length);
  }
  return fs.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
const fmt=v=>isE(v)?EC[v.c]:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):v+'';
for(const id of readdirSync(I)){const text=readFileSync(I+'/'+id+'/workbook.txt','utf8');mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(text));}
