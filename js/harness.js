/* Turns a coding problem + the player's code into a runnable script, for JavaScript and Python. Shared by the game and the validator. */
(function (root) {
  const Q = (root.Q = root.Q || {});
  const jsPre = `
function ListNode(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; }
function TreeNode(val, left, right) { this.val = val === undefined ? 0 : val; this.left = left === undefined ? null : left; this.right = right === undefined ? null : right; }
`;
  const jsLib = `
const __now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const __mk = { json: (x) => x,
  list: (a) => { let h = null; for (let i = (a || []).length - 1; i >= 0; i--) h = new ListNode(a[i], h); return h; },
  tree: (a) => { if (!a || !a.length || a[0] === null) return null; const r = new TreeNode(a[0]); const q = [r]; let i = 1, k = 0; while (k < q.length && i < a.length) { const n = q[k++]; if (i < a.length) { const v = a[i++]; if (v !== null) { n.left = new TreeNode(v); q.push(n.left); } } if (i < a.length) { const v = a[i++]; if (v !== null) { n.right = new TreeNode(v); q.push(n.right); } } } return r; } };
const __un = { json: (x) => (x === undefined ? null : x),
  list: (h) => { const o = []; let c = 0; while (h) { o.push(h.val); h = h.next; if (++c > 200000) throw new Error('The returned list has a cycle'); } return o; },
  tree: (r) => { if (!r) return []; const o = [], q = [r]; let k = 0; while (k < q.length) { const n = q[k++]; if (n) { o.push(n.val); q.push(n.left, n.right); } else o.push(null); if (k > 500000) throw new Error('The returned tree has a cycle'); } while (o.length && o[o.length - 1] === null) o.pop(); return o; } };
`;
  /* every node is kept and unlinked by hand: freeing a chain of 50,000 nodes recursively overflows the browser's small stack */
  const pyPre = `
_kept_ = []
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
        _kept_.append(self)
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
        _kept_.append(self)
import math, collections, heapq, bisect, itertools, functools
from collections import defaultdict, deque, Counter, OrderedDict
from functools import lru_cache, cache
`;
  const pyLib = `
import json as __json, time as __time, sys as __sys, io as __io, traceback as __tb
def __mk(t, a):
    if t == 'list':
        h = None
        for v in reversed(a or []): h = ListNode(v, h)
        return h
    if t == 'tree':
        if not a or a[0] is None: return None
        r = TreeNode(a[0]); q = [r]; i = 1; k = 0
        while k < len(q) and i < len(a):
            n = q[k]; k += 1
            if i < len(a):
                if a[i] is not None: n.left = TreeNode(a[i]); q.append(n.left)
                i += 1
            if i < len(a):
                if a[i] is not None: n.right = TreeNode(a[i]); q.append(n.right)
                i += 1
        return r
    return a
def __un(t, x):
    if t == 'list':
        o = []
        while x:
            o.append(x.val); x = x.next
            if len(o) > 200000: raise Exception('The returned list has a cycle')
        return o
    if t == 'tree':
        if not x: return []
        o = []; q = [x]; k = 0
        while k < len(q):
            n = q[k]; k += 1
            if n: o.append(n.val); q.append(n.left); q.append(n.right)
            else: o.append(None)
            if k > 500000: raise Exception('The returned tree has a cycle')
        while o and o[-1] is None: o.pop()
        return o
    return x
def __js(x):
    if isinstance(x, (set, frozenset)): return sorted(x, key=str)
    if isinstance(x, (deque, tuple)) or hasattr(x, '__iter__'): return list(x)
    return str(x)
def __err(e):
    ln = None
    for fr in __tb.extract_tb(e.__traceback__):
        if fr.filename == '<your code>': ln = fr.lineno
    return type(e).__name__ + ': ' + str(e) + (' (line ' + str(ln) + ')' if ln else '')
`;
  const slim = (tests) => tests.map((t) => (t.ops ? { ops: t.ops, args: t.args } : { args: t.args }));
  const H = (Q.harness = {
    starter(c, lang) {
      const usesL = (c.types || []).includes("list") || c.ret === "list", usesT = (c.types || []).includes("tree") || c.ret === "tree";
      const note = usesL ? "ListNode has .val and .next" : usesT ? "TreeNode has .val, .left and .right" : "";
      if (c.kind === "class") {
        if (lang === "py") return `class ${c.fn}:\n    def __init__(self${(c.ctor || []).map((a) => ", " + a).join("")}):\n        pass\n` + Object.entries(c.methods).map(([m, a]) => `\n    def ${m}(self${a.map((x) => ", " + x).join("")}):\n        pass\n`).join("");
        return `class ${c.fn} {\n  constructor(${(c.ctor || []).join(", ")}) {\n  }\n` + Object.entries(c.methods).map(([m, a]) => `\n  ${m}(${a.join(", ")}) {\n  }\n`).join("") + `}\n`;
      }
      if (lang === "py") return (note ? `# ${note}\n` : "") + `def ${c.fn}(${c.args.join(", ")}):\n    # your code here\n    pass\n`;
      return (note ? `// ${note}\n` : "") + `function ${c.fn}(${c.args.join(", ")}) {\n  // your code here\n}\n`;
    },
    /* a JS expression string that evaluates to a JSON string {results:[{out,err,ms,log}],fatal} */
    js(c, user, tests) {
      return `(() => { "use strict";
let __log = []; const __p = (...a) => { if (__log.length < 60) __log.push(a.map((x) => typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch (e) { return String(x); } })()).join(' ')); };
const __ln = (e) => { const m = /:(\\d+):\\d+\\)?$/m.exec(String(e && e.stack || '')); return m ? +m[1] : 0; };
const console = { log: __p, info: __p, warn: __p, error: __p, debug: __p };
${jsPre}
const __tests = ${JSON.stringify(slim(tests))}; const __c = ${JSON.stringify({ types: c.types || [], ret: c.ret || "json", inplace: c.inplace, kind: c.kind || "fn" })};
let __f; try { __f = (() => {\n${user}\n;return typeof ${c.fn} === 'undefined' ? undefined : ${c.fn}; })(); } catch (e) { return JSON.stringify({ fatal: String(e), line: __ln(e), log: __log }); }
if (typeof __f !== 'function') return JSON.stringify({ fatal: ${JSON.stringify(`I can't find ${c.fn}. Keep the name the starter code gave you.`)}, log: __log });
${jsLib}
const __r = [];
for (const t of __tests) { __log = []; const o = {}; let t0 = __now();
  try {
    if (__c.kind === 'class') { let inst; o.out = t.ops.map((m, i) => { if (i === 0) { inst = new __f(...t.args[0]); return null; } if (typeof inst[m] !== 'function') throw new Error('Method ' + m + ' is missing'); const v = inst[m](...t.args[i]); return v === undefined ? null : v; }); }
    else { const a = t.args.map((x, i) => (__mk[__c.types[i] || 'json'])(x)); t0 = __now(); const v = __f(...a);
      o.ms = __now() - t0; o.out = __c.inplace !== undefined && __c.inplace !== null ? __un[__c.types[__c.inplace] || 'json'](a[__c.inplace]) : __un[__c.ret](v); }
  } catch (e) { o.err = String(e && e.message ? e.name + ': ' + e.message : e); o.line = __ln(e); }
  if (o.ms === undefined) o.ms = __now() - t0; o.log = __log; __r.push(o); }
return JSON.stringify({ results: __r }, (k, v) => v instanceof Set ? [...v] : v instanceof Map ? [...v] : typeof v === 'number' && !isFinite(v) ? String(v) : typeof v === 'bigint' ? Number(v) : v);
})()`;
    },
    /* python source that prints one JSON line with the same shape */
    py(c, user, tests) {
      const cfg = { types: c.types || [], ret: c.ret || "json", inplace: c.inplace === undefined ? null : c.inplace, kind: c.kind || "fn", fn: c.fn };
      return `${pyPre}${pyLib}
def __main():
    c = __json.loads(${JSON.stringify(JSON.stringify(cfg))}); tests = __json.loads(${JSON.stringify(JSON.stringify(slim(tests)))})
    real = __sys.stdout; __sys.setrecursionlimit(20000); g = dict(globals()); g['__name__'] = 'solution'; buf = __io.StringIO(); __sys.stdout = buf
    def finish(o):
        __sys.stdout = real; print(__json.dumps(o, default=__js))
    try: exec(compile(${JSON.stringify(user).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")}, '<your code>', 'exec'), g)
    except SyntaxError as e: return finish({'fatal': type(e).__name__ + ': ' + str(e.msg) + ' (line ' + str(e.lineno) + ')', 'log': buf.getvalue().split('\\n')[:60]})
    except BaseException as e: return finish({'fatal': __err(e), 'log': buf.getvalue().split('\\n')[:60]})
    f = g.get(c['fn'])
    if not callable(f): return finish({'fatal': "I can't find " + c['fn'] + ". Keep the name the starter code gave you."})
    res = []
    for t in tests:
        buf = __io.StringIO(); __sys.stdout = buf; o = {}; t0 = __time.perf_counter()
        try:
            if c['kind'] == 'class':
                inst = f(*t['args'][0]); outs = [None]
                for m, a in list(zip(t['ops'], t['args']))[1:]: outs.append(getattr(inst, m)(*a))
                o['out'] = outs
            else:
                ty = c['types']; a = [__mk(ty[i] if i < len(ty) else 'json', x) for i, x in enumerate(t['args'])]
                t0 = __time.perf_counter(); v = f(*a); o['ms'] = (__time.perf_counter() - t0) * 1000
                k = c['inplace']
                o['out'] = __un(ty[k] if k < len(ty) else 'json', a[k]) if k is not None else __un(c['ret'], v)
            __json.dumps(o['out'], default=__js)
        except BaseException as e: o['err'] = __err(e); o.pop('out', None)
        o.setdefault('ms', (__time.perf_counter() - t0) * 1000); o['log'] = [x for x in buf.getvalue().split('\\n')[:60]]; res.append(o)
        for nd in _kept_: nd.next = nd.left = nd.right = None
        _kept_.clear()
    finish({'results': res})
__main()
`;
    },
    same(a, b, cmp) {
      const norm = (x) => (x === undefined ? null : x);
      const eq = (x, y) => { x = norm(x); y = norm(y); if (typeof x === "number" && typeof y === "number") return cmp === "float" ? Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(y)) : x === y;
        if (Array.isArray(x) && Array.isArray(y)) return x.length === y.length && x.every((v, i) => eq(v, y[i]));
        if (x && y && typeof x === "object" && typeof y === "object") { const kx = Object.keys(x), ky = Object.keys(y); return kx.length === ky.length && kx.every((k) => eq(x[k], y[k])); }
        return x === y; };
      const key = (v) => JSON.stringify(v);
      if (cmp === "set" && Array.isArray(a) && Array.isArray(b)) { const s = (l) => [...l].sort((p, q) => (key(p) < key(q) ? -1 : 1)); return eq(s(a), s(b)); }
      if (cmp === "sets" && Array.isArray(a) && Array.isArray(b)) { const s = (l) => l.map((g) => (Array.isArray(g) ? [...g].sort((p, q) => (key(p) < key(q) ? -1 : 1)) : g)).sort((p, q) => (key(p) < key(q) ? -1 : 1)); return eq(s(a), s(b)); }
      return eq(a, b);
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
