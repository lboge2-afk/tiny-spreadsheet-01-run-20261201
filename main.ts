import fs from 'node:fs';
const { MAKEFUN_INPUT_DIR: I = '/input', MAKEFUN_OUTPUT_DIR: OD = '/output' } = process.env;
const B = {};
const A = Array.isArray;
const rs = (c, r) => '@ABCDEFGHIJKLMNOP'[c] + r;
const ty = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function N(v) {
  if (typeof v !== 'string') return v === B ? 0 : +v;
  let s = v.trim();
  const p = s.endsWith('%');
  if (p) s = s.slice(0, -1);
  const n = +s;
  if (!s || n !== n) throw '#VALUE!';
  return p ? n / 100 : n;
}
function S(v) {
  return typeof v === 'string' ? v : v === B ? '' : typeof v === 'boolean' ? ['FALSE','TRUE'][+v] : '' + +v.toPrecision(15);
}
function T(v) {
  if (typeof v !== 'string') return v === B ? false : !!v;
  const l = v.toLowerCase();
  if (l === 'true' || l === 'false') return l === 'true';
  throw '#VALUE!';
}
const bA = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? '' : false;
let C, M, Y;
function V(ref) {
  const c = C.get(ref);
  if (!c) return B;
  if (typeof c !== 'string') return c.v;
  if (M.has(ref)) return M.get(ref);
  if (Y.has(ref)) throw '#CIRC!';
  Y.add(ref);
  try { const v = eval(c); M.set(ref, v); return v; }
  finally { Y.delete(ref); }
}
function rR(a) {
  const o = [];
  for (let r = a[1]; r <= a[3]; r++) for (let c = a[0]; c <= a[2]; c++) o.push(rs(c, r));
  return o;
}
function K(s) {
  const t = [];
  const re = /\s*([\d.]+|"[^"]*"|\$?([A-Za-z])\$?(\d+)|[A-Za-z]+|[<>=]+|[+\-*/^%(),:&])/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const w = m[1];
    if (m[2]) t.push({ t: 2, c: m[2].charCodeAt(0) & 31, r: +m[3] });
    else if (/^\d/.test(w)) t.push({ t: 0, v: parseFloat(w) });
    else if (w[0] === '"') t.push({ t: 1, v: w.slice(1, -1) });
    else if (/^[A-Z]/i.test(w)) {
      const up = w.toUpperCase();
      t.push(up === 'TRUE' || up === 'FALSE' ? { t: 5, v: up === 'TRUE' } : { t: 4, v: up });
    } else t.push({ t: 3, v: w });
  }
  t.push({ t: 6 });
  return t;
}
function P(t) {
  let p = 0;
  const k = () => t[p], n = () => t[p++];
  const is = (v) => k().t === 3 && k().v === v;
  const prec = (op) => [1, 1, 1, 2, 3, 3, 4, 4, 5]['=<>&+-*/^'.indexOf(op[0])];
  const mk = (v, l, r) => {
    if (v === '&') return `S(${l})+S(${r})`;
    if (v === '^') return '(()=>{const a=N(' + l + '),b=N(' + r + ');if(a===0){if(b===0)throw "#NUM!";if(b<0)throw "#DIV/0!";}if(a<0&&b%1!==0)throw "#NUM!";return Math.pow(a,b);})()';
    if (v === '/') return '(()=>{const a=N(' + l + '),b=N(' + r + ');if(b===0)throw "#DIV/0!";return a/b;})()';
    if (v === '+' || v === '-' || v === '*') return `N(${l})${v}N(${r})`;
    return `q("${v === '=' ? '===' : v === '<>' ? '!==' : v}",${l},${r})`;
  };
  function E(m) {
    let l = U();
    for (;;) {
      const z = k();
      const pr = z.v ? prec(z.v) : 0;
      if (!pr || pr < m) break;
      n();
      const r = E(pr + 1);
      l = mk(z.v, l, r);
    }
    return l;
  }
  function U() {
    if (is('-')) { n(); return `-N(${U()})`; }
    let x = F();
    while (is('%')) { n(); x = `N(${x})/100`; }
    return x;
  }
  function F() {
    const z = n();
    if (z.t === 0 || z.t === 5) return '' + z.v;
    if (z.t === 1) return `"${z.v}"`;
    if (z.t === 2) {
      if (is(':')) {
        n();
        const z2 = n();
        return `[${z.c},${z.r},${z2.c},${z2.r}]`;
      }
      return `V("${rs(z.c, z.r)}")`;
    }
    if (z.t === 4) {
      if (is('(')) {
        n();
        const a = [];
        while (!is(')')) { a.push(E()); if (!is(',')) break; n(); }
        n();
        if (z.v === 'IF') return `(T(${a[0]})?(${a[1]}):(${a[2] || 'false'}))`;
        return `Cl("${z.v}",[${a.join(',')}])`;
      }
      return 'X()';
    }
    if (z.v === '(') {
      const x = E();
      n();
      return '(' + x + ')';
    }
    return 'X()';
  }
  return E(1);
}
const X = () => { throw '#NAME?'; };
function q(op, l, r) {
  if (l === B) l = bA(r);
  if (r === B) r = bA(l);
  const a = ty(l), b = ty(r);
  const c = a !== b ? (a < b ? -1 : 1) : k(l, r);
  return eval('c' + op + '0');
}
function k(a, b) {
  if (typeof a === 'string') a = a.toLowerCase(), b = b.toLowerCase();
  else if (typeof a === 'boolean') a = +a, b = +b;
  return (a > b) - (a < b);
}
const F = {
  SUM: g, AVERAGE: g, MIN: g, MAX: g,
  COUNT: h, VLOOKUP: u, INDEX: x, MATCH: m, CONCAT: w,
  LEFT: z, RIGHT: z, LEN: (n, a) => S(a[0]).length, DATE: d,
  YEAR: Y2, MONTH: Y2, DAY: Y2,
};
const Cl = (n, a) => (F[n] || X)(n, a);
function g(name, a) {
  let s = 0, n = 0, mn = Infinity, mx = -Infinity;
  const add = (v) => { if (typeof v !== 'number') return; s += v; n++; if (v < mn) mn = v; if (v > mx) mx = v; };
  for (const x of a) {
    if (A(x)) { for (const ref of rR(x).reverse()) add(V(ref)); }
    else add(N(x));
  }
  if (name === 'SUM') return s;
  if (name === 'AVERAGE') { if (!n) throw '#DIV/0!'; return s / n; }
  return n ? (name === 'MIN' ? mn : mx) : 0;
}
function h(n, a) {
  let c = 0;
  for (const x of a) {
    if (A(x)) {
      for (const ref of rR(x)) {
        let v;
        try { v = V(ref); } catch (e) { if (e === '#CIRC!' && Y.has(ref)) throw e; continue; }
        if (typeof v === 'number') c++;
      }
    } else if (typeof x === 'number' || typeof x === 'boolean') c++;
    else if (typeof x === 'string' && +x === +x) c++;
  }
  return c;
}
const kv = (v) => { if (v === B) throw '#N/A'; return v; };
function p(v, t, type) {
  let best = -1;
  for (let r = t[1]; r <= t[3]; r++) {
    const c = k(v, V(rs(t[0], r)));
    if (type === 0) { if (c === 0) return r - t[1]; }
    else { if (c < 0) break; best = r - t[1]; }
  }
  return best;
}
function u(n, a) {
  const t = a[1];
  if (a[2] > t[2] - t[0] + 1) throw '#REF!';
  const ix = p(kv(a[0]), t, a[3] === false ? 0 : 1);
  if (ix === -1) throw '#N/A';
  return V(rs(t[0] + a[2] - 1, t[1] + ix));
}
function x(n, a) {
  const t = a[0];
  const row = a[1], col = a[2] || 1;
  if (row < 1 || col < 1) throw '#VALUE!';
  if (row > t[3] - t[1] + 1 || col > t[2] - t[0] + 1) throw '#REF!';
  return V(rs(t[0] + col - 1, t[1] + row - 1));
}
function m(n, a) {
  const v = kv(a[0]);
  const t = a[1];
  const type = a[2] === 0 ? 0 : 1;
  const ix = p(v, t, type);
  if (ix === -1) throw '#N/A';
  return ix + 1;
}
function w(n, a) {
  let o = '';
  for (const x of a) {
    if (A(x)) {
      for (const ref of rR(x)) o += S(V(ref));
    } else o += S(x);
  }
  return o;
}
function z(name, a) {
  const s = S(a[0]);
  const n = a[1] || 1;
  return name === 'LEFT' ? s.slice(0, n) : s.slice(-n);
}
function d(n, a) {
  const s = Date.UTC(a[0], a[1] - 1, a[2]) / 864e5 + 25569;
  if (s < 61) throw '#NUM!';
  return s;
}
function Y2(name, a) {
  const dt = new Date((a[0] - 25569) * 864e5);
  return name === 'YEAR' ? dt.getUTCFullYear() : name === 'MONTH' ? dt.getUTCMonth() + 1 : dt.getUTCDate();
}
function PC(c) {
  if (c[0] === '=') return P(K(c.slice(1)));
  if (c[0] === "'") return { v: c.slice(1) };
  if (/^(TRUE|FALSE)$/.test(c)) return { v: c === 'TRUE' };
  if (c !== '' && +c === +c) return { v: +c };
  return { v: c };
}
function RI(id) {
  const text = fs.readFileSync(`${I}/${id}/workbook.txt`, 'utf8');
  C = new Map(); M = new Map(); Y = new Set();
  for (const line of text.split('\n')) {
    const [ref, content] = line.split('\t');
    if (ref) C.set(ref, PC(content));
  }
  let s = '';
  for (const [ref, c] of C) {
    if (typeof c !== 'string') continue;
    let out;
    try {
      const v = V(ref);
      out = v === B ? '0' : typeof v === 'number' ? '' + v : typeof v === 'string' ? '"' + v + '"' : v ? 'TRUE' : 'FALSE';
    } catch (e) { out = e; }
    s += ref + '\t' + out + '\n';
  }
  const od = `${OD}/${id}`;
  fs.mkdirSync(od, { recursive: true });
  fs.writeFileSync(od + '/values.txt', s);
}
for (const d of fs.readdirSync(I)) if (d[0] === 'i') RI(d);
