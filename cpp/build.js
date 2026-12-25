/* Quack the Code: turns the browsercc npm package (Clang and wasm-ld as WebAssembly) into what the game needs:
     quack.pch      cpp/quack.hpp with all standard headers, already parsed
     runtime.wasm   libc++, libc and cpp/runtime.cpp, linked once; every compiled program borrows its functions
   Used by tools/get-cpp.sh (node) and, when the page carries no cpp/dist/, by js/cpp.js inside a worker.
   Written as one self-contained function, because js/cpp.js hands its source text to the worker. */
(function (root) {
  const cppBuild = async function ({ Clang, LLD, clang, pages, lld, tar, hpp, runtime, step = () => {} }) {
    /* the same options for the header, the runtime and the player's code: Clang refuses a header made with other ones */
    const base = ["-cc1", "-triple", "wasm32-unknown-wasi", "-disable-free", "-clear-ast-before-backend", "-disable-llvm-verifier", "-discard-value-names", "-mrelocation-model", "static", "-mframe-pointer=none", "-ffp-contract=on", "-fno-rounding-math",
      "-mconstructor-aliases", "-target-cpu", "generic", "-fvisibility=hidden", "-resource-dir", "lib/clang/20", "-std=c++20", "-fdeprecated-macro", "-fgnuc-version=4.2.1", "-fno-implicit-modules", "-fskip-odr-check-in-gmf"];
    const dirs = ["/include/wasm32-wasi/c++/v1", "/include/c++/v1", "lib/clang/20/include", "/include/wasm32-wasi", "/include"].flatMap((d) => ["-internal-isystem", d]);
    const san = "alignment,array-bounds,bool,enum,integer-divide-by-zero,null,return,shift-base,shift-exponent,signed-integer-overflow,unreachable";
    const player = [...base, "-O1", "-fno-finite-loops", "-debug-info-kind=line-tables-only", "-dwarf-version=4", "-debugger-tuning=gdb", "-fsanitize=" + san, "-fsanitize-merge=" + san, "-fno-sanitize-memory-param-retval", "-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_EXTENSIVE"];

    const files = new Map(), text = new TextDecoder(), str = (a, n) => text.decode(tar.subarray(a, a + n)).split("\0")[0];
    for (let at = 0; at + 512 <= tar.length && tar[at]; ) { const name = str(at, 100), size = parseInt(str(at + 124, 12).trim(), 8) || 0; if (!name.endsWith("/")) files.set(name, tar.subarray(at + 512, at + 512 + size)); at += 512 + Math.ceil(size / 512) * 512; }

    /* libc++ says "out of bounds"; a learner also wants to know which index and how many elements there were */
    const V = "include/c++/v1/", edit = (name, f) => { const a = text.decode(files.get(V + name)), b = f(a); if (a === b) throw new Error("libc++ has changed: cannot patch " + name); files.set(V + name, new TextEncoder().encode("// Changed by Quack the Code, 2026. See NOTICE.txt.\n" + b)); };
    const index = (what, i, n, op = "<") => `(__builtin_expect(${i} ${op} ${n}, 1) ? (void)0 : __quack_index("${what}", (long)(${i}), (unsigned long)(${n})))`;
    edit("__assertion_handler", (s) => s.replace(/#if _LIBCPP_HARDENING_MODE == [\s\S]*#endif \/\/ _LIBCPP_HARDENING_MODE == _LIBCPP_HARDENING_MODE_DEBUG/, `extern "C" {
__attribute__((import_module("quack"), import_name("check"), noreturn, cold)) void __quack_check(const char*);
__attribute__((import_module("quack"), import_name("index"), noreturn, cold)) void __quack_index(const char*, long, unsigned long);
}
#define _LIBCPP_ASSERTION_HANDLER(message) __quack_check(message)`));
    edit("__assert", (s) => s.replace(/_LIBCPP_ASSERTION_HANDLER\(__FILE__[\s\S]*?message "\\n"\)/, "_LIBCPP_ASSERTION_HANDLER(message)"));
    edit("vector", (s) => s.replace(/_LIBCPP_ASSERT_VALID_ELEMENT_ACCESS\(__n < size\(\), "vector\[\] index out of bounds"\)/g, index("vector", "__n", "size()")).replace("operator[](size_type __n) { return __make_ref(__n); }", `operator[](size_type __n) { ${index("vector", "__n", "size()")}; return __make_ref(__n); }`).replace(/(const_reference operator\[\]\(size_type __n\) const \{\n)(\s*return __make_ref)/, `$1    ${index("vector", "__n", "size()")};\n$2`));
    edit("string", (s) => s.replace(/_LIBCPP_ASSERT_VALID_ELEMENT_ACCESS\(__pos <= size\(\), "string index out of bounds"\)/g, index("string", "__pos", "size()", "<=")));
    edit("string_view", (s) => s.replace(/_LIBCPP_ASSERT_VALID_ELEMENT_ACCESS\(__pos < size\(\), "string_view\[\] index out of bounds"\)/, index("string_view", "__pos", "size()")));
    edit("deque", (s) => s.replace(/_LIBCPP_ASSERT_VALID_ELEMENT_ACCESS\(__i < size\(\), "deque::operator\[\] index out of bounds"\)/g, index("deque", "__i", "size()")));
    edit("array", (s) => s.replace(/_LIBCPP_ASSERT_VALID_ELEMENT_ACCESS\(__n < _Size, "[^"]*"\)/g, index("array", "__n", "_Size")));
    edit("bitset", (s) => s.replace(/(operator\[\]\(size_t __p\) (?:const )?\{ return )base::__make_ref\(__p\)/g, `$1${index("bitset", "__p", "_Size")}, base::__make_ref(__p)`));

    const boot = async (make, mod, name, out) => make({ thisProgram: name, print: (s) => out.push(s), printErr: (s) => out.push(s), instantiateWasm: (imports, ok) => { if (mod === clang) imports.q = { m: new WebAssembly.Memory({ initial: pages[0], maximum: pages[1] }) }; const i = new WebAssembly.Instance(mod, imports); ok(i, mod); return i.exports; } });
    const put = (m, name, data) => { const d = name.slice(0, name.lastIndexOf("/")); if (d) m.FS.mkdirTree(d); m.FS.writeFile(name, data); };
    const cc = async (args, name, src, out) => { const log = [], m = await boot(Clang, clang, "clang++", log); for (const [n, d] of files) if (/include\//.test(n)) put(m, n, d); put(m, "/quack.hpp", hpp); if (name !== "/quack.hpp") put(m, name, src); if (m.callMain([...args, "-o", out, name])) throw new Error(name + " does not compile:\n" + log.join("\n")); return m.FS.readFile(out); };

    step("header");
    const pch = await cc([...player, ...dirs, "-fmodules-embed-all-files", "-fno-pch-timestamp", "-emit-pch", "-x", "c++-header"], "/quack.hpp", hpp, "/quack.pch");
    step("runtime");
    const obj = await cc([...base, ...dirs, "-O2", "-emit-obj", "-x", "c++"], "/runtime.cpp", runtime, "/runtime.o");
    const log = [], m = await boot(LLD, lld, "wasm-ld", log), L = "/lib/wasm32-wasi/"; for (const [n, d] of files) if (/^lib\/.*\.[ao]$/.test(n)) put(m, n, d); put(m, "/runtime.o", obj);
    if (m.callMain(["-m", "wasm32", L + "crt1-reactor.o", "/runtime.o", "--whole-archive", L + "libc++.a", L + "libc++abi.a", L + "libc.a", "--no-whole-archive", "lib/clang/20/lib/wasm32-unknown-wasi/libclang_rt.builtins.a", "--entry=_initialize", "--export-all", "--export-table", "--growable-table", "--export=__stack_pointer",
      "--stack-first", "-z", "stack-size=8388608", "--max-memory=536870912", "--strip-all", "-o", "/runtime.wasm"])) throw new Error("the runtime does not link:\n" + log.join("\n"));
    return { pch, runtime: m.FS.readFile("/runtime.wasm"), args: [...player, "-ferror-limit", "20", "-Wall", "-Wextra", "-Wsign-compare", "-Wconditional-uninitialized", "-fno-caret-diagnostics"] };
  };
  /* Clang's JavaScript half is an ES module; the worker wants a plain script */
  const glue = (s) => s.replace(/import\.meta\.url/g, "self.location.href").replace(/await import\("module"\)/g, "null").replace(/export default Module;?\s*$/, "self.Clang = Module;");
  /* Clang starts afresh for every compile and wants some 140 MB each time. With this change it takes a memory from outside,
     so the worker can wipe one and use it again instead of waiting for the garbage collector. wasm.memory = [first, most] pages */
  const share = (b) => {
    let at = 8, imp, mem; const u = () => { let r = 0, s = 0, x; do { x = b[at++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; }, leb = (n) => { const o = []; do { const x = n % 128; n = Math.floor(n / 128); o.push(n ? x | 128 : x); } while (n); return o; };
    while (at < b.length && !mem) { const from = at, id = b[at++], size = u(), body = at; if (id === 2) imp = { from, body, end: body + size }; if (id === 5) mem = { from, body, end: body + size }; at = body + size; }
    at = imp.body; const count = u(), rest = at, limits = b.subarray(mem.body + 1, mem.end), entry = [1, 113, 1, 109, 2, ...limits], head = leb(count + 1), body = [...head, ...entry], size = body.length + imp.end - rest;
    at = mem.body + 1; const max = u() & 1, pages = [u(), max ? u() : undefined], parts = [b.subarray(0, imp.from), [2, ...leb(size)], body, b.subarray(rest, imp.end), b.subarray(imp.end, mem.from), b.subarray(mem.end)], out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let to = 0; for (const p of parts) { out.set(p, to); to += p.length; }
    return { wasm: out, pages };
  };
  if (typeof module !== "undefined") module.exports = { cppBuild, glue, share }; else Object.assign((root.Q = root.Q || {}), { cppBuild, cppGlue: glue, cppShare: share });
})(typeof window !== "undefined" ? window : globalThis);
