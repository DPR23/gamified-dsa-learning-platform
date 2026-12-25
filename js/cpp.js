/* Quack the Code: C++ in the browser.
   Two workers. The compiler's worker holds Clang and the prepared header; it turns the player's text into WebAssembly.
   The runner's worker runs that. An endless loop only costs the runner, and a new one is ready at once.
   There is no linker: libc++ and libc are one ready-made module (runtime.wasm), and each program is a second module that
   borrows its memory, its table and its functions. See tools() below. The files come from cpp/dist/ (tools/get-cpp.sh). */
(function () {
  const Q = (window.Q = window.Q || {});
  const CDN = [/*web-only*/ "https://cdn.jsdelivr.net/npm/browsercc@0.1.1/dist/", "https://unpkg.com/browsercc@0.1.1/dist/" /*end-web-only*/]; /* only for someone who runs the source without tools/get-cpp.sh */
  const SIZES = { "clang.wasm": 42553880, "lld.wasm": 23202572, "sysroot.tar": 28620800 }, DISK = location.protocol === "file:";
  const HERE = new URL("../", (document.currentScript || {}).src || document.baseURI).href;

  /* ================= shared by both workers ================= */
  const tools = function () {
    const T = new TextDecoder();
    const reader = (b, at = 0) => ({
      b, at,
      u() { let r = 0, s = 0, x; do { x = this.b[this.at++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; },
      s() { let r = 0, s = 0, x; do { x = this.b[this.at++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return x & 64 ? r - 2 ** s : r; },
      u8() { return this.b[this.at++]; }, u16() { return this.u8() | (this.u8() << 8); }, u32() { return (this.u16() | (this.u16() << 16)) >>> 0; },
      bytes(n) { return this.b.subarray(this.at, (this.at += n)); }, str() { return T.decode(this.bytes(this.u())); },
      cstr() { const a = this.at; while (this.b[this.at]) this.at++; return T.decode(this.b.subarray(a, this.at++)); },
    });
    const uleb = (n) => { const o = []; do { let x = n % 128; n = Math.floor(n / 128); o.push(n ? x | 128 : x); } while (n); return o; };
    const sleb = (n) => { const o = []; for (;;) { const x = n & 127; n >>= 7; if ((n === 0 && !(x & 64)) || (n === -1 && x & 64)) { o.push(x); return o; } o.push(x | 128); } };
    const pad5 = (b, at, n) => { for (let i = 0; i < 5; i++) { b[at + i] = (n & 127) | (i < 4 ? 128 : 0); n >>= 7; } }; /* signed */
    const padU = (b, at, n) => { for (let i = 0; i < 5; i++) { b[at + i] = (n % 128) | (i < 4 ? 128 : 0); n = Math.floor(n / 128); } };
    const name = (s) => { const b = new TextEncoder().encode(s); return [...uleb(b.length), ...b]; };
    const sections = (b) => { const out = [], r = reader(b, 8); while (r.at < b.length) { const id = r.u8(), size = r.u(), at = r.at; out.push({ id, at, end: at + size, name: id ? "" : reader(b, at).str() }); r.at = at + size; } return out; };

    /* Clang's object file is already a valid module: only addresses of data and of functions in the table are missing, because
       it does not know where the runtime has room. rt = {base: first free address, table: first free slot, has: names → address or true} */
    const link = (input, rt) => {
      const obj = input.slice(), secs = sections(obj), by = (id, n = "") => secs.find((s) => s.id === id && (id || s.name === n)), missing = [];
      const funcs = [], r0 = by(2) ? reader(obj, by(2).at) : null; /* imported functions come first in the index */
      if (r0) for (let k = r0.u(); k--; ) { const mod = r0.str(), nm = r0.str(), kind = r0.u8(); if (kind === 0) { r0.u(); funcs.push({ mod, name: nm }); } else if (kind === 1) { r0.u8(); if (r0.u8()) (r0.u(), r0.u()); else r0.u(); } else if (kind === 2) { if (r0.u8() & 1) (r0.u(), r0.u()); else r0.u(); } else if (kind === 3) (r0.u8(), r0.u8()); else throw new Error("import kind " + kind); }
      const segs = [], sd = by(11), data = []; let size = 0;
      if (sd) { const r = reader(obj, sd.at); for (let k = r.u(); k--; ) { if (r.u() !== 0 || r.u8() !== 0x41) throw new Error("data segment"); const off = r.s(); r.u8(); const n = r.u(); segs.push({ off, at: r.at, n }); r.at += n; size = Math.max(size, off + n); } }
      const syms = [], inits = [], l = by(0, "linking"); let align = 16;
      { const r = reader(obj, l.at); r.str(); r.u(); while (r.at < l.end) { const type = r.u8(), len = r.u(), end = r.at + len;
          if (type === 8) for (let k = r.u(); k--; ) { const kind = r.u8(), flags = r.u(), s = { kind, flags, undef: !!(flags & 16) }; if (kind === 1) { s.name = r.str(); if (!s.undef) { s.seg = r.u(); s.off = r.u(); r.u(); } } else if (kind === 3) s.sec = r.u(); else { s.index = r.u(); if (!s.undef || flags & 64) s.name = r.str(); } syms.push(s); if (kind === 0 && !s.undef) funcs[s.index] = { name: s.name }; }
          else if (type === 6) for (let k = r.u(); k--; ) inits.push([r.u(), r.u()]);
          else if (type === 5) for (let k = r.u(); k--; ) { r.str(); align = Math.max(align, 2 ** r.u()); r.u(); }
          r.at = end; } }
      const base = Math.ceil(rt.base / align) * align;
      const address = (s, add) => { if (!s.undef) return base + segs[s.seg].off + s.off + add; const a = rt.has.get(s.name); if (typeof a !== "number") { if (!(s.flags & 1)) missing.push(s.name); return add; } return a + add; };
      for (const f of funcs) if (f.mod === "env" && !rt.has.has(f.name)) missing.push(f.name);
      for (const s of secs.filter((s) => !s.id && s.name.startsWith("reloc.") && !s.name.startsWith("reloc..debug"))) { const r = reader(obj, s.at); r.str(); const into = secs[r.u()].at;
        for (let k = r.u(); k--; ) { const type = r.u8(), at = into + r.u(), idx = r.u(), add = [3, 4, 5, 8, 9, 11, 14, 15, 16, 17, 21, 22, 23, 24, 25].includes(type) ? r.s() : 0;
          if (type === 3) padU(obj, at, address(syms[idx], add) >>> 0); else if (type === 4) pad5(obj, at, address(syms[idx], add) | 0); else if (type === 5) new DataView(obj.buffer, obj.byteOffset).setUint32(at, address(syms[idx], add) >>> 0, true);
          else if (type === 1) pad5(obj, at, reader(obj, at).s() + rt.table - 1); else if (type === 2) { const v = new DataView(obj.buffer, obj.byteOffset); v.setUint32(at, v.getUint32(at, true) + rt.table - 1, true); }
          else if (![0, 6, 7, 10, 20].includes(type)) throw new Error("relocation " + type); } }
      const out = [obj.subarray(0, 8)]; let len = 8, code = 0, table = 0; const add = (id, ...parts) => { const n = parts.reduce((a, p) => a + p.length, 0), head = [id, ...uleb(n)]; if (id === 10) code = len + head.length; out.push(head, ...parts); len += head.length + n; };
      const defined = (n) => syms.find((s) => s.kind === 0 && !s.undef && s.name === n), exps = [], exp = (as, i) => exps.push([...name(as), 0, ...uleb(i)]);
      const main = defined("__main_void") || defined("__original_main") || defined("__main_argc_argv") || defined("main"); if (main) exp("main", main.index);
      inits.sort((a, b) => a[0] - b[0]).forEach(([, s], i) => exp("init" + i, syms[s].index));
      let exported = false; const exportNow = () => { if (!exported) add(7, uleb(exps.length), ...exps); exported = true; };
      for (const s of secs) {
        if (s.id > 7 || s.id === 0) exportNow();
        if (s.id === 0) { if (s.name.startsWith(".debug") || s.name === "producers") add(0, obj.subarray(s.at, s.end)); continue; }
        if (s.id === 9) { const r = reader(obj, s.at), n = r.u(); if (n !== 1 || r.u() !== 0 || r.u8() !== 0x41) throw new Error("element segment"); const from = r.s(); r.u8(); const at = r.at; table = r.u(); add(9, [1, 0, 0x41, ...sleb(from + rt.table - 1), 0x0b], obj.subarray(at, s.end)); continue; }
        if (s.id === 11) { const parts = [uleb(segs.length)]; for (const g of segs) parts.push([0, 0x41, ...sleb((base + g.off) | 0), 0x0b, ...uleb(g.n)], obj.subarray(g.at, g.at + g.n)); add(11, ...parts); continue; }
        add(s.id, obj.subarray(s.at, s.end));
      }
      exportNow();
      const bytes = new Uint8Array(len); let at = 0; for (const p of out) { bytes.set(p, at); at += p.length; }
      return { bytes, code, main: main ? (main.name === "__main_argc_argv" || main.name === "main" ? 2 : 1) : 0, inits: inits.length, missing: [...new Set(missing)], end: base + size, table, funcs: funcs.map((f) => (f && !f.mod ? f.name : "")) };
    };

    /* From a place in the machine code back to the line the player wrote. Reads the DWARF tables Clang left in the module. */
    const lines = (bytes, code) => {
      const secs = {}; for (const s of sections(bytes)) if (!s.id) { const r = reader(bytes, s.at); r.str(); secs[s.name] = bytes.subarray(r.at, s.end); }
      if (!secs[".debug_line"]) return () => [];
      const rows = [], files = [];
      { const r = reader(secs[".debug_line"]); while (r.at < r.b.length) { const end = r.u32() + r.at; const ver = r.u16(); if (ver > 4) return () => []; const body = r.u32() + r.at, min = r.u8(); r.u8(); const dflt = r.u8(), lb = (r.u8() << 24) >> 24, lr = r.u8(), ob = r.u8(), lens = [0]; for (let i = 1; i < ob; i++) lens.push(r.u8());
          while (r.cstr()); const fs = [""]; for (let n; (n = r.cstr()); ) { r.u(); r.u(); r.u(); fs.push(n); } files.push(fs); r.at = body;
          let a = 0, f = 1, l = 1, c = 0, seq = []; const push = () => seq.push([a, fs[f], l, c]);
          while (r.at < end) { const op = r.u8();
            if (op >= ob) { const x = op - ob; a += Math.floor(x / lr) * min; l += lb + (x % lr); push(); }
            else if (op === 0) { const n = r.u(), next = r.at + n, sub = r.u8(); if (sub === 1) { seq.push([a, "", 0, 0]); rows.push(seq); seq = []; a = 0; f = 1; l = 1; c = 0; } else if (sub === 2) a = r.u32(); r.at = next; }
            else if (op === 1) push(); else if (op === 2) a += r.u() * min; else if (op === 3) l += r.s(); else if (op === 4) f = r.u(); else if (op === 5) c = r.u(); else if (op === 8) a += Math.floor((255 - ob) / lr) * min; else if (op === 9) a += r.u16(); else if (op !== 6 && op !== 7 && op !== 10 && op !== 11) for (let i = lens[op]; i--; ) r.u(); }
          r.at = end; } }
      /* where inlined code was called from */
      const calls = [];
      { const ab = secs[".debug_abbrev"], di = secs[".debug_info"], rg = secs[".debug_ranges"]; if (ab && di) { const r = reader(di); for (let cu = 0; r.at < di.length; cu++) { const start = r.at, end = r.u32() + r.at; r.u16(); const abbr = new Map(), q = reader(ab, r.u32()); r.u8();
          for (let k; (k = q.u()); ) { const tag = q.u(), kids = q.u8(), at = []; for (;;) { const n = q.u(), f = q.u(); if (!n && !f) break; at.push([n, f]); } abbr.set(k, { tag, kids, at }); }
          let depth = 0, low = 0; while (r.at < end) { const k = r.u(); if (!k) { depth--; continue; } const d = abbr.get(k), v = {};
            for (const [n, f] of d.at) { let x = 0; if ([1, 6, 14, 16, 19, 23].includes(f)) x = r.u32(); else if ([11, 12, 17].includes(f)) x = r.u8(); else if ([5, 18].includes(f)) x = r.u16(); else if ([7, 20, 32].includes(f)) { r.at += 8; } else if (f === 13) x = r.s(); else if ([15, 21].includes(f)) x = r.u(); else if (f === 8) x = r.cstr(); else if (f === 10) r.at += r.u8(); else if (f === 24 || f === 9) r.at += r.u(); else if (f === 25) x = 1; else return finish(); v[n] = [x, f]; }
            if (d.tag === 0x11) low = v[0x11] ? v[0x11][0] : 0;
            if (d.tag === 0x1d) { const rs = []; if (v[0x55] && rg) { const g = reader(rg, v[0x55][0]); let b = low; for (;;) { const s = g.u32(), e = g.u32(); if (!s && !e) break; if (s === 0xffffffff) { b = e; continue; } rs.push([b + s, b + e]); } } else if (v[0x11]) { const s = v[0x11][0]; rs.push([s, v[0x12][1] === 1 ? v[0x12][0] : s + v[0x12][0]]); }
              calls.push({ rs, depth, file: (files[cu] || [])[v[0x58] ? v[0x58][0] : 0] || "", line: v[0x59] ? v[0x59][0] : 0, col: v[0x57] ? v[0x57][0] : 0 }); }
            if (d.kids) depth++; }
          r.at = end; } } }
      function finish() { return (offset) => { const a = offset - code; let best = null; for (const s of rows) if (a >= s[0][0] && a < s[s.length - 1][0]) for (const x of s) { if (x[0] > a) break; best = x; }
        const up = calls.filter((c) => c.rs.some(([s, e]) => a >= s && a < e)).sort((x, y) => y.depth - x.depth); return [...(best ? [{ file: best[1], line: best[2], col: best[3] }] : []), ...up]; }; }
      return finish();
    };
    return { reader, sections, link, lines };
  };

  /* ================= the compiler's worker ================= */
  const compilerMain = function () {
    const { link } = tools(); let Clang, clang, pages, memory = null, pch, args, rt, queue = Promise.resolve(), asked = 0, using = null;
    let store = null, saves = [], kept = true, done = 0, told = 0, total = 1;
    const tell = (n) => { done += n; if (done - told > 2e5 || done >= total) { told = done; postMessage({ state: { phase: "download", done: Math.min(done, total), total } }); } };
    /* the pieces of one file, one after the other, from the browser's own store or from the network */
    const open = (urls) => { let i = 0, r = null; return new ReadableStream({ async pull(c) { for (;;) {
      if (!r) { if (i === urls.length) return c.close(); const more = [].concat(urls[i++]), u = more[0]; let a = store && (await store.match(u)); if (!a) { for (const v of more) { a = await fetch(v).catch(() => null); if (a && a.ok) break; } if (!a || !a.ok) throw new Error(`${u.split("/").pop()} could not be loaded${a ? ` (${a.status})` : /^http/.test(u) ? ". Is there an internet connection?" : ""}`); if (store) saves.push(store.put(u, a.clone()).catch(() => { kept = false; })); } r = a.body.getReader(); }
      const x = await r.read(); if (x.done) { r = null; continue; } tell(x.value.length); c.enqueue(x.value); return; } } }); };
    const bytes = async (s) => new Uint8Array(await new Response(s).arrayBuffer());
    const compiled = async (s) => (WebAssembly.compileStreaming ? WebAssembly.compileStreaming(new Response(s, { headers: { "content-type": "application/wasm" } })) : WebAssembly.compile(await bytes(s)));
    const glue = (b) => { importScripts(URL.createObjectURL(new Blob([b], { type: "text/javascript" }))); const f = self.Clang; self.Clang = null; return f; };
    const shelf = async (name) => { try { store = await caches.open(name); } catch (e) { store = null; } kept = !!store; };
    const tidy = async (name) => { await Promise.all(saves); if (kept) for (const k of await caches.keys()) if (k.startsWith("quack-cpp") && k !== name) await caches.delete(k); postMessage({ keeps: kept }); };

    /* the files of cpp/dist */
    const load = async (sent, again) => {
      const f = sent.files, name = "quack-cpp-" + sent.version, get = (k) => open(f[k].urls).pipeThrough(new DecompressionStream("gzip")); if (/^http/.test(f.clang.urls[0])) await shelf(name); else kept = false; /* the app has the files on the device: no second copy */ done = told = 0; total = Object.values(f).reduce((a, p) => a + p.size, 0);
      let m, h, r, g; try { [m, h, r, g] = await Promise.all([compiled(get("clang")), bytes(get("header")), compiled(get("runtime")), bytes(get("glue"))]); } catch (e) { if (again || !store) throw e; await caches.delete(name).catch(() => {}); return load(sent, true); }
      Clang = glue(g); clang = m; pch = h; args = sent.args; pages = sent.pages; tidy(name).catch(() => {}); return r;
    };
    /* no cpp/dist: take the npm package apart right here. Slow the first time; what comes out is kept, if the browser lets us */
    const make = async (sent) => {
      const name = "quack-cpp-own-" + sent.version; await shelf(name); const at = (n) => [sent.cdn.map((c) => c + n)], js = async (n) => glue(self.cppGlue(new TextDecoder().decode(await bytes(open(at(n))))));
      const old = store && (await store.match("https://quack/args")); done = told = 0; total = sent.sizes["clang.wasm"] + (old ? 0 : sent.sizes["lld.wasm"] + sent.sizes["sysroot.tar"]);
      Clang = await js("clang.js"); const LLD = old ? null : await js("lld.js"); const [m, lld, tar] = await Promise.all([bytes(open(at("clang.wasm"))).then((b) => { const c = self.cppShare(b); pages = c.pages; return WebAssembly.compile(c.wasm); }), old ? null : compiled(open(at("lld.wasm"))), old ? null : bytes(open(at("sysroot.tar")))]); clang = m;
      if (old) { tidy(name).catch(() => {}); args = await old.json(); pch = await bytes((await store.match("https://quack/header")).body); return WebAssembly.compile(await bytes((await store.match("https://quack/runtime")).body)); }
      const b = await self.cppBuild({ Clang, LLD, clang, pages, lld, tar, hpp: sent.hpp, runtime: sent.runtime, step: (k) => postMessage({ state: { phase: "prepare", done: k === "header" ? 0 : 1, total: 2 } }) }); pch = b.pch; args = b.args;
      if (store) { for (const [k, v] of [["header", pch], ["runtime", b.runtime], ["args", JSON.stringify(args)]]) saves.push(store.put("https://quack/" + k, new Response(v)).catch(() => { kept = false; })); for (const n of ["lld.wasm", "lld.js", "sysroot.tar"]) saves.push(Promise.all(saves).then(() => store.delete(at(n)[0][0]))); }
      tidy(name).catch(() => {}); return WebAssembly.compile(b.runtime);
    };
    const own = ["__assert_fail", "abort", "exit", "_Exit", "__cxa_pure_virtual"]; /* the runner answers these itself */
    const settle = async (runtime) => {
      const none = {}; for (const i of WebAssembly.Module.imports(runtime)) (none[i.module] ||= {})[i.name] = () => 0;
      const x = (await WebAssembly.instantiate(runtime, none)).exports, has = new Map(); for (const k in x) if (typeof x[k] === "function") has.set(k, true); else if (x[k] instanceof WebAssembly.Global && !/^__(stack_pointer|heap|tls|table|memory)/.test(k)) has.set(k, x[k].value);
      for (const k of own) has.set(k, true); for (const k of UBSAN) has.set("__ubsan_handle_" + k, true).set("__ubsan_handle_" + k + "_abort", true);
      rt = { base: x.memory.buffer.byteLength, table: x.__indirect_function_table.length, has };
    };
    const compile = async (src, extra) => {
      const log = [], t = performance.now(); using = null; if (memory) new Uint8Array(memory.buffer).fill(0); const mem = memory || new WebAssembly.Memory({ initial: pages[0], maximum: pages[1] }); memory = null; /* only a compile that ends well gives it back */
      const c = await Clang({ thisProgram: "clang++", print: (s) => log.push(s), printErr: (s) => log.push(s), instantiateWasm: (imports, ok) => { const i = new WebAssembly.Instance(clang, { ...imports, q: { m: mem } }); ok(i, clang); return i.exports; } });
      const f = c.FS.create("/quack.pch"); f.contents = pch; f.usedBytes = pch.length; c.FS.writeFile("/main.cpp", src);
      using = mem; const code = c.callMain([...args, ...extra, "-fno-validate-pch", "-include-pch", "/quack.pch", "-emit-obj", "-o", "/main.o", "-x", "c++", "/main.cpp"]);
      const out = { log: log.join("\n"), code, mb: Math.round(mem.buffer.byteLength / 1048576) }; memory = mem;
      if (!code) { const p = link(c.FS.readFile("/main.o"), rt); Object.assign(out, { prog: p }); }
      out.ms = Math.round(performance.now() - t); return out;
    };
    /* the browser translates Clang itself bit by bit, as it is used: a first program nobody waits for makes the next ones quick */
    const WARM = "vector<int> f(vector<int>& v, string s) { unordered_map<int, int> m; map<string, int> o; stack<int> t; queue<int> q; for (int x : v) { m[x]++; t.push(x); q.push(x); } o[s] = m.size(); sort(v.begin(), v.end(), [](int a, int b) { return a > b; }); ListNode* p = new ListNode(1); delete p; return v; }\nint main() { vector<int> v{1}; cout << f(v, \"a\").size(); return quack::serve([](const quack::J& t) { return quack::call<vector<int>, vector<int>, string>(t.a[0], -1, [&](auto&... x) -> decltype(auto) { return ::f(x...); }); }); }";
    /* whose fault it was: Clang never began, the device has little memory left, or the program really is too much */
    const why = (s) => (/call stack|recursion/i.test(s) ? "This program is nested too deeply for the compiler in the game." : !using ? `The compiler could not start${/memory/i.test(s) ? " because too little memory is free. Close other apps and try again." : ` (${s}). Try again.`}`
      : !/abort|memory|unreachable|out of bounds/i.test(s) ? `The compiler gave up on this program (${s}).` : using.buffer.byteLength > 5e8 ? "This program grew too big for the compiler in the game. Is there a macro or a template that keeps growing?" : "The compiler stopped, most likely because too little memory is free. Close other apps and try again.");
    onmessage = ({ data: m }) => { if (!m.boot) asked++; queue = queue.then(async () => { try {
      if (m.boot) { const r = await (m.boot.cdn ? make(m.boot) : load(m.boot)); await settle(r); postMessage({ id: m.id, runtime: r }); setTimeout(() => { queue = queue.then(() => asked || compile(WARM)).catch(() => { using = null; }); }, 500); } /* a player who pressed Run already goes first: their program does the warming */
      else { postMessage({ id: m.id, begun: 1 }); const o = await compile(m.src, m.extra || []); postMessage({ id: m.id, ...o }, o.prog ? [o.prog.bytes.buffer] : []); }
    } catch (e) { const s = String((e && e.message) || e); postMessage({ id: m.id, fatal: m.boot ? s : why(s) }); using = null; } }); };
  };

  /* ================= the runner's worker ================= */
  const runnerMain = function () {
    const { lines } = tools(), T = new TextDecoder(), CAP = 20000; let runtime = null;
    class Stop { constructor(kind, msg, more) { this.kind = kind; this.msg = msg; this.stack = new Error().stack; Object.assign(this, more); } }
    const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    const runOne = async (mod, prog, stdin) => {
      let x, shown = 0, mem = () => x.memory.buffer, inAt = 0, out = "", emit = []; const dec = [null, new TextDecoder(), new TextDecoder()];
      const u8 = () => new Uint8Array(mem()), dv = () => new DataView(mem()), cstr = (p) => { const b = u8(); let e = p; while (b[e]) e++; return T.decode(b.slice(p, e)); };
      const crash = (msg, more) => { throw new Stop("crash", msg, more); };
      const wasi = {
        fd_read(fd, iov, n, res) { if (fd) return 8; let k = 0; const b = u8(), v = dv(); for (; n--; iov += 8) { const p = v.getUint32(iov, true), l = Math.min(v.getUint32(iov + 4, true), stdin.length - inAt); b.set(stdin.subarray(inAt, inAt + l), p); inAt += l; k += l; } v.setUint32(res, k, true); return 0; },
        fd_write(fd, iov, n, res) { let k = 0; const b = u8(), v = dv(); for (; n--; iov += 8) { const p = v.getUint32(iov, true), l = v.getUint32(iov + 4, true); if (out.length < CAP && (fd === 1 || fd === 2)) { out += dec[fd].decode(b.slice(p, p + Math.min(l, CAP)), { stream: true }); if (performance.now() > shown + 100) { shown = performance.now(); postMessage({ id: job, sofar: out }); } } k += l; } v.setUint32(res, k, true); return 0; },
        fd_fdstat_get(fd, p) { if (fd > 2) return 8; u8().fill(0, p, p + 24); dv().setUint8(p, fd ? 4 : 2); return 0; },
        clock_time_get(id, prec, p) { dv().setBigUint64(p, BigInt(Math.round((id ? performance.now() : performance.timeOrigin + performance.now()) * 1e6)), true); return 0; }, clock_res_get(id, p) { dv().setBigUint64(p, 1000n, true); return 0; },
        random_get(p, n) { crypto.getRandomValues(u8().subarray(p, p + n)); return 0; }, proc_exit(c) { throw new Stop("exit", "", { code: c }); }, sched_yield: () => 0,
        environ_get: () => 0, args_get: () => 0, environ_sizes_get(a, b) { dv().setUint32(a, 0, true); dv().setUint32(b, 0, true); return 0; }, args_sizes_get(a, b) { return wasi.environ_sizes_get(a, b); },
      };
      const lib = (msg) => { let m;
        if (/bad_function_call/.test(msg)) crash("An empty std::function was called."); if (/bad_alloc|length_error/.test(msg)) crash("Out of memory: a container was asked to hold far too much. Can the size be negative?"); if (/bad_optional/.test(msg)) crash("value() was called on an empty optional."); if (/bad_variant/.test(msg)) crash("The variant holds another type.");
        if ((m = /^(\w+) was thrown in -fno-exceptions mode(?: with message "(.*)")?/s.exec(msg))) { const w = m[2] || ""; if (m[1] === "out_of_range" && /^(vector|deque|array|string_view|basic_string)?$/.test(w.split("::")[0])) crash(`at() was called with an index that is outside the ${/string/.test(w) ? "string" : w.split("::")[0] || "container"}.`); if (/^map::at/.test(w) || /^unordered_map::at/.test(w)) crash("at() was called with a key that is not in the map."); if (/^sto/.test(w)) crash(`${w.split(":")[0]} could not turn the text into a number.`); crash(`The standard library gave up: ${w || m[1]}.`); }
        crash("The standard library gave up: " + msg.trim()); };
      const quack = {
        tick() { if (!ticked) { ticked = true; postMessage({ id: job, tick: 1 }); } },
        emit(p, n) { emit.push(T.decode(u8().slice(p, p + n))); },
        fail(k, t) { k = cstr(k); t = cstr(t); if (k === "memory") crash("Out of memory: the program asked for more than it can have. Is something growing without end?");
          if (k === "delete") crash({ twice: "The same pointer was deleted twice.", foreign: "delete got a pointer that did not come from new.", unset: "delete got a pointer that was never set.", array: "Memory from new[] needs delete[], not delete.", single: "Memory from new needs delete, not delete[]." }[t]); lib(t); },
        check(p) { const s = cstr(p); if (/strict.weak|comparator/i.test(s)) crash("sort got a comparator that is not a strict order. Compare with <, never with <=."); if (/empty/.test(s)) { const m = /(front|back|pop\w*|top)/.exec(s); const f = m && { pop_back: "pop() or pop_back()", pop_front: "pop() or pop_front()", back: "back() or top()", front: "front()" }[m[1]]; crash(`${f || "Something"} was ${f ? "called on" : "taken from"} an empty container. Check empty() first.`); }
          if (/optional/.test(s)) crash("An empty optional was read. Check it before you use *."); if (/null/.test(s)) crash("A null pointer was used."); if (/end|dereferenc|increment/.test(s)) crash("An iterator was used past the end."); crash("The standard library found a mistake: " + s.trim() + "."); },
        index(w, i, n) { w = cstr(w); n >>>= 0; const s = `Index out of range: [${i}] on ${n ? `a ${w}` : `an empty ${w}`}${n ? ` with ${plural(n, w.startsWith("string") ? "character" : w === "bitset" ? "bit" : "element")}` : ""}.`; crash(n ? `${s} The last one is [${n - 1}].` : s); },
      };
      /* what the undefined behaviour checks call. Clang passes the address of a record: file, line, column, then types */
      const at = (p) => { const v = dv(), f = v.getUint32(p, true); return { file: f ? cstr(f) : "", line: v.getUint32(p + 4, true) }; };
      const type = (p) => { const v = dv(); return { kind: v.getUint16(p, true), info: v.getUint16(p + 2, true), name: cstr(p + 4).replace(/'/g, "") }; };
      const val = (t, x) => { const bits = 1 << (t.info >> 1), sg = t.info & 1; if (bits <= 32) return String(sg ? (bits < 32 ? (x << (32 - bits)) >> (32 - bits) : x | 0) : x >>> 0); const v = dv(); return String(sg ? v.getBigInt64(x, true) : v.getBigUint64(x, true)); };
      const tp = (p) => type(dv().getUint32(p, true));
      const over = (op) => (d, l, r) => { const t = tp(d + 12), a = val(t, l), b = val(t, r), n = t.name.replace(/^.*\((aka )?(.*)\)$/, "$2"); crash(`${/long/.test(n) ? "long long" : "int"} overflow: ${a} ${op} ${b.startsWith("-") ? `(${b})` : b} does not fit in ${/^(int|unsigned)/.test(n) ? "an" : "a"} ${n}.${n === "int" ? " Use long long." : ""}`, { at: at(d) }); };
      const ub = {
        add_overflow: over("+"), sub_overflow: over("-"), mul_overflow: over("*"),
        negate_overflow(d, x) { const t = tp(d + 12); crash(`${t.name} overflow: -(${val(t, x)}) does not fit in ${t.name === "int" ? "an int" : "a " + t.name}.`, { at: at(d) }); },
        divrem_overflow(d, l, r) { const t = tp(d + 12), b = val(t, r); crash(b === "0" ? "Division by zero." : `${t.name} overflow: ${val(t, l)} / ${b} does not fit.`, { at: at(d) }); },
        shift_out_of_bounds(d, l, r) { const a = tp(d + 12), b = tp(d + 16), n = val(b, r), v = val(a, l), bits = 1 << (a.info >> 1); crash(n.startsWith("-") ? `Shift by a negative number: ${n}.` : +n >= bits ? `Shift too far: ${a.name} has ${bits} bits, so it cannot be shifted by ${n}.` : v.startsWith("-") ? `Left shift of a negative number: ${v}.` : `Shift overflow: ${v} << ${n} does not fit in ${a.name === "int" ? "an int" : "a " + a.name}.`, { at: at(d) }); },
        out_of_bounds(d, i) { const a = tp(d + 12), n = /\[(\d+)\]/.exec(a.name); crash(`Index out of range: [${val(tp(d + 16), i)}] on an array${n ? ` with ${plural(+n[1], "element")}` : ""}.`, { at: at(d) }); },
        builtin_unreachable(d) { crash("The program reached a place that was marked as unreachable.", { at: at(d) }); },
        missing_return(d) { crash("This function ended without a return.", { at: at(d) }); },
        type_mismatch_v1(d, p) { const t = tp(d + 12), k = u8()[d + 17], what = t.name.replace(/^.*::/, ""); const near = (m) => Math.abs(p - m) < 4096; if (p) crash(near(0xdddddddd | 0) || near(0xdddddddd) ? `This pointer comes out of memory that was already deleted. Read what you need before you delete.` : near(0xcdcdcdcd | 0) || near(0xcdcdcdcd) ? "This pointer was never set, so it points nowhere. Give it a value, or nullptr." : `This pointer to ${what} does not point at a valid place. Was it ever set?`, { at: at(d) }); crash(k === 0 ? "Null pointer: you read through a pointer that is nullptr." : k === 1 ? "Null pointer: you wrote through a pointer that is nullptr." : k === 3 ? `Null pointer: you used -> on a ${what}* that is nullptr.` : k === 4 ? `Null pointer: you called a function on a ${what}* that is nullptr.` : "Null pointer: you used * on a pointer that is nullptr.", { at: at(d) }); },
        load_invalid_value(d, x) { const t = tp(d + 12); crash(`A ${t.name} was read before it was set.`, { at: at(d) }); },
      };
      const env = { __assert_fail(e, f, l) { crash(`assert failed: ${cstr(e)}`, { at: { file: cstr(f), line: l } }); }, abort() { crash("The program called abort()."); }, exit(c) { throw new Stop("exit", "", { code: c }); }, _Exit(c) { throw new Stop("exit", "", { code: c }); }, __cxa_pure_virtual() { crash("A pure virtual function was called."); } };
      for (const k in ub) env["__ubsan_handle_" + k] = env["__ubsan_handle_" + k + "_abort"] = ub[k];
      const t0 = performance.now(); let stop = null, inst;
      try {
        const imports = { wasi_snapshot_preview1: new Proxy(wasi, { get: (o, k) => o[k] || (() => 52) }), quack }; x = new WebAssembly.Instance(runtime, imports).exports;
        const grow = Math.ceil((prog.end - x.memory.buffer.byteLength) / 65536); if (grow > 0) { try { x.memory.grow(grow); } catch (e) { crash("Out of memory: the global variables are too large."); } } if (prog.table) x.__indirect_function_table.grow(prog.table);
        x._initialize(); if (atOnce) quack.tick();
        const all = { __linear_memory: x.memory }; for (const i of WebAssembly.Module.imports(mod)) if (i.module === "env" && !(i.name in all)) all[i.name] = env[i.name] || x[i.name];
        inst = new WebAssembly.Instance(mod, { __proto__: null, env: all, quack: { __proto__: null, ...quack } }); for (let i = 0; i < prog.inits; i++) inst.exports["init" + i]();
        if (prog.main) { const main = inst.exports.main; if (roomy) await roomy(main)(0, 0); else main(0, 0); } x.__wasm_call_dtors && x.__wasm_call_dtors();
      } catch (e) { stop = e; }
      const ms = performance.now() - t0; let sp = 1; try { sp = x.__stack_pointer.value; x.__stack_pointer.value = 8388608; x.quack_flush(); } catch (e) {}
      if (stop && stop.kind === "exit") stop = null;
      if (stop) stop = explain(stop, prog, sp);
      return { emit, out: out.length >= CAP ? out.slice(0, CAP) + "\n… (there was more)" : out, stop, ms, mb: x ? Math.round(x.memory.buffer.byteLength / 1048576) : 0 };
    };
    let last = null, job = 0, ticked = false, atOnce = false, sure = false;
    /* a worker's own stack is small (500 KB in Chrome). Where the browser can run WebAssembly on a stack of its own, that one is about twice as large */
    const roomy = typeof WebAssembly.promising === "function" ? WebAssembly.promising : null;
    const mine = (f) => f === "your code" || f === "snippet";
    const explain = (e, prog, sp) => {
      const s = String(e.message || ""); let msg = e.msg, line = null, deep = false;
      if (!msg) { const over = e instanceof RangeError || /recursion|call stack/i.test(s) || sp < 0; deep = over && sp >= 0; msg = deep ? "The call stack overflowed. Is there a base case?" : over ? "The call stack overflowed. Is there a very large array inside a function, or a recursion without a base case?" : /unreachable/.test(s) ? "The program reached a place it never should." : /divide by zero/.test(s) ? "Division by zero." : /signature|null function|indirect call|table index/i.test(s) ? "A function pointer was called that points nowhere." : /bounds/.test(s) ? "The program used memory that is not its own: a pointer that was never set, or whose object was deleted." : s; }
      if (e.at && mine(e.at.file)) line = e.at.line;
      if (!line) try { if (!last || last.bytes !== prog.bytes) last = { bytes: prog.bytes, find: lines(prog.bytes, prog.code) };
        for (const m of String(e.stack || "").matchAll(/wasm-function\[(\d+)\]:0x([0-9a-f]+)/g)) { if (!prog.funcs[+m[1]]) continue; const hit = last.find(parseInt(m[2], 16)).find((x) => mine(x.file) && x.line); if (hit) { line = hit.line; break; } } } catch (x) {}
      return { kind: "crash", msg, line, deep };
    };
    /* Deep recursion: code the browser has not optimised yet needs up to four times more stack per call. So an overflow is only
       believed after some more tries, while the browser warms up. Every try starts from a clean slate, so nothing is counted twice */
    const deep = async (mod, prog, stdin) => { const until = performance.now() + 400; for (let n = 0; ; n++) { const r = await runOne(mod, prog, stdin); if (!r.stop || !r.stop.deep) return r; if (sure || r.ms > 100 || n > 60 || performance.now() > until) { sure = true; return r; } if (n % 10 === 9) await new Promise((ok) => setTimeout(ok, 5)); } };
    onmessage = async ({ data: m }) => { try { if (m.runtime) { runtime = m.runtime; return; }
      job = m.id; atOnce = m.atOnce; ticked = sure = false; const mod = new WebAssembly.Module(m.prog.bytes), E = new TextEncoder(); for (const [k, s] of m.inputs.entries()) { postMessage({ id: m.id, begin: k }); postMessage({ id: m.id, k, r: await deep(mod, m.prog, E.encode(s)) }); } postMessage({ id: m.id, end: 1 });
    } catch (e) { postMessage({ id: m.id, fatal: String((e && e.message) || e) }); } };
  };
  const UBSAN = ["add_overflow", "sub_overflow", "mul_overflow", "negate_overflow", "divrem_overflow", "shift_out_of_bounds", "out_of_bounds", "builtin_unreachable", "missing_return", "type_mismatch_v1", "load_invalid_value"];
  const spawn = (main, more = "") => new Worker(URL.createObjectURL(new Blob([`const UBSAN = ${JSON.stringify(UBSAN)};\nconst tools = ${tools};\n${more}\n(${main})();`], { type: "text/javascript" })));

  /* ================= the page's side ================= */
  const LIMIT = { tests: 3000, perf: 2500, compile: 90000, first: 180000 }; /* the first program is slow: the browser still has to translate Clang itself */
  let cw = null, booting = null, hot = false, runtime = null, rw = null, seq = 0, turn = 0, job = null; const listeners = new Set(), waiting = new Map();
  const say = (s) => { for (const f of listeners) try { f(s); } catch (e) {} };
  const tell = (f, s) => { if (f) try { f(s); } catch (e) {} };
  /* one question to the compiler's worker; always ends, one way or the other. The clock starts when the worker gets to the question (before that it
     may be busy with an earlier program), and it counts only while the page is awake: a phone stops the page when the player looks at another app */
  const ask = (msg, ms, late, wait = ms) => new Promise((ok) => { const id = ++seq; let left = wait; const t = setInterval(() => { if ((left -= 1000) <= 0) killCompiler(late); }, 1000), end = (r) => { clearInterval(t); waiting.delete(id); ok(r); };
    end.again = () => { left = ms; }; waiting.set(id, end); try { cw.postMessage({ ...msg, id }); } catch (e) { end({ fatal: String(e.message || e) }); } });
  const killCompiler = (why = "The compiler was stopped.") => { if (cw) cw.terminate(); cw = null; booting = null; Q.cpp.ready = hot = false; for (const end of [...waiting.values()]) end({ fatal: why }); };
  const killRunner = () => { if (rw) rw.terminate(); rw = null; };
  const runner = () => { if (!rw) { rw = spawn(runnerMain); rw.postMessage({ runtime }); } return rw; };

  const script = (f) => new Promise((ok, no) => { const e = document.createElement("script"); e.src = HERE + f; e.onload = ok; e.onerror = () => no(new Error(f + " is missing")); document.head.append(e); });
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
  const start = async () => {
    if (typeof WebAssembly !== "object" || typeof DecompressionStream !== "function") throw new Error(Q.native ? "This device does not let the game run C++. If Lockdown Mode is on, you can leave the game out of it in the Settings." : "This browser is too old to run C++. Use a current Chrome, Edge, Firefox or Safari.");
    let boot; const base = HERE + "cpp/dist/", r = DISK ? null : await fetch(base + "manifest.json").catch(() => { throw new Error(`The compiler could not be loaded.${Q.native ? "" : " Is there an internet connection?"}`); });
    if (!(r && r.ok) && !DISK && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) throw new Error("The compiler could not be loaded. Please try again in a minute."); /* the published game never sends a player to another company's server */
    if (r && r.ok) { const man = await r.json(), files = {}; for (const k in man.files) files[k] = { size: man.files[k].size, urls: man.files[k].parts.map((p) => base + p) }; boot = { files, args: man.args, pages: man.pages, version: man.version }; }
    else { const text = async (f, key) => { if (!DISK) return (await fetch(HERE + f)).text(); await script(f); return Q[key]; }; await script("cpp/build.js"); const hpp = await text("cpp/quack.hpp", "hpp"), rt = await text("cpp/runtime.cpp", "runtimeCpp"); boot = { cdn: CDN, sizes: SIZES, hpp, runtime: rt, version: hash(hpp + rt + Q.cppBuild) }; }
    const w = (cw = spawn(compilerMain, boot.cdn ? `self.cppBuild = ${Q.cppBuild};\nself.cppGlue = ${Q.cppGlue};\nself.cppShare = ${Q.cppShare};` : "")); w.onmessage = ({ data: m }) => { if (m.state) { for (const end of waiting.values()) end.again(); return say(m.state); } if ("keeps" in m) return void (Q.cpp.keeps = m.keeps); const end = waiting.get(m.id); if (end) m.begun ? end.again() : end(m); };
    w.onerror = (e) => { if (e.preventDefault) e.preventDefault(); if (w === cw) killCompiler(e.message || "The compiler stopped."); };
    const b = await ask({ boot }, boot.cdn ? 300000 : 120000, "The compiler took too long to load."); /* counted from the last piece that came in */ if (b.fatal) throw new Error(b.fatal);
    runtime = b.runtime; runner(); Q.cpp.ready = true; say({ phase: "ready", done: 1, total: 1 });
  };

  /* runs the program once per input, each time from a clean slate. rows[k] is missing for what never finished */
  const runAll = (prog, inputs, ms, atOnce) => new Promise((ok) => {
    if (job) { const end = job; killRunner(); end(stopped); }
    const w = runner(), id = ++seq, rows = []; let cur = -1, t, sofar = "";
    const end = (r) => { clearTimeout(t); if (job === end) job = null; w.onmessage = w.onerror = null; ok({ rows, ...r }); }, late = () => { killRunner(); runner(); end(cur < 0 || (atOnce && !ticking) ? { fatal: "The program could not be started. Try again." } : { tle: true, at: cur, sofar }); }, clock = (n) => { clearTimeout(t); t = setTimeout(late, n); };
    job = end; clock(20000); /* starting up and reading the input is not the player's time: the clock starts when their function is called */
    let ticking = false; const tick = () => { if (!ticking) { ticking = true; clock(ms); } };
    w.onmessage = ({ data: m }) => { if (m.id !== id) return; if (m.tick) tick(); else if ("sofar" in m) sofar = m.sofar; else if ("begin" in m) { if (cur < 0 && !atOnce) clock(ms + 4000); cur = m.begin; sofar = ""; } else if (m.r) rows[m.k] = m.r; else end(m.fatal ? { fatal: m.fatal } : {}); };
    w.onerror = (e) => { if (e.preventDefault) e.preventDefault(); killRunner(); end({ fatal: e.message || "The program stopped the runner." }); };
    try { w.postMessage({ id, prog, inputs, atOnce }); } catch (e) { end({ fatal: String(e.message || e) }); }
  });

  /* ---------- Clang's messages, in plain words ---------- */
  const short = (t) => t.replace(/ \(aka '[^']*'\)/g, "").replace(/std::(__\d::)?/g, "").replace(/basic_string<char>|basic_string<char, [^>]*>+/g, "string").replace(/, (less|allocator|hash|equal_to|default_delete)<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>/g, "").replace(/value_type/g, "element").replace(/\s+([*&])/g, "$1").trim();
  const INSTEAD = { length: "size()", len: "size()", count: "size()", append: "push_back", add: "push_back", push: "push_back", pop: "pop_back", contains: "find or count", has: "count", remove: "erase", indexOf: "find", substring: "substr", sort: "sort(v.begin(), v.end())", reverse: "reverse(v.begin(), v.end())", get: "[] or at", put: "[]", keys: "a range-for", peek: "top()", poll: "pop()", enqueue: "push", dequeue: "pop" };
  const PLAIN = [
    [/^expected ';' in 'for'/, () => "A for loop needs two semicolons: for (start; condition; step)."],
    [/^expected ';'/, (m, d) => `A semicolon is missing${d.line ? ` at the end of line ${d.line}` : ""}.`],
    [/^(?:use of undeclared identifier|unknown type name|no (?:type|template|member) named) '(?:std::)?(mt19937(?:_64)?|minstd_rand0?|random_device|default_random_engine|(?:uniform_int|uniform_real|normal|bernoulli|discrete)_distribution|s?regex(?:_\w+)?|[cs]match|j?thread|mutex|lock_guard|unique_lock|scoped_lock|condition_variable|async|future|promise|views|ranges|filesystem)'/, (m) => `${m[1]} is real C++, but the game does not include it.`],
    [/^use of undeclared identifier '(.+?)'(?:; did you mean '(.+?)'\?)?/, (m) => (m[2] ? `${m[1]} is not known here. Did you mean ${m[2]}?` : /^(throw|try|catch)$/.test(m[1]) ? "" : `${m[1]} is not known here. Is it spelled right and declared before this line?`)],
    [/^(?:unknown type name|no (?:type|template) named) '(.+?)'/, (m) => `${m[1]} is not a type C++ knows. Check the spelling.`],
    [/^no (?:member|template) named '(.+?)' in the global namespace/, (m) => `${m[1]} is not known here.`],
    [/^no member named '(.+?)' in '(.+?)'/, (m) => { const t = short(m[2]), k = t.split("<")[0]; let i = INSTEAD[m[1]]; if (i && m[1] === "push" && !/^(vector|string|deque)$/.test(k)) i = ""; if (/^(contains|has)$/.test(m[1]) && /^(vector|string|deque)$/.test(k)) i = "find"; return `${t} has no member called ${m[1]}.${i ? ` Did you mean ${i}?` : ""}`; }],
    [/^no matching (?:member )?function for call to '(.+?)'/, (m) => `No version of ${m[1]} takes these arguments. Check how many there are, their order and their types.`],
    [/^no matching constructor for initialization of '(.+?)'/, (m) => `A ${short(m[1])} cannot be made from these values.`],
    [/^too (few|many) arguments to function call, expected (?:at least |at most )?(\d+), have (\d+)/, (m) => `Too ${m[1]} arguments: this function takes ${m[2]} and gets ${m[3]}.`],
    [/^no viable conversion from returned value of type '(.+?)' to function return type '(.+?)'/, (m) => `This returns ${short(m[1])}, but the function promises ${short(m[2])}.`],
    [/^cannot initialize return object of type '(.+?)' with an? \w+ of type '(.+?)'/, (m) => `This returns ${short(m[2])}, but the function promises ${short(m[1])}.`],
    [/^(?:void function '.*' should not return a value|void function should not return)/, () => "A void function returns nothing, so there can be no value after return."],
    [/^non-void function '(.+?)' should return a value/, (m) => `${m[1]} promises a value, but this return has none.`],
    [/^non-void (?:function|lambda).*does not return a value(.*)/, (m) => (/all control/.test(m[1]) ? "Some paths reach the end of this function without a return." : "This function promises a value but has no return.")],
    [/^(?:cannot assign to|cannot pass|increment of|decrement of|read-only).*const/, () => "This is const: it can be read, but not changed."],
    [/^'this' argument to member function '(.+?)' has type 'const (.+?)'/, (m) => `${m[1]} would change this ${short(m[2])}, but it is const.`],
    [/^no viable overloaded operator\[\] for type 'const (.*(?:map).*?)'/, () => "[] can add a missing key, so it is not allowed on a const map. Use at or find."],
    [/^no viable overloaded operator\[\] for type '(.+?)'/, (m) => `${short(m[1])} cannot be used with [] and this index.`],
    [/^non-const lvalue reference to type '(.+?)' cannot bind to/, (m) => `This parameter is a plain &, so it needs a variable of type ${short(m[1])}, not a temporary value.`],
    [/^cannot initialize a (?:variable|parameter|member subobject) of type '(.+?)' with an? \w+ of type '(.+?)'/, (m) => `${short(m[2])} does not fit into ${short(m[1])}.`],
    [/^no viable conversion from '(.+?)' to '(.+?)'/, (m) => `${short(m[1])} cannot be turned into ${short(m[2])}.`],
    [/^(?:incompatible .*|assigning to) '?(.+?)'? from incompatible type '(.+?)'/, (m) => `${short(m[2])} does not fit into ${short(m[1])}.`],
    [/^(?:no viable overloaded '=')/, () => "These two types do not match, so the value cannot be assigned."],
    [/^invalid operands to binary expression \('(.+?)' and '(.+?)'\)/, (m) => `This operator does not work between ${short(m[1])} and ${short(m[2])}.`],
    [/^non-constant-expression cannot be narrowed from type '(.+?)' to '(.+?)'/, (m) => `Inside { } a ${short(m[1])} is not turned into ${short(m[2])} on its own. Write (${short(m[2])}) in front of it.`],
    [/^member reference type '(.+?)' is a pointer/, () => "This is a pointer: use -> instead of a dot."],
    [/^member reference type '(.+?)' is not a pointer/, () => "This is not a pointer: use a dot instead of ->."],
    [/^member reference base type '(.+?)' is not a structure/, (m) => `${short(m[1])} has no members, so there is nothing after the dot.`],
    [/^redefinition of '(.+?)' as different kind of symbol/, (m) => `${m[1]} is already the name of something in the standard library. Pick another name or move it into the function.`],
    [/^redefinition of '(.+?)'/, (m) => `${m[1]} is defined twice.`],
    [/^reference to '(.+?)' is ambiguous/, (m) => `${m[1]} is also a name in the standard library. Rename yours or move it into the function.`],
    [/^call to '(.+?)' is ambiguous/, (m) => `Several versions of ${m[1]} fit equally well. Check the types: with max and min both must be the same.`],
    [/^cannot use '(throw|try)' with exceptions disabled/, () => "Exceptions (throw, try, catch) are switched off in the game. Return a value instead."],
    [/^expected '\}'/, () => "A { is never closed, or a comma is missing between two values."],
    [/^reference to non-static member function must be called/, () => "This is a function, so it needs () after its name, as in size()."],
    [/in lambda capture list/, () => "A list of values goes in braces: {a, b}. Square brackets do something else here."],
    [/^expression is not assignable/, () => "Only a variable can stand on the left of =. To compare two values, use ==."],
    [/^(?:unexpected )?character <U\+201[89CD]>/, () => "Curly quotes do not work in C++. Type straight ones: \" or '."],
    [/^extraneous closing brace/, () => "There is one } too many. Is an earlier block closed too soon?"],
    [/^function definition is not allowed here/, () => "A function cannot start inside another one. Is a } missing above?"],
    [/^expected '\)'/, () => "A ) is missing."], [/^expected '\]'/, () => "A ] is missing."], [/^expected '\('/, () => "A ( is missing."],
    [/^missing terminating/, () => "A quote is opened but not closed on this line."],
    [/^expected expression/, () => "Something is missing or left over here."],
    [/^expected unqualified-id/, () => "This cannot stand here. Often a } above closes the function too soon."],
    [/^(?:C\+\+|a type specifier is) require/, () => "A type is missing in front of this name, or a } above closes the function too soon."],
    [/^(?:expected function body|expected parameter)/, () => "This function's first line is not complete."],
    [/^'(break|continue)' statement not in/, (m) => `${m[1]} only works inside a loop.`],
    [/^called object type '(.+?)' is not a function/, (m) => `This is ${short(m[1])}, not a function, so it cannot be called.`],
    [/^subscripted value is not/, () => "This is not a list, so [] does not work on it."],
    [/^'(.+?)' is a private member/, (m) => `${m[1]} is private. In a class everything above public: is hidden from outside.`],
    [/^(?:call to (?:implicitly-)?deleted.*(?:unordered_|hash)|implicit instantiation of undefined template 'std::hash|.*__check_hash_requirements|.*the specified hash does not meet)/, () => "An unordered_map or unordered_set has no hash for this key type. Use map or set, or make the key a number or a string."],
    [/^call to (?:implicitly-)?deleted/, () => "This would copy something that cannot be copied."],
    [/^declaration of variable '(.+?)' with deduced type/, (m) => `auto needs a starting value to know the type of ${m[1]}.`],
    [/^constexpr variable '(.+?)' must be initialized by a constant/, (m) => `${m[1]} is constexpr, so its value must be known before the program runs. Use const or a plain variable.`],
    [/^static assertion failed/, (m, d) => (d.here ? "This static_assert is false." : "The standard library does not accept these types here.")],
    /* warnings */
    [/^variable '(.+?)' is (?:uninitialized|used uninitialized)/, (m) => `${m[1]} is used before it has a value.`],
    [/^using the result of an assignment as a condition/, () => "= stores a value. To compare, use ==."],
    [/^comparison of integers of different signs/, () => "One side can be negative and the other cannot (size() is unsigned). Write (int)v.size()."],
    [/^result of comparison of unsigned expression/, () => "An unsigned number is never below zero, so this test always gives the same answer."],
    [/^equality comparison result unused/, () => "== compares. To store a value, use =."],
    [/^(?:expression result unused|ignoring return value)/, () => "This line computes a value and throws it away."],
    [/^address of stack memory|^reference to stack memory/, () => "This returns the address of a local variable, which is gone once the function ends."],
    [/^all paths through this function will call itself/, () => "This function always calls itself, so it never ends. It needs a base case."],
    [/^(?:if|for|while|range-based for) (?:statement|loop) has empty body/, () => "A semicolon right after this line's ) ends it: the block below is not part of it."],
    [/^overflow in expression/, () => "This number is too large for an int. Write LL after one of the numbers."],
    [/^implicit conversion from '(.+?)' to '(.+?)' changes value/, (m) => `This value does not fit into ${short(m[2])}.`],
    [/^array index \S+ is/, () => "This index is outside the array."], [/^division by zero/, () => "Division by zero."],
  ];
  const plain = (d) => { for (const [re, f] of PLAIN) { const m = re.exec(d.msg); if (m) { const s = f(m, d); if (s) return s; } } return ""; };
  const QUIET = /-W(unused-(variable|parameter|function|but-set-variable|lambda-capture|private-field|local-typedef)|missing-field-initializers|missing-braces|unknown-pragmas|deprecated)/;
  /* one record per problem, placed in the player's own text where that is possible */
  const read = (log) => {
    const out = []; for (const l of log.split("\n")) { const m = /^(.*?):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/.exec(l) || /^()()()(fatal error|error|warning): (.*)$/.exec(l); if (!m) continue;
      const d = { file: m[1], line: +m[2] || null, col: +m[3] || null, sev: m[4].replace("fatal ", ""), msg: m[5], notes: [] }; if (d.sev === "note") { if (out.length) out[out.length - 1].notes.push(d); } else if (!/^too many errors/.test(d.msg)) out.push(d); }
    return out.filter((d) => !QUIET.test(d.msg)).map((d) => { const w = [d, ...d.notes].find((x) => mine(x.file) && (x === d || /instantiation|requested here|to match this/.test(x.msg))), at = w || { line: null, col: null };
      const msg = d.msg.replace(/ \[-W[^\]]*\]$/, ""); return { line: at.line, col: at.col, sev: d.sev, plain: plain({ msg: msg.replace(/'[^']*' \(aka ('[^']*')\)/g, "$1"), line: at.line, here: mine(d.file) }), msg: short(msg), own: !!w }; }).filter((d) => d.own || d.sev === "error");
  };
  const mine = (f) => f === "your code" || f === "snippet";
  const KNOWN = /^(algorithm|array|bit|bitset|cassert|cctype|cfloat|chrono|climits|cmath|cstdarg|cstddef|cstdint|cstdio|cstdlib|cstring|ctime|deque|functional|initializer_list|iomanip|ios|iosfwd|iostream|istream|iterator|limits|list|map|memory|new|numeric|optional|ostream|queue|set|sstream|stack|string|string_view|tuple|type_traits|unordered_map|unordered_set|utility|vector|bits\/stdc\+\+\.h|(assert|ctype|float|limits|math|stdarg|stddef|stdint|stdio|stdlib|string|time)\.h)$/;
  const old = new Map(); /* the last few programs: running the same text again needs no compiler */
  const stopped = { fatal: "stopped", stopped: true };

  Q.cpp = {
    runAll: (...a) => runAll(...a), /* for tools/runcode.mjs: one program, many inputs */
    mb: DISK ? 50 : 27, ready: false, keeps: false,
    boot(onState) {
      if (onState) { listeners.add(onState); if (Q.cpp.ready) tell(onState, { phase: "ready", done: 1, total: 1 }); }
      if (!booting) { const p = (booting = start()); p.catch(() => { if (booting === p) killCompiler(); }); }
      const drop = () => listeners.delete(onState); booting.then(drop, drop); return booting;
    },
    stop() { turn++; if (job) { const end = job; killRunner(); end(stopped); if (runtime) runner(); } },
    kill() { turn++; killRunner(); if (job) job(stopped); killCompiler(); },
    async compile(src, onState) {
      if (old.has(src)) return old.get(src);
      try { await Q.cpp.boot(); } catch (e) { return { ok: false, fatal: e.message || String(e), diags: [], ms: 0 }; }
      const extra = []; const text = src.replace(/^[ \t]*#[ \t]*include\b[ \t]*(?:[<"]([^>"\n]*)[>"])?.*$/gm, (all, h, at) => { if (!h || !KNOWN.test(h)) extra.push({ line: src.slice(src.indexOf('#line 1 "') + 1, at).split("\n").length - 1, col: 1, sev: "warning", plain: `The game does not have <${h || "that header"}>, so this line is skipped.`, msg: all.trim(), own: true }); return ""; }); /* everything is included already */
      const w = cw, slow = setTimeout(tell, 10000, onState, { phase: "slow" }), r = await ask({ src: text }, hot ? LIMIT.compile : LIMIT.first, "The compiler took too long and was stopped. Try again.", LIMIT.first); clearTimeout(slow);
      if (r.fatal) { if (w === cw && (Q.native || Q.cpp.keeps)) killCompiler(); return { ok: false, fatal: r.fatal, diags: [], ms: 0 }; } hot = true; /* what a failed compile leaves in memory goes with its worker; a new one starts from the files that are here already */
      const o = { ok: !r.code && !r.prog.missing.length, prog: r.prog, ms: r.ms, mb: r.mb, diags: [...read(r.log), ...extra] };
      if (r.prog) for (const f of r.prog.missing) { const n = demangle(f); o.diags.unshift({ line: null, col: null, sev: "error", plain: `${n} is declared, but its body is missing.`, msg: `undefined symbol: ${n}`, own: false }); }
      if (!o.ok && !o.diags.some((d) => d.sev === "error")) o.fatal = r.log.trim().split("\n")[0] || "The compiler stopped without saying why.";
      if (o.ok) { old.set(src, o); if (old.size > 8) old.delete(old.keys().next().value); } return o;
    },
    async run(prog, stdin = "", { ms = LIMIT.tests } = {}) { const r = await runAll(prog, [stdin], ms, true), x = r.rows[0]; if (r.tle) return { emit: [], out: r.sofar, stop: { kind: "tle", msg: `Still running after ${ms / 1000} seconds. Is there a loop that never ends?`, line: null }, ms }; if (!x) return { emit: [], out: "", stop: { kind: "crash", msg: r.fatal || "The program did not start.", line: null }, ms: 0, fatal: r.fatal, ...(r.stopped ? stopped : {}) }; return { ...x, emit: x.emit.map((s) => JSON.parse(s)) }; },
  };
  const demangle = (n) => { const m = /^_Z(N?)K?((?:\d+\w+)+)/.exec(n); if (!m) return n; const parts = []; let s = m[2]; for (let k; (k = /^(\d+)/.exec(s)); ) { parts.push(s.substr(k[1].length, +k[1])); s = s.slice(k[1].length + +k[1]); if (!m[1]) break; } return parts.join("::") || n; };

  /* what the diags say when the game itself could not call the player's function */
  const forGame = (diags, c, src) => {
    const H = Q.harness, name = H.fn(c), sig = c.kind === "class" ? `class ${name}` : c.sig, errs = diags.filter((d) => d.sev === "error"), own = errs.filter((d) => d.own); const rest = diags.filter((d) => d.sev !== "error" || d.own);
    if (own.length || !errs.length) return rest;
    const has = new RegExp(`\\b${name}\\b`).test(src), lost = c.kind === "class" && errs.map((d) => /no member named '(\w+)'/.exec(d.msg)).find(Boolean);
    const say = !has ? `I can't find ${name}. Keep the name the starter code gave you.` : lost ? `The class has no ${lost[1]}. The game needs: ${c.methods.find((m) => m.includes(lost[1])) || lost[1]}.` : /\bdeclared, but\b/.test(errs[0].plain) ? errs[0].plain : `The game could not call ${name}. It expects: ${sig}`;
    return [{ ...errs[0], line: null, col: null, plain: say }, ...rest];
  };
  const MARKS = { "-572662307": "memory that was already deleted", "-842150451": "memory that was never set" };
  const fault = (d) => (d.plain || d.msg) + (d.line && !/line \d/.test(d.plain) ? ` (line ${d.line})` : "");

  /* {pass, rows: [{i, ok, out, want, args, ops, err, line, ms, log, hidden, perf, note, tle}], fatal, diags, tle} */
  Q.runCode = async (c, src, onState) => {
    const H = Q.harness, my = ++turn, bad = (o) => ({ pass: false, rows: [], diags: [], tle: false, ...o });
    try {
      if (!Q.cpp.ready) try { await Q.cpp.boot(onState); } catch (e) { return bad({ fatal: e.message || String(e) }); } if (my !== turn) return bad(stopped);
      tell(onState, { phase: "compile" }); const p = await Q.cpp.compile(H.program(c, src), onState); if (my !== turn) return bad(stopped);
      const diags = forGame(p.diags, c, src); if (!p.ok) { const e = diags.find((d) => d.sev === "error"); return bad({ fatal: p.fatal || fault(e), line: e ? e.line : null, diags }); }
      const words = src.replace(/\/\/.*|\/\*[^]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")), main = words.search(/\bint\s+main\s*\(/); if (main >= 0) diags.push({ line: src.slice(0, main).split("\n").length, col: 1, sev: "warning", plain: "You don't need a main here: the game calls your function itself.", msg: "", own: true });
      tell(onState, { phase: "run" }); const tests = c.tests, r = await runAll(p.prog, tests.map((t) => H.input([t])), LIMIT.tests); if (my !== turn || r.stopped) return bad(stopped); if (r.fatal) return bad({ fatal: r.fatal, diags });
      const row = (x, t, want) => { let out, ms = x ? x.ms : 0, err = x && x.stop ? x.stop.msg : null; if (x && !err) { const l = x.emit[0]; if (l === undefined) err = "The program ended before it gave an answer. Is there an exit() in it?"; else { const j = JSON.parse(l); out = j.out; ms = j.ms; } } return { out, want, args: t.args, ops: t.ops, err, line: x && x.stop ? x.stop.line : null, ms, log: x ? x.out : "" }; };
      const rows = tests.map((t, i) => { const x = r.rows[i], o = { i, hidden: i >= 3, tle: !!r.tle && i === r.at, ...row(x, t, t.out) }; if (o.tle) o.log = r.sofar; if (!x) o.err = o.tle ? `Still running after ${LIMIT.tests / 1000} seconds. Is there a loop that never ends?` : "Not run, because an earlier test never finished."; o.ok = !o.err && H.same(o.out, t.out, c.cmp);
        if (!o.ok && !o.err) for (const k in MARKS) if (JSON.stringify(o.out).includes(k)) o.err = `The answer contains ${k}. That is the mark the game puts on ${MARKS[k]}.`; return o; });
      let pass = rows.every((x) => x.ok);
      if (pass && c.perf) { tell(onState, { phase: "perf" }); const made = c.perf.make(), t = c.kind === "class" ? made : { args: made }, q = await runAll(p.prog, [H.input([t])], LIMIT.perf); if (my !== turn || q.stopped) return bad(stopped);
        const o = { i: rows.length, perf: true, note: c.perf.note, hidden: true, tle: !!q.tle, ...row(q.rows[0], {}, c.perf.out) }; if (q.fatal) o.err = q.fatal; else if (q.rows[0] && q.rows[0].stop && q.rows[0].stop.deep) o.err = "The call stack overflowed. The recursion goes too deep for this input: use a loop or your own stack."; else if (q.tle) { o.err = "Right, but too slow for the large input."; o.ms = LIMIT.perf; } o.ok = !o.err && H.perfOk(c.perf, o.out, c.cmp); if (!o.ok && !o.err) o.err = "Wrong answer on the large input."; if (JSON.stringify(o.out || "").length > 200) o.out = undefined; rows.push(o); pass = o.ok; }
      return { pass, rows, fatal: null, diags, tle: rows.some((x) => x.tle) };
    } catch (e) { return bad({ fatal: String((e && e.message) || e) }); }
  };

  /* {out, err, line, diags, tle} */
  Q.runSnippet = async (code, onState) => {
    const my = ++turn, bad = (o) => ({ out: "", err: null, line: null, diags: [], ...o });
    try {
      if (!Q.cpp.ready) try { await Q.cpp.boot(onState); } catch (e) { return bad({ err: e.message || String(e), fatal: e.message || String(e) }); } if (my !== turn) return bad({ err: "stopped", ...stopped });
      tell(onState, { phase: "compile" }); const p = await Q.cpp.compile(Q.harness.snippet(code), onState); if (my !== turn) return bad({ err: "stopped", ...stopped });
      if (!p.ok) { const e = p.diags.find((d) => d.sev === "error" && d.own) || p.diags.find((d) => d.sev === "error"); return bad({ err: p.fatal || fault(e), fatal: p.fatal || null, line: e ? e.line : null, diags: p.diags }); }
      tell(onState, { phase: "run" }); const r = await Q.cpp.run(p.prog); if (my !== turn || r.stopped) return bad({ err: "stopped", ...stopped });
      return { out: r.out, fatal: r.fatal || null, err: r.stop ? r.stop.msg : null, line: r.stop ? r.stop.line : null, diags: p.diags, tle: !!r.stop && r.stop.kind === "tle" };
    } catch (e) { return bad({ err: String((e && e.message) || e) }); }
  };
})();
