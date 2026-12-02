import*as fs from'node:fs'
const K=Symbol()
let T=e=>{throw e}
let N=x=>typeof x=='number'?x:x==K?0:x===true?1:x===false?0:(s=>{let p=s.endsWith('%');s=p?s.slice(0,-1):s;return s==''||isNaN(+s)?T('#VALUE!'):+s*(p?0.01:1)})(x.trim())
let S=x=>typeof x=='string'?x:x==K?'':x===true?'TRUE':x===false?'FALSE':''+ +x.toPrecision(15)
let B=x=>typeof x=='boolean'?x:x==K?false:typeof x=='number'?x!=0:(x=x.toLowerCase())=='true'?true:x=='false'?false:T('#VALUE!')
let C=(a,b)=>{
  let r=x=>x==K?9:'nsb'.indexOf((typeof x)[0])
  let u=r(a),v=r(b),z=[0,'',false]
  if(u==9){u=v;a=z[v]}
  if(v==9){v=u;b=z[u]}
  if(u!=v)return u<v?-1:1
  if(u==1){a=a.toLowerCase();b=b.toLowerCase()}
  return(a>b)-(a<b)
}
let P=(a,b)=>(a=N(a),b=N(b),!a&&!b||isNaN(a**b)||!isFinite(a**b)?T('#NUM!'):a**b)
let D=(a,b)=>(a=N(a),b=N(b),b?a/b:T('#DIV/0!'))
let W={},M={},U=new Set
let Q=c=>c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:isNaN(+c)?c:+c
let G=r=>{
  if(r in M)return M[r]
  if(U.has(r))T('#CIRC!')
  let c=W[r]
  if(!c||c[0]!='=')return c?M[r]=Q(c):K
  U.add(r)
  try{return M[r]=Y(c.slice(1))}finally{U.delete(r)}
}
let I=Array.isArray
let rs=(c,r)=>'@ABCDEFGHIJKLMNOP'[c]+r
let A=(a,m)=>{
  let s=0,n=0,i=1/0,x=-1/0
  for(let v of a){
    if(I(v))for(let y=v[3];y>=v[1];y--){let w=G(rs(v[0],y));if(typeof w=='number'){s+=w;n++;i=w<i?w:i;x=w>x?w:x}}
    else{let w=N(v);s+=w;n++;i=w<i?w:i;x=w>x?w:x}
  }
  return m==0?(isFinite(s)?s:T('#NUM!')):m==1?n?s/n:T('#DIV/0!'):m==2?n?i:0:n?x:0
}
let H=a=>{
  let c=0
  for(let x of a){
    if(I(x))for(let y=x[3];y>=x[1];y--)for(let z=x[2];z>=x[0];z--){let r=rs(z,y);try{let v=G(r);if(typeof v=='number')c++}catch(e){U.has(r)&&T(e)}}
    else if(x!=K){try{N(x);c++}catch(e){}}
  }
  return c
}
let L=(v,c,a,b,t)=>{
  let i=-1
  for(let y=a;y<=b;y++){
    let d=C(v,G(rs(c,y)))
    if(t==0){if(!d)return y-a}
    else{if(d<0)break;i=y-a}
  }
  return i
}
let EP=Date.UTC(1899,11,30)
let J=s=>new Date(EP+Math.floor(N(s))*864e5)
let F={
SUM:(...a)=>A(a,0),
AVERAGE:(...a)=>A(a,1),
MIN:(...a)=>A(a,2),
MAX:(...a)=>A(a,3),
COUNT:(...a)=>H(a),
CONCAT:(...a)=>{let s='';for(let x of a){if(I(x))for(let y=x[1];y<=x[3];y++)s+=S(G(rs(x[0],y)));else s+=S(x)}return s},
LEFT:(t,n)=>S(t).slice(0,n??1),
RIGHT:(t,n)=>{t=S(t);return t.slice(Math.max(0,t.length-(n??1)))},
LEN:t=>S(t).length,
DATE:(y,m,d)=>{if(y<1900)T('#NUM!');return Math.floor((Date.UTC(y,m-1,d)-EP)/864e5)},
YEAR:s=>J(s).getUTCFullYear(),
MONTH:s=>J(s).getUTCMonth()+1,
DAY:s=>J(s).getUTCDate(),
VLOOKUP:(v,t,c,q)=>{
  if(v==K)T('#N/A')
  if(c>t[2]-t[0]+1)T('#REF!')
  let r=L(v,t[0],t[1],t[3],q==null?1:q?1:0)
  if(r<0)T('#N/A')
  return G(rs(t[0]+c-1,t[1]+r))
},
INDEX:(r,n,c)=>{
  let w=r[2]-r[0]+1,h=r[3]-r[1]+1
  if(c==null){if(h==1&&w>1){c=n;n=1}else c=1}
  if(n<1||c<1)T('#VALUE!')
  if(n>h||c>w)T('#REF!')
  return G(rs(r[0]+c-1,r[1]+n-1))
},
MATCH:(v,r,t)=>{
  if(v==K)T('#N/A')
  let w=r[2]-r[0]+1,h=r[3]-r[1]+1
  if(h>1&&w>1)T('#N/A')
  let i=L(v,r[0],r[1],r[3],t??1)
  if(i<0)T('#N/A')
  return i+1
}
}
let Z=s=>s.match(/"([^"]|"")*"|[A-Za-z$]+\d+:[A-Za-z$]+\d+|[A-Za-z$]+\d+|[A-Za-z]+|[\d.]+|<=|>=|<>|[=<>+\-*/^%(),&]/g)
let O=o=>({'^':5,'*':4,'/':4,'+':3,'-':3,'&':2,'=':1,'<':1,'>':1}[o[0]]||0)
let R=t=>{
  let[a,b]=t.replace(/\$/g,'').split(':')
  let c=a.charCodeAt(0)-64,r=+a.slice(1),d=b.charCodeAt(0)-64,e=+b.slice(1)
  return'['+Math.min(c,d)+','+Math.min(r,e)+','+Math.max(c,d)+','+Math.max(r,e)+']'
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
    l=o=='/'?`D(${l},${r})`:o=='^'?`P(${l},${r})`:o=='&'?`S(${l})+S(${r})`:o=='+'||o=='-'||o=='*'?`N(${l})${o}N(${r})`:`C(${l},${r})${o=='='?'==':o=='<>'?'!=':o}0`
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
  else if(/^[A-Za-z]+$/.test(t)){
    if(TK[p]=='('){
      p++
      let a=[]
      for(;TK[p]!=')';){a.push(E(0));if(TK[p]==',')p++}
      p++
      let n=t.toUpperCase()
      v=n=='IF'?`B(${a[0]})?${a[1]}:${a[2]||'false'}`:F[n]?`F.${n}(${a.join(',')})`:`T('#NAME?')`
    }
    else v=`T('#NAME?')`
  }
  else v=t
  while(TK[p]=='%'){p++;v='('+v+')/100'}
  return v
}
let Y=f=>{TK=Z(f);p=0;return eval(E(0))}
let X=v=>v==K?'0':typeof v=='number'?''+v:typeof v=='string'?'"'+v+'"':v?'TRUE':'FALSE'
let a=process.env.MAKEFUN_INPUT_DIR||'/input',b=process.env.MAKEFUN_OUTPUT_DIR||'/output'
for(let d of fs.readdirSync(a)){
  W={};M={};U=new Set
  let f=[]
  for(let l of fs.readFileSync(a+'/'+d+'/workbook.txt','utf8').trim().split('\n')){
    let[k,v]=l.split('\t')
    W[k]=v
    if(v[0]=='=')f.push(k)
  }
  fs.mkdirSync(b+'/'+d,{recursive:true})
  let o='',v
  for(let r of f){try{v=X(G(r))}catch(e){v=e}o+=r+'\t'+v+'\n'}
  fs.writeFileSync(b+'/'+d+'/values.txt',o)
}
