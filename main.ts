import*as fs from'node:fs'
const K=Symbol()
let T=e=>{throw e}
let N=x=>typeof x=='number'?x:x==K?0:x===true?1:x===false?0:(s=>{let p=s.endsWith('%');if(p)s=s.slice(0,-1);return/^[+-]?\d+\.?\d*$/.test(s)?+s*(p?0.01:1):T('#VALUE!')})(x.trim())
let S=x=>typeof x=='string'?x:x==K?'':x===true?'TRUE':x===false?'FALSE':String(Number(x.toPrecision(15)))
let B=x=>typeof x=='boolean'?x:x==K?false:typeof x=='number'?x!=0:/^true$/i.test(x)?true:/^false$/i.test(x)?false:T('#VALUE!')
let C=(a,b)=>{
  let r=x=>x==K?9:typeof x=='number'?0:typeof x=='string'?1:2
  let u=r(a),v=r(b),z=[0,'',false]
  if(u==9){u=v;a=z[v]}
  if(v==9){v=u;b=z[u]}
  if(u!=v)return u<v?-1:1
  if(u==1){a=a.toLowerCase();b=b.toLowerCase()}
  return a<b?-1:a>b?1:0
}
let P=(a,b)=>(a=N(a),b=N(b),a==0&&b==0||isNaN(a**b)||!isFinite(a**b)?T('#NUM!'):a**b)
let D=(a,b)=>(a=N(a),b=N(b),b?a/b:T('#DIV/0!'))
let W={},M={},U=new Set
let Q=c=>c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c
let G=r=>{
  if(r in M)return M[r]
  if(U.has(r))T('#CIRC!')
  let c=W[r]
  if(!c)return K
  if(c[0]!='=')return M[r]=Q(c)
  U.add(r)
  try{return M[r]=Y(c.slice(1))}finally{U.delete(r)}
}
let I=Array.isArray
let A=a=>{
  let n=[]
  for(let x of a)
    if(I(x))for(let i=x.length;--i;){let v=G(x[i]);if(typeof v=='number')n.push(v)}
    else n.push(N(x))
  return n.reverse()
}
let H=a=>{
  let c=0
  for(let x of a){
    if(I(x))for(let i=x.length;--i;){try{let v=G(x[i]);if(typeof v=='number')c++}catch(e){U.has(x[i])&&T(e)}}
    else if(x!=K){try{N(x);c++}catch(e){}}
  }
  return c
}
let L=(v,c,t,s)=>{
  let i=-1
  for(let j=0;j<c.length;j+=s){
    let x
    try{x=G(c[j])}catch(e){continue}
    if(x==K||typeof x!=typeof v)continue
    let d=C(v,x)
    if(t==0){if(!d)return j}
    else{if(d<0)break;i=j}
  }
  return i
}
let EP=Date.UTC(1899,11,30)
let J=s=>new Date(EP+Math.floor(N(s))*864e5)
let F={
SUM:(...a)=>{let s=A(a).reduce((p,v)=>p+v,0);return isFinite(s)?s:T('#NUM!')},
AVERAGE:(...a)=>{let n=A(a),s=n.reduce((p,v)=>p+v,0);return n.length?s/n.length:T('#DIV/0!')},
MIN:(...a)=>{let n=A(a);return n.length?Math.min(...n):0},
MAX:(...a)=>{let n=A(a);return n.length?Math.max(...n):0},
COUNT:(...a)=>H(a),
CONCAT:(...a)=>{let s='';for(let x of a){if(I(x))for(let r of x.slice(1))s+=S(G(r));else s+=S(x)}return s},
LEFT:(t,n)=>{t=S(t);n=n==null?1:N(n);return t.slice(0,n)},
RIGHT:(t,n)=>{t=S(t);n=n==null?1:N(n);return t.slice(Math.max(0,t.length-n))},
LEN:t=>S(t).length,
DATE:(y,m,d)=>{y=N(y);m=N(m);d=N(d);if(y<1900)T('#NUM!');return Math.floor((Date.UTC(y,m-1,d)-EP)/864e5)},
YEAR:s=>J(s).getUTCFullYear(),
MONTH:s=>J(s).getUTCMonth()+1,
DAY:s=>J(s).getUTCDate(),
VLOOKUP:(v,t,c,q)=>{
  if(v==K)T('#N/A')
  if(!I(t))T('#VALUE!')
  c=N(c)
  let w=t[0]
  if(c>w)T('#REF!')
  let r=L(v,t.slice(1),q==null?1:B(q)?1:0,w)
  if(r<0)T('#N/A')
  return G(t[1+r+c-1])
},
INDEX:(r,n,c)=>{
  if(!I(r))T('#VALUE!')
  let w=r[0],h=(r.length-1)/w
  n=N(n)
  if(c==null){if(h==1&&w>1){c=n;n=1}else c=1}
  else c=N(c)
  if(n<1||c<1)T('#VALUE!')
  if(n>h||c>w)T('#REF!')
  return G(r[1+(n-1)*w+c-1])
},
MATCH:(v,r,t)=>{
  if(v==K)T('#N/A')
  if(!I(r))T('#VALUE!')
  t=t==null?1:N(t)
  let w=r[0],h=(r.length-1)/w
  if(h>1&&w>1)T('#N/A')
  let i=L(v,r.slice(1),t,1)
  if(i<0)T('#N/A')
  return i+1
}
}
let Z=s=>s.match(/"([^"]|"")*"|\$?[A-Za-z]+\$?\d+:\$?[A-Za-z]+\$?\d+|\$?[A-Za-z]+\$?\d+|[A-Za-z]+|\d*\.?\d+|<=|>=|<>|[=<>+\-*/^%(),&]|\s+/g).filter(t=>/\S/.test(t))
let O=o=>o=='^'?5:'*/'.includes(o)?4:'+-'.includes(o)?3:o=='&'?2:'=<>'.includes(o[0])?1:0
let R=t=>{
  let m=t.replace(/\$/g,'').match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/)
  let a=m[1].charCodeAt(0)-64,b=+m[2],c=m[3].charCodeAt(0)-64,d=+m[4]
  let p=Math.min(a,c),q=Math.max(a,c),r=Math.min(b,d),s=Math.max(b,d),w=q-p+1,o='['+w
  for(let y=r;y<=s;y++)for(let x=p;x<=q;x++)o+=`,'${String.fromCharCode(64+x)}${y}'`
  return o+']'
}
let TK=[],p=0
function E(m){
  let l=V()
  for(;;){
    let o=TK[p]
    if(o==null)break
    let q=O(o)
    if(!q||q<m)break
    p++
    let r=E(q+1)
    if(o=='+'||o=='-'||o=='*')l=`N(${l})${o}N(${r})`
    else if(o=='/')l=`D(${l},${r})`
    else if(o=='^')l=`P(${l},${r})`
    else if(o=='&')l=`S(${l})+S(${r})`
    else l=`C(${l},${r})${o=='='?'==':o=='<>'?'!=':o}0`
  }
  return l
}
function V(){
  let t=TK[p++]
  let v
  if(t=='('){v=E(0);p++;v='('+v+')'}
  else if(t=='-'||t=='+'){let x=V();v=t=='-'?'-'+x:x}
  else if(t[0]=='"')v=t.replace(/""/g,'\\"')
  else if(t.includes(':'))v=R(t)
  else if(/^\$?[A-Za-z]+\$?\d+$/.test(t))v=`G('${t.replace(/\$/g,'')}')`
  else if(t=='TRUE'||t=='FALSE')v=t.toLowerCase()
  else if(/^[A-Za-z]+$/.test(t)&&TK[p]=='('){
    p++
    let a=[]
    if(TK[p]!=')')for(;;){a.push(E(0));if(TK[p]==','){p++;continue}break}
    p++
    let n=t.toUpperCase()
    if(n=='IF')v=`B(${a[0]})?${a[1]}:${a[2]||'false'}`
    else if(F[n])v=`F.${n}(${a.join(',')})`
    else v=`T('#NAME?')`
  }
  else if(/^[A-Za-z]+$/.test(t))v=`T('#NAME?')`
  else v=t
  while(TK[p]=='%'){p++;v='('+v+')/100'}
  return v
}
let Y=f=>{TK=Z(f);p=0;return eval(E(0))}
let X=v=>typeof v=='number'?String(v):typeof v=='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':'0'
let a=process.env.MAKEFUN_INPUT_DIR||'/input',b=process.env.MAKEFUN_OUTPUT_DIR||'/output'
for(let d of fs.readdirSync(a)){
  W={};M={};U=new Set
  let f=[]
  for(let l of fs.readFileSync(a+'/'+d+'/workbook.txt','utf8').trim().split('\n')){
    let i=l.indexOf('\t')
    W[l.slice(0,i)]=l.slice(i+1)
    if(l[i+1]=='=')f.push(l.slice(0,i))
  }
  fs.mkdirSync(b+'/'+d,{recursive:true})
  let o=''
  for(let r of f){try{o+=r+'\t'+X(G(r))+'\n'}catch(e){o+=r+'\t'+e+'\n'}}
  fs.writeFileSync(b+'/'+d+'/values.txt',o)
}
