import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const th=c=>{throw c};
const X=v=>{if(v?.[0]=='#')throw v};
const F=x=>isFinite(x)?x:th('#NUM!');
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let at;
const V={};
const N=v=>{X(v);if(typeof v!='string')return+v;const m=NR.exec(v);if(!m)th('#VALUE!');return+m[1]/(m[2]?100:1)};
const T=v=>{X(v);if(typeof v=='number')return''+ +v.toPrecision(15);if(v==null)return'';if(typeof v=='boolean')return v?'TRUE':'FALSE';return v};
const U=v=>{X(v);if(typeof v=='boolean')return v;if(v==null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:th('#VALUE!')};
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=t=>t=='number'?0:t=='string'?'':false;
const C=(a,b)=>{X(a);X(b);if(a==null)a=z(typeof b);if(b==null)b=z(typeof a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return a<b?-1:a>b?1:0};
const EP=Date.UTC(1899,11,30),DAY=864e5;
const RX=/\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function lex(s){const t=[];let m;RX.lastIndex=0;while(RX.lastIndex<s.length&&(m=RX.exec(s)))t.push(m);if(s.slice(RX.lastIndex).trim())th('#NAME?');return t}
function parse(src){
  const ts=lex(src);let i=0;
  const P=o=>'<=>'.includes(o[0])?0:o=='&'?1:'+-'.includes(o)?2:'*/'.includes(o)?3:o=='^'?4:-1;
  const e=p=>{
    let a=p==6?un():e(p+1);
    if(p==5){if(ts[i]?.[5]=='%'){i++;a={k:'p',a}}return a}
    let o;
    while((o=ts[i]?.[5])&&P(o)==p){i++;a={k:'b',o,a,b:e(p+1)}}
    return a;
  };
  const un=()=>ts[i]?.[5]=='-'?(i++,{k:'u',a:un()}):prim();
  const prim=()=>{
    const t=ts[i++];
    if(t===undefined)th('#NAME?');
    if(t[1])return{k:'l',v:+t[1]};
    if(t[2])return{k:'l',v:t[2].slice(1,-1)};
    if(t[3]){const p=t[3].replace(/\$/g,'').split(':');const a=rc(p[0]),b=p[1]?rc(p[1]):a;return p[1]?{k:'a',v:[a[0],a[1],b[0],b[1]]}:{k:'r',v:a}}
    if(t[4]){
      const w=t[4].toUpperCase();
      if(ts[i]?.[5]=='('){i++;const args=[];if(ts[i]?.[5]!=')'){do{args.push(e(0))}while(ts[i]?.[5]==','&&i++)}if(ts[i]?.[5]!=')')th('#NAME?');i++;return{k:'f',v:w,args}}
      if(w=='TRUE')return{k:'l',v:true};
      if(w=='FALSE')return{k:'l',v:false};
      return{k:'w',v:w};
    }
    if(t[5]=='('){const x=e(0);if(ts[i]?.[5]!=')')th('#NAME?');i++;return x}
    th('#NAME?');
  };
  const s=e(0);
  if(i<ts.length)th('#NAME?');
  return s;
}
const constVal=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:isNaN(+s)?s:+s;
function workbook(text){
  const fs=[];at={};
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,content]=line.split('\t'),f=content[0]=='=',p=rc(ref),cell={ref,c:p[0],r:p[1]};
    if(f){cell.ast=parse(content.slice(1));fs.push(cell)}else cell.val=constVal(content);
    at[cell.r*32+cell.c]=cell;
  }
  const get=(c,r)=>{
    const x=at[r*32+c];
    if(!x)return null;
    if(x.val!==undefined)return x.val===V?'#CIRC!':x.val;
    x.val=V;
    try{x.val=ev(x.ast)??0}catch(e){x.val=e instanceof Error?'#NAME?':e}
    return x.val;
  };
  const num=n=>Math.trunc(N(ev(n)));
  const ci=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
  const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||x?.[0]=='#'||rk(x)!=rk(v))continue;const o=C(x,v);if(!t&&o==0)return k;if(t&&(t==1?o<=0:o>=0))f=k}return f};
  function ev(n){
    if(!n)th('#VALUE!');
    switch(n.k){
      case 'l':return n.v;
      case 'r':return get(n.v[0],n.v[1]);
      case 'a':th('#VALUE!');
      case 'w':th('#NAME?');
      case 'u':return-N(ev(n.a));
      case 'p':return N(ev(n.a))/100;
      case 'f':return call(n.v,n.args);
      default:return bin(n.o,ev(n.a),ev(n.b));
    }
  }
  function bin(o,a,b){
    if(o=='&')return T(a)+T(b);
    if(!'+-*/^'.includes(o)){const c=C(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
    const x=N(a),y=N(b);
    if(o=='/'){if(y==0)th('#DIV/0!');return F(x/y)}
    if(o=='^'){if(!x&&!y)th('#NUM!');if(!x&&y<0)th('#DIV/0!');const p=Math.pow(x,y);return p!=p?th('#NUM!'):F(p)}
    return F({'+':x+y,'-':x-y,'*':x*y}[o]);
  }
  function call(name,args){
    const rect=n=>n?.k=='a'?n.v:n?.k=='r'?[n.v[0],n.v[1],n.v[0],n.v[1]]:null;
    const ag=m=>{const x=args.flatMap(a=>rect(a)?ci(rect(a)).filter(w=>(X(w),typeof w=='number')):[N(ev(a))]);if(m==1&&!x.length)th('#DIV/0!');const s=x.reduce((p,v)=>p+v,0);return m<2?F(s/(m?x.length:1)):x.length?Math[m==2?'min':'max'](...x):0};
    switch(name){
      case 'SUM':return ag(0);
      case 'AVERAGE':return ag(1);
      case 'MIN':return ag(2);
      case 'MAX':return ag(3);
      case 'COUNT':return args.flatMap(a=>rect(a)?ci(rect(a)).map(w=>typeof w=='number'?w:null):[ev(a)]).filter(v=>typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&NR.test(v)).length;
      case 'IF':return U(ev(args[0]))?ev(args[1]):ev(args[2]);
      case 'VLOOKUP':{const v=ev(args[0]);const q=rect(args[1]);const c=num(args[2]);const ap=args.length==4?U(ev(args[3])):true;if(c>q[2]-q[0]+1)th('#REF!');const k=look(v,ci([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)th('#N/A');return get(q[0]+c-1,q[1]+k)}
      case 'INDEX':{const q=rect(args[0]);let r=num(args[1]);let c=1;if(args.length==3)c=num(args[2]);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1||r>q[3]-q[1]+1||c>q[2]-q[0]+1)th(r<1||c<1?'#VALUE!':'#REF!');return get(q[0]+c-1,q[1]+r-1)}
      case 'MATCH':{const v=ev(args[0]);const q=rect(args[1]);const t=args.length==3?Math.sign(num(args[2])):1;const k=look(v,ci(q),t);return k<0?th('#N/A'):k+1}
      case 'CONCAT':return args.map(a=>rect(a)?ci(rect(a)).map(T).join(''):T(ev(a))).join('');
      case 'LEFT':case 'RIGHT':{const t=T(ev(args[0]));const n=args.length==2?num(args[1]):1;return name=='LEFT'?t.slice(0,n):n?t.slice(-n):''}
      case 'LEN':return T(ev(args[0])).length;
      case 'DATE':{const y=num(args[0]),m=num(args[1]),d=num(args[2]);if(y<1900||y>9999)th('#NUM!');return(Date.UTC(y,m-1,d)-EP)/DAY}
      case 'YEAR':case 'MONTH':case 'DAY':{const t=new Date(EP+Math.floor(N(ev(args[0])))*DAY);return name=='YEAR'?t.getUTCFullYear():name=='MONTH'?t.getUTCMonth()+1:t.getUTCDate()}
      default:th('#NAME?');
    }
  }
  return fs.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
const fmt=v=>v?.[0]=='#'?v:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):v+'';
for(const id of readdirSync(I)){const text=readFileSync(I+'/'+id+'/workbook.txt','utf8');mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(text));}
