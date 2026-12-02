import * as fs from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR || '/input';
const OD = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const E = Date.UTC(1899, 11, 30);
const B = Symbol('b');
const Rg = (a, b, c, d) => ({ g: 1, a, b, c, d });
const iR = (v) => v && typeof v === 'object' && v.g === 1;
const rs = (c, r) => String.fromCharCode(64 + c) + r;
const ty = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function N(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === B) return 0;
  if (iR(v)) throw '#VALUE!';
  let s = v.trim(), p = false;
  if (s.endsWith('%')) { p = true; s = s.slice(0, -1); }
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s)) throw '#VALUE!';
  const n = parseFloat(s);
  return p ? n / 100 : n;
}
function S(v) {
  if (typeof v === 'string') return v;
  if (v === B) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (iR(v)) throw '#VALUE!';
  return String(Number(v.toPrecision(15)));
}
function T(v) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (v === B) return false;
  if (iR(v)) throw '#VALUE!';
  const l = v.toLowerCase();
  if (l === 'true') return true;
  if (l === 'false') return false;
  throw '#VALUE!';
}
const bA = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? '' : false;
let C, M, Y;
function V(ref) {
  const c = C.get(ref);
  if (!c) return B;
  if (c.v !== undefined) return c.v;
  const m = M.get(ref);
  if (m) { if (m.e !== undefined) throw m.e; return m.v; }
  if (Y.has(ref)) throw '#CIRC!';
  Y.add(ref);
  try { const v = ev(c.a); M.set(ref, { v }); return v; }
  catch (e) { M.set(ref, { e }); throw e; }
  finally { Y.delete(ref); }
}
const nR = (a) => ({ a: Math.min(a.a, a.c), b: Math.min(a.b, a.d), c: Math.max(a.a, a.c), d: Math.max(a.b, a.d) });
function rR(a) {
  const n = nR(a), o = [];
  for (let r = n.b; r <= n.d; r++) for (let c = n.a; c <= n.c; c++) o.push(rs(c, r));
  return o;
}
const cR = (a) => a.t === 'r' ? [rs(a.c, a.r)] : rR(a);
function tI(t) {
  if (t.t === 'r') return { a: t.c, b: t.r, c: t.c, d: t.r };
  return nR(t);
}
function K(s) {
  const t = [];
  const re = /\s*(\d+(?:\.\d*)?|\.\d+|"(?:[^"]|"")*"|\$?[A-Za-z]\$?\d+|[A-Za-z]+|<>|<=|>=|[=<>+\-*/^%(),:&])/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const w = m[1];
    if (/^\d/.test(w) || w[0] === '.') t.push({ t: 'n', v: parseFloat(w) });
    else if (w[0] === '"') t.push({ t: 's', v: w.slice(1, -1).replace(/""/g, '"') });
    else if (/^[A-Za-z]/.test(w) || w[0] === '$') {
      const r = w.match(/^\$?([A-Za-z])\$?(\d+)$/);
      if (r) t.push({ t: 'r', c: r[1].toUpperCase().charCodeAt(0) - 64, r: parseInt(r[2], 10) });
      else {
        const up = w.toUpperCase();
        if (up === 'TRUE') t.push({ t: 'b', v: true });
        else if (up === 'FALSE') t.push({ t: 'b', v: false });
        else t.push({ t: 'w', v: up });
      }
    } else t.push({ t: 'o', v: w });
  }
  t.push({ t: 'e' });
  return t;
}
function P(t) {
  let p = 0;
  const k = () => t[p], n = () => t[p++];
  const E = () => Q();
  function Q() {
    let l = A();
    while (k().t === 'o' && ['=', '<>', '<', '>', '<=', '>='].includes(k().v)) { const o = n().v, r = A(); l = { t: 'b', o, l, r }; }
    return l;
  }
  function A() {
    let l = D();
    while (k().t === 'o' && k().v === '&') { n(); const r = D(); l = { t: 'b', o: '&', l, r }; }
    return l;
  }
  function D() {
    let l = U();
    while (k().t === 'o' && (k().v === '+' || k().v === '-')) { const o = n().v, r = U(); l = { t: 'b', o, l, r }; }
    return l;
  }
  function U() {
    let l = W();
    while (k().t === 'o' && (k().v === '*' || k().v === '/')) { const o = n().v, r = W(); l = { t: 'b', o, l, r }; }
    return l;
  }
  function W() {
    let l = G();
    while (k().t === 'o' && k().v === '^') { n(); const r = G(); l = { t: 'b', o: '^', l, r }; }
    return l;
  }
  function G() {
    if (k().t === 'o' && k().v === '-') { n(); return { t: 'u', o: '-', x: G() }; }
    if (k().t === 'o' && k().v === '+') { n(); return { t: 'u', o: '+', x: G() }; }
    return H();
  }
  function H() {
    let x = F();
    while (k().t === 'o' && k().v === '%') { n(); x = { t: 'p', x }; }
    return x;
  }
  function F() {
    const z = n();
    if (z.t === 'n') return { t: 'n', v: z.v };
    if (z.t === 's') return { t: 's', v: z.v };
    if (z.t === 'b') return { t: 'l', v: z.v };
    if (z.t === 'r') {
      if (k().t === 'o' && k().v === ':') {
        n();
        const z2 = n();
        if (z2.t !== 'r') return { t: 'w', v: '' };
        return { t: 'g', a: z.c, b: z.r, c: z2.c, d: z2.r };
      }
      return { t: 'r', c: z.c, r: z.r };
    }
    if (z.t === 'w') {
      if (k().t === 'o' && k().v === '(') {
        n();
        const a = [];
        if (!(k().t === 'o' && k().v === ')')) {
          a.push(E());
          while (k().t === 'o' && k().v === ',') { n(); a.push(E()); }
        }
        if (k().t === 'o' && k().v === ')') n();
        return { t: 'c', n: z.v, a };
      }
      return { t: 'w', v: z.v };
    }
    if (z.t === 'o' && z.v === '(') {
      const x = E();
      if (k().t === 'o' && k().v === ')') n();
      return x;
    }
    return { t: 'w', v: '' };
  }
  return E();
}
function ev(n) {
  switch (n.t) {
    case 'n': return n.v;
    case 's': return n.v;
    case 'l': return n.v;
    case 'w': throw '#NAME?';
    case 'r': return V(rs(n.c, n.r));
    case 'g': return Rg(n.a, n.b, n.c, n.d);
    case 'p': return N(ev(n.x)) / 100;
    case 'u': { const v = ev(n.x); return n.o === '-' ? -N(v) : v; }
    case 'b': {
      const l = ev(n.l);
      if (iR(l)) throw '#VALUE!';
      const r = ev(n.r);
      if (iR(r)) throw '#VALUE!';
      return O(n.o, l, r);
    }
    case 'c': return F(n);
  }
  throw '#NAME?';
}
function O(op, l, r) {
  if (op === '&') return S(l) + S(r);
  if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') return q(op, l, r);
  const a = N(l), b = N(r);
  let s;
  if (op === '+') s = a + b;
  else if (op === '-') s = a - b;
  else if (op === '*') s = a * b;
  else if (op === '/') {
    if (b === 0) throw '#DIV/0!';
    s = a / b;
  } else {
    if (a === 0 && b === 0) throw '#NUM!';
    if (a === 0 && b < 0) throw '#DIV/0!';
    if (a < 0 && !Number.isInteger(b)) throw '#NUM!';
    s = Math.pow(a, b);
  }
  if (!isFinite(s)) throw '#NUM!';
  return s;
}
function q(op, l, r) {
  if (l === B && r === B) return op === '=' || op === '<=' || op === '>=';
  if (l === B) l = bA(r);
  else if (r === B) r = bA(l);
  const a = ty(l), b = ty(r);
  const c = a !== b ? (a < b ? -1 : 1) : k(l, r);
  if (op === '=') return c === 0;
  if (op === '<>') return c !== 0;
  if (op === '<') return c < 0;
  if (op === '>') return c > 0;
  if (op === '<=') return c <= 0;
  return c >= 0;
}
function k(a, b) {
  if (typeof a === 'number') return a < b ? -1 : a > b ? 1 : 0;
  if (typeof a === 'string') { const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
  return (a ? 1 : 0) - (b ? 1 : 0);
}
function F(n) {
  const a = n.a;
  switch (n.n) {
    case 'IF': return j(a);
    case 'SUM': return g('SUM', a);
    case 'AVERAGE': return g('AVERAGE', a);
    case 'MIN': return g('MIN', a);
    case 'MAX': return g('MAX', a);
    case 'COUNT': return h(a);
    case 'VLOOKUP': return u(a);
    case 'INDEX': return x(a);
    case 'MATCH': return m(a);
    case 'CONCAT': return w(a);
    case 'LEFT': return z('LEFT', a);
    case 'RIGHT': return z('RIGHT', a);
    case 'LEN': return L(a);
    case 'DATE': return d(a);
    case 'YEAR': return Y2('YEAR', a);
    case 'MONTH': return Y2('MONTH', a);
    case 'DAY': return Y2('DAY', a);
    default: throw '#NAME?';
  }
}
function j(a) {
  if (a.length < 2 || a.length > 3) throw '#VALUE!';
  if (T(ev(a[0]))) return ev(a[1]);
  return a.length === 3 ? ev(a[2]) : false;
}
function g(name, a) {
  if (a.length < 1) throw '#VALUE!';
  const ns = A(a);
  if (name === 'SUM') { let s = 0; for (const x of ns) { s += x; if (!isFinite(s)) throw '#NUM!'; } return s; }
  if (name === 'AVERAGE') {
    if (!ns.length) throw '#DIV/0!';
    let s = 0; for (const x of ns) { s += x; if (!isFinite(s)) throw '#NUM!'; }
    return s / ns.length;
  }
  if (name === 'MIN') return ns.length ? Math.min(...ns) : 0;
  return ns.length ? Math.max(...ns) : 0;
}
function A(a) {
  const ns = [];
  for (const x of a) {
    if (x.t === 'r') {
      const v = V(rs(x.c, x.r));
      if (typeof v === 'number') ns.push(v);
    } else if (x.t === 'g') {
      const ch = [];
      for (const ref of rR(x).slice().reverse()) {
        const v = V(ref);
        if (typeof v === 'number') ch.push(v);
      }
      ch.reverse();
      ns.push(...ch);
    } else ns.push(N(ev(x)));
  }
  return ns;
}
function h(a) {
  if (a.length < 1) throw '#VALUE!';
  let c = 0;
  for (const x of a) {
    if (x.t === 'r' || x.t === 'g') {
      for (const ref of cR(x)) {
        let v;
        try { v = V(ref); } catch (e) { if (e === '#CIRC!' && Y.has(ref)) throw e; continue; }
        if (typeof v === 'number') c++;
      }
    } else {
      let v;
      try { v = ev(x); } catch (e) { continue; }
      if (iR(v)) throw '#VALUE!';
      if (typeof v === 'number' || typeof v === 'boolean') c++;
      else if (typeof v === 'string') { try { N(v); c++; } catch (e) { /* no */ } }
    }
  }
  return c;
}
function p(v, refs, type) {
  const vt = ty(v);
  let best = -1;
  for (let i = 0; i < refs.length; i++) {
    let cv;
    try { cv = V(refs[i]); } catch (e) { continue; }
    if (cv === B) continue;
    if (ty(cv) !== vt) continue;
    const c = k(v, cv);
    if (type === 0) { if (c === 0) return i; }
    else if (type === 1) { if (c < 0) break; best = i; }
    else { if (c > 0) break; best = i; }
  }
  return type === 0 ? -1 : best;
}
function u(a) {
  if (a.length < 3 || a.length > 4) throw '#VALUE!';
  const v = ev(a[0]);
  if (iR(v)) throw '#VALUE!';
  if (v === B) throw '#N/A';
  const t = a[1];
  if (t.t !== 'r' && t.t !== 'g') throw '#VALUE!';
  const col = Math.trunc(N(ev(a[2])));
  let ap = true;
  if (a.length === 4) ap = T(ev(a[3]));
  const f = tI(t);
  const w = f.c - f.a + 1;
  if (col < 1) throw '#VALUE!';
  if (col > w) throw '#REF!';
  const fc = [];
  for (let r = f.b; r <= f.d; r++) fc.push(rs(f.a, r));
  const ix = p(v, fc, ap ? 1 : 0);
  if (ix === -1) throw '#N/A';
  return V(rs(f.a + col - 1, f.b + ix));
}
function x(a) {
  if (a.length < 2 || a.length > 3) throw '#VALUE!';
  const t = a[0];
  if (t.t !== 'r' && t.t !== 'g') throw '#VALUE!';
  const f = tI(t);
  const hh = f.d - f.b + 1, w = f.c - f.a + 1;
  let row, col;
  if (a.length === 2) {
    const n = Math.trunc(N(ev(a[1])));
    if (hh === 1 && w > 1) { row = 1; col = n; } else { row = n; col = 1; }
  } else {
    row = Math.trunc(N(ev(a[1])));
    col = Math.trunc(N(ev(a[2])));
  }
  if (row < 1 || col < 1) throw '#VALUE!';
  if (row > hh || col > w) throw '#REF!';
  return V(rs(f.a + col - 1, f.b + row - 1));
}
function m(a) {
  if (a.length < 2 || a.length > 3) throw '#VALUE!';
  const v = ev(a[0]);
  if (iR(v)) throw '#VALUE!';
  if (v === B) throw '#N/A';
  const t = a[1];
  if (t.t !== 'r' && t.t !== 'g') throw '#VALUE!';
  let type = 1;
  if (a.length === 3) {
    const tv = Math.trunc(N(ev(a[2])));
    type = tv === 0 ? 0 : tv > 0 ? 1 : -1;
  }
  const f = tI(t);
  const hh = f.d - f.b + 1, w = f.c - f.a + 1;
  if (hh > 1 && w > 1) throw '#N/A';
  const ix = p(v, cR(t), type);
  if (ix === -1) throw '#N/A';
  return ix + 1;
}
function w(a) {
  if (a.length < 1) throw '#VALUE!';
  let o = '';
  for (const x of a) {
    if (x.t === 'r' || x.t === 'g') {
      for (const ref of cR(x)) o += S(V(ref));
    } else {
      const v = ev(x);
      if (iR(v)) throw '#VALUE!';
      o += S(v);
    }
  }
  return o;
}
function z(name, a) {
  if (a.length < 1 || a.length > 2) throw '#VALUE!';
  const s = S(ev(a[0]));
  let n = 1;
  if (a.length === 2) n = Math.trunc(N(ev(a[1])));
  if (n < 0) throw '#VALUE!';
  if (name === 'LEFT') return s.slice(0, n);
  if (n === 0) return '';
  return s.slice(-n);
}
function L(a) {
  if (a.length !== 1) throw '#VALUE!';
  return S(ev(a[0])).length;
}
function d(a) {
  if (a.length !== 3) throw '#VALUE!';
  const y = Math.trunc(N(ev(a[0])));
  const mo = Math.trunc(N(ev(a[1])));
  const da = Math.trunc(N(ev(a[2])));
  if (y < 1900 || y > 9999) throw '#NUM!';
  const s = Math.round((Date.UTC(y, mo - 1, da) - E) / 86400000);
  if (s < 61 || s > 2958465) throw '#NUM!';
  return s;
}
function Y2(name, a) {
  if (a.length !== 1) throw '#VALUE!';
  const s = Math.floor(N(ev(a[0])));
  if (s < 61 || s > 2958465) throw '#NUM!';
  const dt = new Date(E + s * 86400000);
  if (name === 'YEAR') return dt.getUTCFullYear();
  if (name === 'MONTH') return dt.getUTCMonth() + 1;
  return dt.getUTCDate();
}
function PC(content) {
  if (content.startsWith('=')) return { a: P(K(content.slice(1))) };
  if (content.startsWith("'")) return { v: content.slice(1) };
  if (content === 'TRUE') return { v: true };
  if (content === 'FALSE') return { v: false };
  if (/^-?\d+(\.\d+)?$/.test(content)) return { v: parseFloat(content) };
  return { v: content };
}
function RI(id) {
  const text = fs.readFileSync(I + '/' + id + '/workbook.txt', 'utf8');
  C = new Map(); M = new Map(); Y = new Set();
  const order = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    const tab = line.indexOf('\t');
    if (tab < 0) continue;
    const ref = line.slice(0, tab);
    const content = line.slice(tab + 1);
    C.set(ref, PC(content));
    if (content.startsWith('=')) order.push(ref);
  }
  const lines = [];
  for (const ref of order) {
    let out;
    try {
      const v = V(ref);
      if (v === B) out = '0';
      else if (typeof v === 'number') out = String(v);
      else if (typeof v === 'string') out = JSON.stringify(v);
      else if (typeof v === 'boolean') out = v ? 'TRUE' : 'FALSE';
      else out = '0';
    } catch (e) { out = e; }
    lines.push(ref + '\t' + out);
  }
  const od = OD + '/' + id;
  fs.mkdirSync(od, { recursive: true });
  fs.writeFileSync(od + '/values.txt', lines.length ? lines.join('\n') + '\n' : '');
}
const ids = fs.readdirSync(I).filter((d) => { try { return fs.statSync(I + '/' + d).isDirectory(); } catch { return false; } }).sort();
for (const id of ids) RI(id);
