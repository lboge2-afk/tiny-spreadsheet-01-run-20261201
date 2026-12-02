import*as f from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const X=v=>{throw v},V={},J=x=>isFinite(x)?x:X('#NUM!');
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let A,m,u,z;
const N=v=>typeof v!='string'?+v:(m=NR.exec(v))?+m[1]/(m[2]?100:1):X('#VALUE!'),S=v=>v==null?'':typeof v=='number'?''+ +v.toPrecision(15):typeof v=='boolean'?v?'TRUE':'FALSE':v;
const B=v=>typeof v!='string'?!!v:(u=v.toUpperCase())=='TRUE'||u=='FALSE'?u=='TRUE':X('#VALUE!'),R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const C=(a,b)=>{a??=[0,'',false][R(b)];b??=[0,'',false][R(a)];const x=R(a),y=R(b);return x!=y?x-y:x==1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:+(a>b):a-b};
const E=Date.UTC(1899,11,30),D=864e5;
const W=x=>{if(x.v==null){x.v=V;try{x.v=x.f()??0}catch(e){x.v=e}}return x.v},Y=(c,r)=>{const x=A[r*32+c];return!x?null:x.v===V?'#CIRC!':W(x)},G=(c,r)=>{const v=Y(c,r);return v?.[0]=='#'?X(v):v};
const RA=([a,b,c,d],f)=>{const o=[];for(let r=b;r<=d;r++)for(let x=a;x<=c;x++)o.push(f(x,r));return o},L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||x[0]=='#'||R(x)!=R(v))continue;const o=C(x,v);if(!t){if(!o)return k}else if(t==1?o<=0:o>=0)f=k}return f};
const n=x=>Math.trunc(N(x())),rc=s=>[s.charCodeAt(0)-64,s.slice(1)*1],K=g=>{try{return[g()]}catch(e){return[]}};
const U=(o,a,b)=>{if(o=='&')return S(a)+S(b);if('+-*/^'.includes(o)){const x=N(a),y=N(b);if(o=='/')return y==0?X('#DIV/0!'):J(x/y);if(o=='^'){if(!x){if(!y)X('#NUM!');if(y<0)X('#DIV/0!')}return J(x**y)}return J({'+':x+y,'-':x-y,'*':x*y}[o])}const c=C(a,b);return c==0?o.includes('='):c<0?o[0]=='<':o[0]=='>'||o=='<>'};
const ag=(y,a)=>{let x=[];for(const g of a){if(g.q)x.push(...RA(g.q,G).filter(v=>typeof v=='number'));else x.push(N(g()))}if(y==1&&!x.length)X('#DIV/0!');const s=x.reduce((p,v)=>p+v,0);return y<2?J(s/(y?x.length:1)):x.length?Math[y==2?'min':'max'](...x):0};
const sd=(a,l)=>{const t=S(a[0]());const z=a[1]?n(a[1]):1;return l?t.slice(0,z):z?t.slice(-z):''};
const Dp=(a,k)=>{const d=new Date(E+n(a[0])*D);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={SUM:a=>ag(0,a),AVERAGE:a=>ag(1,a),MIN:a=>ag(2,a),MAX:a=>ag(3,a),COUNT:a=>a.flatMap(g=>g.q?RA(g.q,Y).filter(v=>typeof v=='number'):K(g)).filter(v=>typeof v=='number'||typeof v=='boolean'||NR.test(v)).length,IF:a=>B(a[0]())?a[1]():a[2]?.()??false,VLOOKUP:a=>{const v=a[0](),q=a[1].q,c=n(a[2]),p=a[3]?B(a[3]()):true;if(c>q[2]-q[0]+1)X('#REF!');const k=L(v,RA([q[0],q[1],q[0],q[3]],Y),p?1:0);if(k<0)X('#N/A');return G(q[0]+c-1,q[1]+k)},INDEX:a=>{const q=a[0].q;let r=n(a[1]),c=1;if(a[2])c=n(a[2]);else if(q[1]==q[3]&&q[2]>q[0])c=r,r=1;if(r<1||c<1)X('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)X('#REF!');return G(q[0]+c-1,q[1]+r-1)},MATCH:a=>{const v=a[0](),q=a[1].q,t=a[2]?Math.sign(n(a[2])):1;const k=L(v,RA(q,Y),t);return k<0?X('#N/A'):k+1},CONCAT:a=>a.map(g=>g.q?RA(g.q,G).map(S).join(''):S(g())).join(''),LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),LEN:a=>S(a[0]()).length,DATE:a=>{const[y,mo,d]=a.map(n);if(y<1900||y>9999)X('#NUM!');return(Date.UTC(y,mo-1,d)-E)/D},YEAR:a=>Dp(a,0),MONTH:a=>Dp(a,1),DAY:a=>Dp(a,2)};
const RE=/\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_]\w*)|(<>|<=|>=|[(),%=&^*/+<>-]))/y;
function P(s){const ts=[];let z;RE.lastIndex=0;while(z=RE.exec(s))ts.push(z);let i=0;
const e=p=>{let a=p>3?un():e(p+1);while((u=ts[i]?.[5])&&([0,0,0,1,2,2,3,3,4]['=<>&+-*/^'.indexOf(u[0])]??-1)==p){i++;const op=u,b=e(p+1),c=a;a=()=>U(op,c(),b())}return a};
const un=()=>{if(ts[i]?.[5]=='-'){i++;const a=un();return()=>-N(a())}const a=pr();if(ts[i]?.[5]=='%'){i++;return()=>N(a())/100}return a};
const pr=()=>{const t=ts[i++];if(t===undefined)X('#NAME?');if(t[1])return()=>+t[1];if(t[2])return()=>t[2].slice(1,-1);
if(t[3]){const p=t[3].replace(/\$/g,'').split(':'),a=rc(p[0]),b=rc(p[1]||p[0]),f=p[1]?()=>X('#VALUE!'):()=>G(a[0],a[1]);f.q=[...a,...b];return f}
if(t[4]){const w=t[4].toUpperCase();
if(ts[i]?.[5]=='('){i++;const a=[];if(ts[i]?.[5]!=')'){do{a.push(e(0))}while(ts[i]?.[5]==','&&i++)}if(ts[i++]?.[5]!=')')X('#NAME?');return()=>(F[w]||(()=>X('#NAME?')))(a)}
if(w=='TRUE')return()=>true;if(w=='FALSE')return()=>false;return()=>X('#NAME?');
}
if(t[5]=='('){const x=e(0);if(ts[i++]?.[5]!=')')X('#NAME?');return x}X('#NAME?');};
const r=e(0);if(i<ts.length)X('#NAME?');return r;
}
const CV=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:(z=+s)!==z?s:z;
function WB(t){A={};const fs=[];for(const line of t.split('\n')){if(!line)continue;const[ref,ct]=line.split('\t'),p=rc(ref),x={ref,c:p[0],r:p[1]};if(ct[0]=='='){x.f=P(ct.slice(1));fs.push(x)}else x.v=CV(ct);A[x.r*32+x.c]=x}
return fs.map(x=>x.ref+'\t'+FM(W(x))+'\n').join('')}
const FM=v=>typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'&&v[0]!='#'?JSON.stringify(v):v+'';
for(const d of f.readdirSync(I)){const p='/'+d+'/';f.mkdirSync(O+p,{recursive:true});f.writeFileSync(O+p+'values.txt',WB(f.readFileSync(I+p+'workbook.txt','utf8')))}
