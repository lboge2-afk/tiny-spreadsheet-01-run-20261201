import*as f from'node:fs';
const{MAKEFUN_INPUT_DIR:I,MAKEFUN_OUTPUT_DIR:O}=process.env;
const X=v=>{throw v},V={};
let A,m,u,z;
const N=v=>typeof v!='string'?+v:(m=parseFloat(v))==m?v.includes('%')?m/100:m:X('#VALUE!'),S=v=>v==null?'':typeof v=='number'?''+ +v.toPrecision(15):typeof v=='boolean'?v?'TRUE':'FALSE':v;
const B=v=>typeof v!='string'?!!v:v=='TRUE',R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const C=(a,b)=>{a??=Z[R(b)];b??=Z[R(a)];const x=R(a),y=R(b);return x-y||(x==1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:+(a>b):a-b)};
const E=Date.UTC(1899,11,30),D=864e5,Z=[0,'',false];
const W=x=>{if(x.v==null){x.v=V;try{x.v=x.f()??0}catch(e){x.v=e}}return x.v},Y=(c,r)=>{const x=A[r*32+c];return!x?null:x.v===V?'#CIRC!':W(x)},G=(c,r)=>{const v=Y(c,r);return v?.[0]=='#'?X(v):v};
const RA=([a,b,c,d],f)=>{const o=[];for(let r=b;r<=d;r++)for(let x=a;x<=c;)o.push(f(x++,r));return o},L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||x[0]=='#'||R(x)!=R(v))continue;const o=C(x,v);if(!o&&!t)return k;if(t&&o<=0)f=k}return f},RR=(a,f,g)=>a.flatMap(x=>x.q?RA(x.q,f):[g(x())]);
const n=x=>Math.trunc(N(x())),rc=s=>[s.charCodeAt()-64,+s.slice(1)];
const U=(o,a,b)=>{if(o=='&')return S(a)+S(b);if('+-*/^'.includes(o)){const x=N(a),y=N(b);if(o=='/')return y==0?X('#DIV/0!'):x/y;if(o=='^'){if(!x&&!y)X('#NUM!');const v=x**y;return v==v?v:X('#NUM!')}return o=='+'?x+y:o=='-'?x-y:x*y}const c=C(a,b);return c?c<0?o[0]=='<':o[0]=='>'||o=='<>':o.includes('=')};
const ag=(y,a)=>{const x=RR(a,G,N).filter(v=>typeof v=='number');if(y==1&&!x.length)X('#DIV/0!');const s=x.reduce((p,v)=>p+v,0);return y<2?s/(y?x.length:1):x.length?Math[y==2?'min':'max'](...x):0};
const sd=(a,l)=>{const t=S(a[0]()),z=a[1]?n(a[1]):1;return l?t.slice(0,z):t.slice(-z)};
const Dp=(a,k)=>{const d=new Date(E+a[0]()*D);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={COUNT:a=>a.flatMap(g=>g.q?RA(g.q,Y).filter(v=>typeof v=='number'):[g()]).filter(v=>typeof v=='number'||typeof v=='boolean'||parseFloat(v)==v).length,IF:a=>B(a[0]())?a[1]():a[2]?.()??false,VLOOKUP:a=>{const v=a[0](),q=a[1].q,c=n(a[2]),p=!a[3]||B(a[3]());if(c>q[2]-q[0]+1)X('#REF!');const k=L(v,RA([q[0],q[1],q[0],q[3]],Y),p?1:0);if(k<0)X('#N/A');return G(q[0]+c-1,q[1]+k)},INDEX:a=>{const q=a[0].q;let r=n(a[1]),c=a[2]?n(a[2]):1;if(r<1||c<1)X('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)X('#REF!');return G(q[0]+c-1,q[1]+r-1)},MATCH:a=>{const v=a[0](),q=a[1].q,t=a[2]?n(a[2]):1;const k=L(v,RA(q,Y),t);return k<0?X('#N/A'):k+1},CONCAT:a=>RR(a,G,S).map(S).join(''),LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),LEN:a=>S(a[0]()).length,DATE:a=>{const[y,mo,d]=a.map(n);if(y<1900||y>9999)X('#NUM!');return(Date.UTC(y,mo-1,d)-E)/D}};
['SUM','AVERAGE','MIN','MAX'].map((w,i)=>F[w]=a=>ag(i,a)),['YEAR','MONTH','DAY'].map((w,i)=>F[w]=a=>Dp(a,i));
const RE=/(?:(\d+\.?\d*)|("[^"]*")|((?:\$?[A-Z]\$?\d+:?){1,2})|([A-Za-z_]\w*)|(<>|<=|>=|[(),%=&^*/+<>-]))/y;
function P(s){RE.lastIndex=0;let k;const nx=()=>k=RE.exec(s);nx();
const e=p=>{let a;if(p>3){if(k?.[5]=='-'){nx();const b=e(5);a=()=>-b()}else{a=pr();if(k?.[5]=='%'){nx();const c=a;a=()=>c()/100}}}else a=e(p+1);while((u=k?.[5])&&'000122334'['=<>&+-*/^'.indexOf(u[0])]==p){nx();const op=u,b=e(p+1),c=a;a=()=>U(op,c(),b())}return a};
const pr=()=>{const t=k;nx();if(t[1])return()=>+t[1];if(t[2])return()=>t[2].slice(1,-1);
if(t[3]){const p=t[3].replace(/\$/g,'').split(':'),a=rc(p[0]),b=rc(p[1]||p[0]),f=()=>G(a[0],a[1]);f.q=[...a,...b];return f}
if(t[4]){const w=t[4];
if(k?.[5]=='('){nx();const a=[];if(k?.[5]!=')'){do{a.push(e(0))}while(k?.[5]==','&&nx())}nx();return()=>(F[w]||(()=>X('#NAME?')))(a)}
if(w=='TRUE')return()=>true;if(w=='FALSE')return()=>false;
}
if(t[5]=='('){const x=e(0);nx();return x}X('#NAME?');};
const r=e(0);return r;
}
const CV=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:(z=+s)!==z?s:z;
function WB(t){A={};const fs=[];for(const line of t.trim().split('\n')){const[ref,ct]=line.split('\t'),p=rc(ref),x={ref,k:p[1]*32+p[0]};if(ct[0]=='='){x.f=P(ct.slice(1));fs.push(x)}else x.v=CV(ct);A[x.k]=x}
return fs.map(x=>`${x.ref}\t${FM(W(x))}\n`).join('')}
const FM=v=>typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'&&v[0]!='#'?'"'+v+'"':v+'';
for(const d of f.readdirSync(I)){const p=`/${d}/`;f.mkdirSync(O+p,{recursive:true});f.writeFileSync(O+p+'values.txt',WB(f.readFileSync(I+p+'workbook.txt','utf8')))}
