/* Quack the Code: turns a level's code problem and the player's C++ into one program, and compares results.
   Shared by the game and by tools/validate.mjs. The C++ side is cpp/quack.hpp. */
(function (root) {
  const Q = (root.Q = root.Q || {});
  /* "vector<int> f(const string& s, int k) const" -> { ret: "vector<int>", name: "f", args: ["string", "int"] } */
  const parse = (sig) => { const m = /^([^(]*?)([A-Za-z_]\w*)\s*\((.*)\)\s*(?:const)?\s*$/.exec(sig.trim()); return m ? { ret: m[1].trim(), name: m[2], args: params(m[3]).map(valueOf) } : { ret: "", name: "", args: [] }; };
  const nameOf = (sig) => parse(sig).name;
  const params = (s) => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "<" || ch === "(") d++; if (ch === ">" || ch === ")") d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } if (cur.trim()) out.push(cur); return out.map((x) => x.trim()); };
  const valueOf = (p) => p.replace(/\s*=.*$/, "").replace(/[A-Za-z_]\w*$/, "").replace(/^\s*const\s+/, "").replace(/[\s&]+$/, "").trim(); /* "const string& s" -> "string" */
  const zero = (ret) => (/^(int|long long|double)$/.test(ret) ? "0" : ret === "bool" ? "false" : ret === "string" ? '""' : ret === "char" ? "' '" : /\*$/.test(ret) ? "nullptr" : "{}");
  const body = (sig, pad) => `${pad}${sig} {\n${pad}    // your code here\n${/^void\b/.test(sig) ? "" : `${pad}    return ${zero(parse(sig).ret)};\n`}${pad}}\n`;
  /* same length, same lines, but comments and the insides of strings are blank, so brackets can be counted */
  const bare = (s) => s.replace(/\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|(?<![0-9a-fA-F])'(?:\\.|[^'\\\n])*'/g, (m) => m.replace(/[^\n]/g, " "));
  /* is this top-level piece a definition? struct/template/using/..., or: type name(...) { with no "=" outside the brackets */
  const isDef = (p) => { p = p.trim(); if (/^(template|struct|class|enum|union|namespace|using|typedef|#)/.test(p)) return true; if (/^(if|for|while|do|else|switch|return|case|delete|new)\b/.test(p)) return false; let d = 0, head = -1; const q = p.replace(/\boperator\s*[^\w\s(]+/g, (m) => m.replace(/=/g, "_")); for (let i = 0; i < q.length; i++) { if (q[i] === "(" || q[i] === "[") d++; else if (q[i] === ")" || q[i] === "]") d--; else if (q[i] === "=" && !d) return false; else if (q[i] === "{" && !d) { head = i; break; } } return head > 0 && /^[\w:<>,*&\s~]+(\boperator\s*(\(\s*\)|[^\w\s(]+|\w+)|\w)\s*\([^]*\)\s*((const|noexcept|override)\b\s*)*(->[^=]*|:[^:][^]*)?$/.test(p.slice(0, head)); };
  /* C++ lets main() end without a return. Under the name your_main it would get a warning for that, so it gets its return here, on the same line */
  const endMain = (src) => { const b = bare(src), m = /\bint\s+main\s*\([^)]*\)\s*\{/.exec(b); if (!m) return src; let i = m.index + m[0].length, d = 1; for (; i < b.length && d; i++) d += (b[i] === "{") - (b[i] === "}"); return d ? src : `${src.slice(0, i - 1)}return 0; ${src.slice(i - 1)}`; };
  const H = (Q.harness = {
    fn: (c) => (c.kind === "class" ? c.fn : nameOf(c.sig)),
    starter(c) {
      const list = JSON.stringify(c.sig || "") + JSON.stringify(c.methods || ""); let s = /ListNode/.test(list) ? "// ListNode has val and next\n" : /TreeNode/.test(list) ? "// TreeNode has val, left and right\n" : "";
      if (c.kind !== "class") return s + body(c.sig, "");
      return s + `class ${c.fn} {\npublic:\n    ${c.fn}(${(c.ctor || []).join(", ")}) {\n    }\n` + c.methods.map((m) => "\n" + body(m, "    ")).join("") + `};\n`;
    },
    /* the main() that goes after the player's code */
    main(c, src = "") {
      const run = (sig, at, inplace, to) => { const p = parse(sig); return `quack::call<${[p.ret, ...p.args].join(", ")}>(${at}, ${inplace}, [&](auto&... x) -> decltype(auto) { return ${to}${p.name}(x...); })`; };
      if (c.kind !== "class") return `int main() { return quack::serve([](const quack::J& t) { return ${run(c.sig, "t.a[0]", c.inplace ?? -1, /\b(class|struct)\s+Solution\b/.test(bare(src)) ? "Solution()." : "::")}; }); }\n`;
      const mk = [c.fn, ...(c.ctor || []).map(valueOf)].join(", ");
      return `int main() { return quack::serve([](const quack::J& t) { auto& ops = t.a[0].a; auto& as = t.a[1].a; auto o = quack::make<${mk}>(as.at(0)); std::string r = "[null"; for (size_t i = 1; i < ops.size(); i++) { const std::string& m = ops[i].s; r += ','; ${c.methods.map((m) => `if (m == "${nameOf(m)}") r += ${run(m, "as[i]", -1, "o->")};`).join(" else ")} } return r + "]"; }); }\n`;
    },
    /* the whole program, without the #include of quack.hpp: whoever compiles adds that. #line makes errors point at the player's own lines */
    program: (c, src) => `#define main your_main\n#line 1 "your code"\n${endMain(src)}\n\n#undef main\n#line 1 "game"\n${H.main(c, src)}`, /* a main() of the player's own is allowed and ignored */
    /* what the program reads on stdin; it emits one line {"out":...,"ms":...} per test */
    input: (tests) => JSON.stringify(tests.map((t) => (t.ops ? [t.ops, t.args] : [t.args]))),
    /* a short snippet, as printed in lessons and questions: definitions first, then statements. The statements go into main. */
    split(code) {
      const b = bare(code); if (/\bint\s+main\s*\(/.test(b)) return { whole: true, defs: code, body: "", at: 0 };
      let d = 0, from = 0, end = 0; const cut = (i) => { if (isDef(b.slice(from, i))) end = i; from = i; };
      for (let i = 0; i < b.length; i++) { const ch = b[i]; if (ch === "#" && !d && !b.slice(from, i).trim()) { while (i < b.length && b[i] !== "\n") i++; cut(i); continue; }
        if ("([{".includes(ch)) d++; else if (")]}".includes(ch)) d--; if (d) continue;
        if (ch === ";") cut(i + 1); else if (ch === "}" && !/^\s*[;,{(.)]/.test(b.slice(i + 1)) && !/^\s*(struct|class|enum|union)\b/.test(b.slice(from, i))) cut(i + 1); }
      const at = end ? b.slice(0, end).split("\n").length : 0, ls = code.split("\n");
      return { whole: false, defs: ls.slice(0, at).join("\n"), body: ls.slice(at).join("\n"), at };
    },
    snippet(code, check) {
      const s = H.split(code); if (s.whole) return `#line 1 "snippet"\n${code}\n`;
      return `#line 1 "snippet"\n${s.defs}\nint main() {\n#line ${s.at + 1} "snippet"\n${s.body}\n#line 1 "check"\n${check ? check + `\nfputs("CHECKED", stderr);` : ""}\nreturn 0; }\n`;
    },
    canon(v, cmp) { const k = (x) => JSON.stringify(x), by = (l) => [...l].sort((p, q) => (k(p) < k(q) ? -1 : 1)); if (!Array.isArray(v)) return k(cmp === "float" && typeof v === "number" ? +v.toPrecision(6) : v); if (cmp === "set") return k(by(v)); if (cmp === "sets") return k(by(v.map((g) => (Array.isArray(g) ? by(g) : g)))); if (cmp === "float") return k(v.map((x) => (typeof x === "number" ? +x.toPrecision(6) : x))); return k(v); },
    /* perf answers are too long to store: the level keeps this fingerprint instead */
    hash(v, cmp) { let a = 0xdeadbeef, b = 0x41c6ce57; const s = H.canon(v, cmp); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); },
    perfOk: (p, out, cmp) => ("out" in p ? H.same(out, p.out, cmp) : H.hash(out, cmp) === p.hash),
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
