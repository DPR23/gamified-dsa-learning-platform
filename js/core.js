/* Core: saved state, sound, text helpers, C++ highlighting and values, the code editor. */
(function () {
  const Q = window.Q;
  const $ = (Q.$ = (s, r = document) => r.querySelector(s));
  Q.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  Q.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Q.seed = () => (Math.random() * 2 ** 31) | 0;
  Q.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  Q.today = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  Q.calm = () => S.set.calm || matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- state ---------- */
  const KEY = "quack-save-v1";
  const fresh = () => ({ v: 1, e: 0, t: 0, intro: 0, tips: {}, xp: 0, crumbs: 0, spent: 0, stars: {}, bugs: {}, hats: [], hat: null, colors: ["yellow"], color: "yellow",
    sec: 0, days: {}, rsec: {}, streak: { d: "", n: 0, best: 0 }, miss: {}, seen: {}, acc: {}, arcade: {}, daily: { d: "", n: 0 }, quests: null, ach: {}, side: {}, code: {}, perfect: {},
    set: { sfx: 1, music: 0, calm: 0, relaxed: 0, roam: 0 } });
  let S = fresh(), mine = null; /* mine: the text this tab last read or wrote */
  try { mine = localStorage.getItem(KEY); const j = JSON.parse(mine || "null"); if (j && j.v === 1) S = fill(j); } catch (e) {}
  /* a save can come from a paste or an older game, so every field is brought back to its own kind */
  function fill(j) {
    const f = fresh(), r = { ...f, ...j };
    const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x), id = (x) => typeof x === "string" && /^[\w-]{1,30}$/.test(x) && !(x in {}) /* "constructor" is no hat */, day = (x) => (typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) ? x : "");
    const num = (x) => { x = typeof x === "object" ? 0 : +x; return Number.isFinite(x) && x > 0 ? x : 0; };
    const each = (o, fn) => { const out = {}; if (obj(o)) for (const k of Object.keys(o)) { const v = fn(o[k], k); if (v !== undefined) out[k] = v; } return out; };
    for (const k in f) if (typeof f[k] === "number") r[k] = num(r[k]); else if (Array.isArray(f[k])) r[k] = Array.isArray(r[k]) ? r[k].filter(id) : f[k];
    for (const k of ["stars", "bugs", "days", "rsec", "arcade", "side", "ach", "perfect", "seen", "tips", "tries"]) if (k in r) r[k] = each(r[k], num);
    r.v = 1; r.set = { ...f.set, ...each(r.set, num) }; if (!r.colors.length) r.colors = ["yellow"]; if (!id(r.hat)) r.hat = null; if (!id(r.color)) r.color = "yellow";
    const st = obj(r.streak) ? r.streak : {}, dl = obj(r.daily) ? r.daily : {}; r.streak = { d: day(st.d), n: num(st.n), best: num(st.best) }; r.daily = { d: day(dl.d), n: num(dl.n) };
    r.miss = each(r.miss, (m, k) => (obj(m) && /^\d+\.\d+$/.test(k) && day(m.d) ? { b: num(m.b), d: m.d } : undefined));
    r.acc = each(r.acc, (a) => (obj(a) ? { r: num(a.r), w: num(a.w) } : undefined));
    r.code = each(r.code, (c) => (typeof c === "string" ? c : undefined)); /* "17.cpp" is today's code. "17.py" and "17.js" are from before the game spoke C++: kept, not used */
    if ("letters" in r) r.letters = num(r.letters); if ("bottle" in r) r.bottle = day(r.bottle);
    if ("gold" in r) r.gold = obj(r.gold) ? { d: day(r.gold.d), c: num(r.gold.c) } : {};
    if ("charms" in r) { const c = obj(r.charms) ? r.charms : {}; r.charms = { own: Array.isArray(c.own) ? c.own.filter(id) : [], on: id(c.on) ? c.on : null }; }
    const q = r.quests; r.quests = obj(q) && day(q.d) && Array.isArray(q.list) && q.list.length && q.list.every((x) => obj(x) && Number.isInteger(x.i) && x.i >= 0 && x.i < 8) ? { d: q.d, list: q.list.map((x) => ({ i: x.i, have: num(x.have), done: num(x.done) })) } : null;
    return r;
  }
  Object.defineProperty(Q, "S", { get: () => S });
  const maxObj = (a, b) => { const o = { ...a }; for (const k in b) o[k] = Math.max(+o[k] || 0, +b[k] || 0); return o; };
  Q.merge = (a, b) => { // a wins on taste, both keep all progress
    if ((a.e || 0) !== (b.e || 0)) return fill((a.e || 0) > (b.e || 0) ? a : b); /* one side was reset or loaded later: it wins whole */ const A = a.xp !== b.xp ? a.xp > b.xp : a.t >= b.t, n = A ? a : b, o = A ? b : a, r = fill({ ...o, ...n });
    r.stars = { ...a.stars }; for (const k in b.stars) r.stars[k] = (r.stars[k] || 0) | b.stars[k];
    for (const k of ["bugs", "days", "rsec", "arcade", "side", "ach", "perfect", "seen", "tips"]) r[k] = maxObj(a[k] || {}, b[k] || {});
    r.xp = Math.max(a.xp, b.xp); r.spent = Math.max(a.spent, b.spent); r.crumbs = Math.max(0, Math.max(a.crumbs + a.spent, b.crumbs + b.spent) - r.spent); r.sec = Math.max(a.sec, b.sec); r.hats = [...new Set([...a.hats, ...b.hats])]; r.colors = [...new Set([...a.colors, ...b.colors])];
    r.code = { ...o.code, ...n.code }; r.streak = { ...n.streak, best: Math.max(a.streak.best, b.streak.best) }; return r; };
  let db = null, docRef = null, codeRefs = null, dirty = 0, busy = false;
  Q.saveState = "local";
  const cloudCopy = () => { const c = JSON.parse(JSON.stringify(S)); delete c.code; return c; };
  async function push() { if (!docRef || busy || !dirty) return; busy = true; const at = dirty; try { await docRef.set(cloudCopy()); if (dirty === at) dirty = 0; Q.saveState = "cloud"; } catch (e) { if (Q.saveState === "cloud") Q.saveState = "local"; } busy = false; }
  /* Another tab may have saved since we last looked: take its progress in before writing over it. S keeps its identity, because views hold on to it. */
  const adopt = (m) => { for (const k in S) if (!(k in m)) delete S[k]; Object.assign(S, m); };
  const write = () => {
    try {
      const cur = localStorage.getItem(KEY); if (cur && cur !== mine) { let j = null; try { j = JSON.parse(cur); } catch (e) {} if (j && j.v === 1) adopt(Q.merge(S, fill(j))); }
      const txt = JSON.stringify(S); localStorage.setItem(KEY, txt); mine = txt; if (Q.saveState === "none") Q.saveState = "local";
    } catch (e) { if (Q.saveState === "cloud") return; if (Q.saveState !== "none" && Q.toast) Q.toast("<span><b>This browser won't save the game</b>Copy your save from the log before you close the page.</span>"); Q.saveState = "none"; }
  };
  Q.save = (now) => { S.t = Date.now(); dirty = S.t; write(); if (now) push(); };
  /* typing is saved a moment after the last key, and at once when the page closes */
  let late = null; const now = () => { const l = late; late = null; if (l) { clearTimeout(l.t); l.f(); } };
  Q.soon = (key, f) => { if (late && late.key !== key) now(); if (late) clearTimeout(late.t); late = { key, f, t: setTimeout(now, 700) }; };
  Q.flush = () => { now(); write(); push(); };
  addEventListener("storage", (e) => { if (e.key !== KEY || !e.newValue) return; try { const j = JSON.parse(e.newValue); if (j && j.v === 1) { adopt(Q.merge(S, fill(j))); mine = e.newValue; Q.hud && Q.hud(); } } catch (x) {} });
  setInterval(push, 6000);
  /* the player's code, one entry per level ("17.cpp"), plus "pad.cpp" for the scratch pad */
  Q.saveCode = (n, src) => { const k = n + ".cpp"; if (S.code[k] === src) return; S.code[k] = src; Q.save(); if (codeRefs) codeRefs.doc("code-" + n + "-cpp").set({ src }).catch(() => {}); };
  Q.loadCode = async (n) => { const k = n + ".cpp"; if (S.code[k]) return S.code[k]; if (codeRefs) try { const s = await Promise.race([codeRefs.doc("code-" + n + "-cpp").get(), Q.wait(2500)]); if (s && s.exists) return (S.code[k] = String(s.data().src)); } catch (e) {} return null; };
  Q.connect = () => {};
  /*web-only*/
  Q.connect = async (onMerged) => { // cloud save, when the page runs somewhere that offers it
    try { if (!window.claude || !claude.use) return; const [d, u] = await Promise.all([claude.use("db"), claude.use("user")]); if (!d || !u) return; const id = await u.id(); if (!id) return;
      codeRefs = d.collection("data/users/" + id); const ref = codeRefs.doc("save"); let snap = await ref.get(); if (snap.metadata && snap.metadata.fromCache && !snap.exists) { await Q.wait(3000); snap = await ref.get(); if (snap.metadata && snap.metadata.fromCache && !snap.exists) return; }
      if (snap.exists) { const c = JSON.parse(JSON.stringify(snap.data())); if (c && c.v === 1) { const before = JSON.stringify(S); adopt(Q.merge(S, fill(c))); write(); if (JSON.stringify(S) !== before && onMerged) onMerged(); } }
      docRef = ref; Q.saveState = "cloud"; if (S.xp || S.intro) { dirty = 1; push(); } } catch (e) { console.warn("Cloud save unavailable", e); } };
  /*end-web-only*/
  Q.exportSave = () => { const c = cloudCopy(); c.code = S.code; return btoa(unescape(encodeURIComponent(JSON.stringify(c)))); };
  Q.importSave = (txt) => { const j = JSON.parse(decodeURIComponent(escape(atob(txt.trim())))); if (!j || j.v !== 1 || typeof j.stars !== "object") throw new Error("bad"); S = fill(j); S.e = Date.now(); Q.save(true); };
  Q.resetSave = () => { S = fresh(); S.e = Date.now(); Q.save(true); };
  Q.setSave = (s) => { S = fill(s); Q.save(); };

  /* ---------- progress rules ---------- */
  Q.ST = { battle: 1, drill: 2, code: 4, learn: 8 };
  Q.has = (n, what) => !!((S.stars[n] || 0) & Q.ST[what]);
  Q.starCount = (n) => ["battle", "drill", "code"].filter((k) => Q.has(n, k)).length;
  Q.starMax = (n) => (n % 10 === 0 ? 2 : 3);
  Q.totalStars = () => Object.keys(S.stars).reduce((s, n) => s + Q.starCount(+n), 0);
  Q.regionOpen = (r) => r === 1 || !!S.set.roam || Q.has((r - 1) * 10, "battle");
  Q.open = (n) => { const r = Math.ceil(n / 10); if (!Q.regionOpen(r)) return false; if (S.set.roam || n % 10 === 0 || n % 10 === 1) return true; return Q.has(n - 1, "battle") || Q.has(n, "battle"); };
  Q.current = () => { for (let n = 1; n <= 100; n++) if (!Q.has(n, "battle")) return n; return 100; };
  Q.ranks = [["Egg", 0], ["Hatchling", 80], ["Duckling", 260], ["Puddle Intern", 620], ["Junior Paddler", 1200], ["Paddler", 2200], ["Senior Paddler", 3600], ["Staff Duck", 5400], ["Principal Duck", 7600], ["River Architect", 10200], ["Distinguished Duck", 13200], ["The Rubber Duck", 16500]];
  Q.rank = (xp = S.xp) => { let i = 0; while (i + 1 < Q.ranks.length && xp >= Q.ranks[i + 1][1]) i++; const a = Q.ranks[i][1], b = i + 1 < Q.ranks.length ? Q.ranks[i + 1][1] : a; return { i, name: Q.ranks[i][0], from: a, to: b, p: b > a ? (xp - a) / (b - a) : 1 }; };
  Q.hearts = () => 5 + Math.min(3, Math.floor(Q.rank().i / 3));
  Q.gain = (xp, crumbs) => { const a = Q.rank().i; S.xp += xp; S.crumbs += crumbs; Q.touchDay(); Q.save(true); Q.hud && Q.hud(); const b = Q.rank(); if (b.i > a) Q.onRank && Q.onRank(b); };
  Q.touchDay = () => { const t = Q.today(); if (S.streak.d === t || S.streak.d === Q.today(1)) return; /* dated tomorrow: the clock went back, or a flight west */ S.streak.n = S.streak.d === Q.today(-1) ? S.streak.n + 1 : 1; S.streak.d = t; S.streak.best = Math.max(S.streak.best, S.streak.n); };
  Q.liveStreak = () => ([Q.today(), Q.today(-1), Q.today(1)].includes(S.streak.d) ? S.streak.n : 0);
  /* spaced repetition for missed questions: box 0..4 -> due in 0, 1, 3, 7 days, then retired */
  const GAP = [0, 1, 3, 7];
  Q.record = (qid, n, ok) => { const r = Math.ceil(n / 10), a = (S.acc[r] = S.acc[r] || { r: 0, w: 0 }); ok ? a.r++ : a.w++; if (!qid) return; S.seen[qid] = 1; const m = S.miss[qid]; if (!ok) S.miss[qid] = { b: 0, d: Q.today() }; else if (m) { m.b++; if (m.b >= GAP.length) delete S.miss[qid]; else m.d = Q.today(GAP[m.b]); } };
  Q.due = () => Object.entries(S.miss).filter(([, m]) => m.d <= Q.today()).map(([k]) => k);
  Q.byId = (qid) => { const [n, i] = qid.split("."); const L = Q.content[n]; return L && L.questions[i]; };

  /* active play time, for the 100-hour clock */
  let last = Date.now(); for (const e of ["pointerdown", "keydown", "scroll", "input"]) addEventListener(e, () => (last = Date.now()), { passive: true, capture: true });
  Q.where = 1; setInterval(() => { if (document.hidden || Date.now() - last > 120000) return; S.sec += 5; const d = Q.today(); S.days[d] = (S.days[d] || 0) + 5; S.rsec[Q.where] = (S.rsec[Q.where] || 0) + 5; if (S.sec % 30 === 0) Q.save(); }, 5000);
  Q.hm = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };

  /* ---------- sound: everything is synthesised ---------- */
  let ac, master, mus; const A = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = 0.16; mus.connect(master); } if (ac.state !== "running") ac.resume(); /* iOS also knows "interrupted", after a call */ return ac; };
  const tone = (f, t0, d, o = {}) => { const c = ac, g = c.createGain(), s = c.createOscillator(); s.type = o.type || "triangle"; s.frequency.setValueAtTime(f, t0); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t0 + d * (o.at || 1)); if (o.back) s.frequency.exponentialRampToValueAtTime(o.back, t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(o.v || 0.4, t0 + (o.a || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(g); g.connect(o.out || master); s.start(t0); s.stop(t0 + d + 0.02); };
  const noise = (t0, d, f, v = 0.4, type = "lowpass") => { const c = ac, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; l.type = type; l.frequency.value = f; g.gain.value = v; s.connect(l); l.connect(g); g.connect(master); s.start(t0); };
  const SFX = {
    tap: (t) => tone(520, t, 0.06, { v: 0.15 }), good: (t, k = 0) => { const b = 523 * 2 ** (Math.min(k, 9) / 12); tone(b, t, 0.12, { v: 0.3 }); tone(b * 1.5, t + 0.07, 0.18, { v: 0.3 }); }, bad: (t) => { tone(220, t, 0.25, { type: "square", to: 110, v: 0.16 }); },
    quack: (t) => { tone(620, t, 0.2, { type: "sawtooth", to: 980, at: 0.4, back: 420, v: 0.2 }); tone(1240, t, 0.18, { to: 1900, at: 0.4, back: 800, v: 0.12 }); }, squeak: (t) => tone(900, t, 0.16, { type: "sine", to: 1700, at: 0.5, back: 1100, v: 0.35 }),
    hit: (t) => { noise(t, 0.16, 900, 0.7); tone(180, t, 0.16, { to: 60, v: 0.6, type: "sine" }); }, big: (t) => { noise(t, 0.4, 600, 0.9); tone(140, t, 0.4, { to: 36, v: 0.9, type: "sine" }); tone(700, t, 0.2, { to: 1600, v: 0.2 }); }, hurt: (t) => { noise(t, 0.2, 400, 0.6); tone(420, t, 0.3, { type: "sawtooth", to: 140, v: 0.2 }); },
    splash: (t) => { noise(t, 0.35, 2400, 0.35, "bandpass"); tone(300, t, 0.2, { to: 700, v: 0.15, type: "sine" }); }, feather: (t) => tone(1400, t, 0.12, { type: "sine", to: 2100, v: 0.12 }), crumb: (t) => { tone(988, t, 0.08, { type: "square", v: 0.1 }); tone(1319, t + 0.07, 0.16, { type: "square", v: 0.1 }); }, shield: (t) => tone(330, t, 0.35, { type: "sine", to: 880, v: 0.25 }),
    win: (t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.24, { v: 0.32 })), lose: (t) => [440, 392, 349, 262].forEach((f, i) => tone(f, t + i * 0.18, 0.3, { v: 0.28 })), rank: (t) => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, t + i * 0.09, 0.4, { v: 0.25 }); tone(f / 2, t + i * 0.09, 0.4, { v: 0.15, type: "sine" }); }), tick: (t) => tone(1800, t, 0.03, { v: 0.12, type: "square" }), star: (t) => { tone(1047, t, 0.12, { v: 0.25 }); tone(1568, t + 0.08, 0.3, { v: 0.25 }); },
  };
  Q.sfx = (n, k) => { if (!S.set.sfx || !A()) return; try { SFX[n](ac.currentTime + 0.005, k); } catch (e) {} };
  let mt = null, step = 0, next = 0, tune = null; const SC = [0, 2, 4, 7, 9, 12, 14, 16];
  Q.music = (r, boss) => { const key = r + (boss ? "b" : ""); if (!S.set.music) { clearInterval(mt); mt = null; tune = null; return; } if (!A()) return; if (tune === key && mt) return; tune = key; const R = Q.rng(r * 97 + (boss ? 5 : 0)), root = [262, 294, 330, 247, 220, 196, 262, 233, 247, 175][r - 1], bpm = boss ? 148 : 92 + (r % 3) * 8; const mel = Array.from({ length: 32 }, (_, i) => (R.bool(i % 4 === 0 ? 0.85 : 0.42) ? R.pick(SC) : null)), bass = [0, 0, -5, -3].map((x) => (boss ? x - 2 : x)); const sp = 60 / bpm / 2; clearInterval(mt); next = ac.currentTime + 0.08; step = 0; mt = setInterval(() => { if (document.hidden) { next = ac.currentTime + 0.1; return; } while (next < ac.currentTime + 0.25) { const b = bass[Math.floor(step / 8) % 4]; if (step % 4 === 0) tone((root / 2) * 2 ** (b / 12), next, sp * 3, { type: "sine", v: 0.5, out: mus }); const m = mel[step % 32]; if (m !== null) tone(root * 2 ** (((boss ? m - (m === 4 ? 1 : 0) : m) + b * 0) / 12), next, sp * 1.7, { type: boss ? "square" : "triangle", v: boss ? 0.16 : 0.35, out: mus }); if (boss && step % 2 === 0) tone(root / 4, next, 0.06, { type: "square", v: 0.25, out: mus }); step++; next += sp; } }, 90); };

  /* ---------- text ---------- */
  const esc = Q.esc;
  const inline = (Q.inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => (p[0] === "`" && p.length > 2 ? `<code>${p.slice(1, -1).replace(/-&gt;/g, '<span class="nb">-&gt;</span>')}</code>` : p.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"))).join(""));
  Q.md = (s) => String(s || "").trim().split(/\n\s*\n/).map((b) => { const L = b.split("\n"); let out = "", ul = []; const flush = () => { if (ul.length) out += `<ul>${ul.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`; ul = []; }; let par = []; const fp = () => { if (par.length) out += `<p>${inline(par.join(" "))}</p>`; par = []; }; L.forEach((l) => { if (/^\s*[-*] /.test(l)) { fp(); ul.push(l.replace(/^\s*[-*] /, "")); } else { flush(); par.push(l); } }); fp(); flush(); return out; }).join("");
  /* ---------- C++: tokens and colours ---------- */
  const words = (s) => new Set(s.split(" "));
  const KEYW = words("if else for while do switch case default break continue return goto new delete const constexpr consteval constinit static inline extern mutable volatile struct class enum union namespace using typedef template typename concept requires public private protected virtual override final explicit friend operator this nullptr true false sizeof alignof decltype auto static_cast dynamic_cast const_cast reinterpret_cast noexcept static_assert and or not throw try catch");
  const TYPES = words("int long short unsigned signed char bool float double void wchar_t size_t ptrdiff_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t string string_view vector unordered_map unordered_set unordered_multimap unordered_multiset multimap multiset priority_queue forward_list tuple optional variant ostream istream stringstream istringstream ostringstream unique_ptr shared_ptr weak_ptr numeric_limits initializer_list iterator const_iterator");
  const MAYBE = words("map set list stack queue deque array pair function bitset less greater hash span"); /* also popular variable names: a type only when used like one */
  /* 1 comment, 2 string or char, 4 #directive, 5 number, 6 name (7: a call follows) */
  const LEX = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|(\bR"([^()\\\s"]{0,16})\([\s\S]*?\)\3"|"(?:\\.|[^"\\\n])*"?|'(?:\\[^\n][^'\n]{0,8}|[^'\\\n])?')|(^[ \t]*#[ \t]*\w*(?:[ \t]*<[^>\n]*>)?)|(\.?\d(?:[eEpP][+-]|'?[\w.])*)|([A-Za-z_]\w*)(?=\s*(\()?)/gm;
  const kind = (src, m) => {
    if (m[1]) return "tc"; if (m[2]) return "ts"; if (m[4]) return "tp"; if (m[5]) return "tn";
    const w = m[0], at = m.index, member = src[at - 1] === "." || (src[at - 1] === ">" && src[at - 2] === "-"), rest = src.slice(at + w.length, at + w.length + 40);
    if (!member) { if (KEYW.has(w)) return "tk"; if (TYPES.has(w) || (MAYBE.has(w) && /^(<|::|\s*[&*]?\s+[A-Za-z_]\w*\s*[;,(){=])/.test(rest)) || /^([A-Z]\w*[a-z]\w*|T|U)$/.test(w)) return "ty"; if (/^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(w)) return "tn"; }
    return m[7] ? "tf" : "";
  };
  /* Colours for C++ source. No span ever crosses a line end, so the result can be split into lines. */
  Q.hl = (src) => {
    src = String(src); let o = "", i = 0, m; LEX.lastIndex = 0;
    while ((m = LEX.exec(src))) { const t = m[0]; if (!t) { LEX.lastIndex++; continue; } o += esc(src.slice(i, m.index)); i = m.index + t.length; const c = kind(src, m); o += c ? t.split("\n").map((l) => (l ? `<span class="${c}">${esc(l)}</span>` : "")).join("\n") : esc(t); LEX.lastIndex = i; }
    return o + esc(src.slice(i));
  };
  /* a code box; `out` is what the code prints. Content that is still in the old two-language shape has no C++ yet, so there is nothing to show. */
  Q.wide = (code) => Math.max(24, ...String(code).split("\n").map((l) => l.length)); /* longest line: css/code.css fits the letters to it on phones */
  /* one block per line; --in is its own indent, so a line that wraps on a phone hangs under itself */
  Q.indent = (l) => /^ */.exec(l)[0].length;
  Q.lines = (code) => { const raw = String(code).split("\n"); return Q.hl(code).split("\n").map((l, i) => `<span class="ln" style="--in:${Q.indent(raw[i] || "")}">${l || " "}</span>`).join(""); };
  Q.codeBlock = (code, out) => (typeof code !== "string" ? "" : `<div class="codebox" style="--ch:${Q.wide(code)}"><pre>${Q.lines(code)}</pre>${out ? `<div class="prints"><b>Prints</b><pre>${esc(out)}</pre></div>` : ""}</div>`);

  /* ---------- C++: values as the player would write them ---------- */
  const cut = (s) => { const out = []; let d = 0, cur = ""; for (const ch of s) { if ("<(".includes(ch)) d++; if (">)".includes(ch)) d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } if (cur.trim()) out.push(cur); return out.map((x) => x.trim()); };
  const plainType = (t) => String(t || "").replace(/\bconst\b|&/g, "").trim();
  const param = (p) => { const m = /^(.*?)([A-Za-z_]\w*)$/.exec(p.replace(/\s*=.*$/, "").trim()); return m && m[1].trim() ? { type: plainType(m[1]), name: m[2] } : { type: plainType(p), name: "" }; };
  const sigs = new Map();
  /* "vector<int> f(vector<int>& a, int k)" -> { ret, name, params: [{ type, name }] } */
  Q.sig = (s) => { s = String(s || ""); if (!sigs.has(s)) { const m = /^\s*(.*?)([A-Za-z_]\w*)\s*\((.*)\)\s*(?:const)?\s*$/.exec(s.replace(/\s+/g, " ")); sigs.set(s, m ? { ret: plainType(m[1]), name: m[2], params: cut(m[3]).map(param) } : { ret: "", name: "", params: [] }); } return sigs.get(s); };
  const quote = (s, q) => q + String(s).replace(/[\\\n\t\r\0]/g, (c) => ({ "\\": "\\\\", "\n": "\\n", "\t": "\\t", "\r": "\\r", "\0": "\\0" })[c]).replaceAll(q, "\\" + q) + q;
  /* long lists are cut between values and say how long they are */
  const list = (v, one, a, b, sep = ", ", max = 150) => { let s = ""; for (let i = 0; i < v.length; i++) { const x = one(v[i], i); if (i && s.length + x.length > max) return `${a}${s}${sep}… ${b} (${v.length.toLocaleString("en")} values)`; s += (i ? sep : "") + x; } return a + s + b; };
  Q.val = (v, type) => {
    const t = plainType(type), box = /^(\w+)\s*<(.*)>$/.exec(t), arr = Array.isArray(v);
    if (/^ListNode\s*\*$/.test(t) && (arr || v === null)) return !v || !v.length ? "an empty list" : list(v, (x) => String(x), "", "", " -> ");
    if (/^TreeNode\s*\*$/.test(t) && (arr || v === null)) return !v || !v.length ? "an empty tree" : list(v, (x) => (x === null ? "null" : String(x)), "tree {", "}");
    if (v === null || v === undefined) return box && box[1] === "optional" ? "nullopt" : t.endsWith("*") ? "nullptr" : "nothing";
    if (box && box[1] === "optional") return Q.val(v, box[2]);
    if (arr) { const inner = box ? cut(box[2]) : []; return list(v, (x, i) => Q.val(x, box && /^(pair|tuple)$/.test(box[1]) ? inner[i] : inner[0]), "{", "}"); }
    if (typeof v === "string") return t === "char" ? quote(v, "'") : v.length > 160 ? quote(v.slice(0, 150), '"') + `… (${v.length.toLocaleString("en")} characters)` : quote(v, '"');
    if (typeof v === "number" && /^(double|float)$/.test(t) && Number.isInteger(v) && Math.abs(v) < 1e15) return v + ".0";
    return String(v);
  };

  /* ---------- code editor: a textarea over highlighted text ---------- */
  const PAIR = { "(": ")", "[": "]", "{": "}" }, IND = "    ";
  /* what the caret at p is in: "code", "text" (a string or a char) or "note" (a comment) */
  const inside = (v, p) => { LEX.lastIndex = 0; let m; while ((m = LEX.exec(v)) && m.index < p) { const t = m[0], end = m.index + t.length; if (!t) { LEX.lastIndex++; continue; } if (m[1] && (p < end || (p === end && !(t.length > 3 && t.startsWith("/*") && t.endsWith("*/"))))) return "note"; if (m[2] && (p < end || (p === end && t[0] === '"' && !/^"(?:\\.|[^"\\\n])*"$/.test(t)))) return "text"; } return "code"; };
  /* the same text with strings and comments blanked out, so brackets can be counted; positions stay the same */
  const bones = (v) => v.replace(LEX, (t, note, text) => (note || text ? t.replace(/[^\n]/g, " ") : t));
  const surplus = (v, o) => { let d = 0; for (const ch of bones(v)) { if (ch === o) d++; else if (ch === PAIR[o]) d--; } return d; }; /* opened minus closed */
  /* indent of the line that opened the block around p */
  const blockPad = (v, p) => { const b = bones(v), st = []; for (let i = 0; i < p; i++) { if (b[i] === "{") st.push(i); else if (b[i] === "}") st.pop(); } if (!st.length) return ""; const i = st[st.length - 1], from = v.lastIndexOf("\n", i - 1) + 1; return /^\s*/.exec(v.slice(from, i))[0]; };
  /* a loop or condition whose body comes on the next line, without a brace */
  const HEAD = /^\s*(?:\}\s*)?(?:(?:else\s+)?if|for|while)\b.*\)$|^\s*(?:\}\s*)?else$|^\s*do$/;

  Q.editor = (host, val, onChange, o = {}) => {
    const id = o.id || "code-src";
    host.innerHTML = `<div class="ed"><div class="edn" aria-hidden="true"></div><div class="edw"><div class="edm" aria-hidden="true"></div><pre class="edh" aria-hidden="true"></pre><textarea id="${id}" class="edt" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(o.label || "Your code")}" aria-describedby="${id}-tip"></textarea></div></div><p class="edtip" id="${id}-tip">Escape leaves the editor. Control or Command and Enter runs the code.</p>`;
    const box = $(".ed", host), ta = $(".edt", host), h = $(".edh", host), gut = $(".edn", host), over = $(".edm", host);
    let marks = [], prev = val, busy = false;
    const ls = (p) => ta.value.lastIndexOf("\n", p - 1) + 1, le = (p) => { const i = ta.value.indexOf("\n", p); return i < 0 ? ta.value.length : i; };
    const draw = () => {
      const L = ta.value.split("\n"), by = {}; marks.forEach((m) => { if (by[m.line] !== "err") by[m.line] = m.sev === "warning" ? "warn" : "err"; });
      h.innerHTML = Q.hl(ta.value) + "\n "; gut.innerHTML = L.map((_, i) => `<i${by[i + 1] ? ` class="${by[i + 1]}"` : ""}>${i + 1}</i>`).join("");
      over.innerHTML = marks.map((m) => { const row = L[m.line - 1] || "", c = m.col > 0 && m.col <= row.length ? m.col - 1 : -1, w = c < 0 ? 0 : (/^(\w+|"[^"]*"?|[\s\S])/.exec(row.slice(c)) || [" "])[0].length; return `<i class="${m.sev === "warning" ? "warn" : "err"}" style="--l:${m.line - 1}">${c < 0 ? "" : `<u style="--c:${c};--w:${w}"></u>`}</i>`; }).join("");
    };
    /* marks stay on their lines while the player types elsewhere; editing a marked line clears its mark */
    const changed = () => {
      const v = ta.value; if (v === prev) return;
      if (marks.length) { const a = prev.split("\n"), b = v.split("\n"); let p = 0, q = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++; marks = marks.filter((m) => m.line <= p || m.line > a.length - q).map((m) => (m.line <= p ? m : { ...m, line: m.line + b.length - a.length })); }
      prev = v; draw(); if (!busy && $(".edkeys.dock")) reveal(); if (onChange) onChange(v);
    };
    const charW = () => { const s = document.createElement("span"); s.textContent = "0".repeat(50); s.style.cssText = "position:absolute;visibility:hidden"; h.append(s); const w = s.getBoundingClientRect().width / 50; s.remove(); return w; };
    /* bring the caret into view: first inside the box, then on the page */
    const reveal = () => {
      const p = ta.selectionEnd, st = getComputedStyle(ta), lh = parseFloat(st.lineHeight), y = parseFloat(st.paddingTop) + (ta.value.slice(0, p).split("\n").length - 1) * lh, x = parseFloat(st.paddingLeft) + (p - ls(p)) * charW(), g = gut.offsetWidth;
      if (y < box.scrollTop + 6) box.scrollTop = Math.max(0, y - lh); else if (y + lh > box.scrollTop + box.clientHeight - 6) box.scrollTop = y + 2 * lh - box.clientHeight;
      if (x < box.scrollLeft + 10) box.scrollLeft = Math.max(0, x - 60); else if (x + g + 24 > box.scrollLeft + box.clientWidth) box.scrollLeft = x + g + 60 - box.clientWidth;
      const top = box.getBoundingClientRect().top + y - box.scrollTop, vv = window.visualViewport, keys = $(".edkeys.dock"), from = vv ? vv.offsetTop : 0, H = from + (vv ? vv.height : innerHeight) - (keys ? keys.offsetHeight : 0), room = Math.min(110, (H - from) / 3); if (host.closest("#modal")) return; if (top < from + (keys ? 10 : 70)) scrollBy(0, top - from - (keys ? 60 : 120)); else if (top + lh > H - 20) scrollBy(0, top + lh - H + room);
    };
    /* every change goes in the way typing does, so the browser's own Undo and Redo cover all of it */
    const put = (a, b, txt, s = a + txt.length, e = s) => {
      const v = ta.value, want = v.slice(0, a) + txt + v.slice(b); busy = true; ta.focus({ preventScroll: true });
      if (want !== v) { ta.setSelectionRange(a, b); try { document.execCommand(txt ? "insertText" : "delete", false, txt); } catch (x) {} if (ta.value !== want) ta.value = want; }
      busy = false; ta.setSelectionRange(s, e); changed(); reveal(); return true;
    };

    const enter = () => {
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, l0 = ls(a), line = v.slice(l0, a), pad = /^\s*/.exec(line)[0]; if (inside(v, a) !== "code") return put(a, b, "\n" + pad);
      const bare = bones(v), code = bare.slice(l0, a).trimEnd(), gap = /^[ \t]*/.exec(v.slice(b))[0].length, rest = v.slice(b + gap), last = code[code.length - 1], endLine = !rest || rest[0] === "\n";
      if (last in PAIR) {
        const c = PAIR[last], inn = pad + IND, semi = last === "{" && /^\s*(?:struct|class|enum|union)\b/.test(line) ? ";" : "", caret = a + 1 + inn.length;
        if (rest[0] === c) { const add = semi && rest[1] !== ";"; return put(a, b + gap + (add ? 1 : 0), "\n" + inn + "\n" + pad + (add ? "};" : ""), caret); }
        if (last === "{" && endLine && surplus(v, "{") > 0) return put(a, b + gap, "\n" + inn + "\n" + pad + "}" + semi, caret);
        return put(a, b + gap, "\n" + inn);
      }
      if (HEAD.test(code) || /^\s*(?:public|private|protected|default|case\b.*):$/.test(code)) return put(a, b + gap, "\n" + pad + IND);
      /* after the one-line body of an if or a loop, go back out */
      let to = pad; if (last === ";" && endLine && l0 > 0) { const up = bare.slice(0, l0 - 1).split("\n"); for (let i = up.length - 1; i >= 0; i--) { const t = up[i].trimEnd(); if (!t) continue; const p = /^\s*/.exec(t)[0]; if (HEAD.test(t) && p.length < to.length) to = p; else break; } }
      return put(a, b + gap, "\n" + to);
    };
    const back = () => {
      const v = ta.value, a = ta.selectionStart; if (a !== ta.selectionEnd || !a) return false; const two = v.slice(a - 1, a + 1), col = a - ls(a);
      if ((PAIR[two[0]] && PAIR[two[0]] === two[1] && inside(v, a) === "code" && surplus(v, two[0]) <= 0) || ((two === '""' || two === "''") && inside(v, a) === "text")) return put(a - 1, a + 1, "");
      return col > 1 && /^ +$/.test(v.slice(a - col, a)) ? put(a - (col % 4 || 4), a, "") : false;
    };
    /* one typed character; false means: nothing special, let the browser put it in */
    const key = (c) => {
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, nx = v[b] || "", pv = v[a - 1] || "", where = inside(v, a);
      const flat = { "“": '"', "”": '"', "‘": "'", "’": "'" }[c]; if (flat) c = flat; /* phones like to bend quotes */ const q = c === '"' || c === "'", plain = () => (flat ? put(a, b, flat) : false);
      if (a !== b) return (PAIR[c] || q) && where === "code" && !v.slice(a, b).includes("\n") ? put(a, b, c + v.slice(a, b) + (PAIR[c] || c), a + 1, b + 1) : plain();
      if (where === "note") return plain();
      if (q) { if (where === "text") return nx === c && !/(^|[^\\])(\\\\)*\\$/.test(v.slice(ls(a), a)) ? put(a, a, "", a + 1) : plain(); return /\w/.test(pv) || /[\w"']/.test(nx) ? plain() : put(a, a, c + c, a + 1); }
      if (where === "text") return false;
      if (PAIR[c]) return (!nx || /[\s)\]},;:]/.test(nx)) && surplus(v, c) >= 0 ? put(a, a, c + PAIR[c], a + 1) : false;
      if (c === ")" || c === "]") return nx === c && surplus(v, c === ")" ? "(" : "[") <= 0 ? put(a, a, "", a + 1) : false;
      if (c === ";") return nx === ";" && pv === "}" ? put(a, a, "", a + 1) : false;
      const l0 = ls(a), lead = v.slice(l0, a);
      if (c === "}") {
        const done = surplus(v, "{") <= 0; if (done && nx === "}") return put(a, a, "", a + 1); if (lead.trim()) return false;
        const m = done && /^\s*\}/.exec(v.slice(a)); if (!m) return put(l0, a, blockPad(v, a) + "}");
        const p = a + m[0].length - 1, pl = ls(p); return put(l0, p + 1, pl > l0 ? v.slice(pl, p + 1) : blockPad(v, a) + "}"); /* the brace is already below: go past it and drop the empty line */
      }
      if (c === ":" && /^\s*(public|private|protected)$/.test(lead)) return put(l0, a, blockPad(v, a) + lead.trim() + ":");
      return false;
    };
    /* change whole lines: the ones the selection touches */
    const lines = (fn) => { const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, s = ls(a), e = le(b > a && v[b - 1] === "\n" ? b - 1 : b), old = v.slice(s, e).split("\n"), now = fn(old), txt = now.join("\n"); if (txt === v.slice(s, e)) return; if (a === b) put(s, e, txt, Math.max(s, a + now[0].length - old[0].length)); else put(s, e, txt, s, s + txt.length); };
    const tab = (out) => { const a = ta.selectionStart, b = ta.selectionEnd; if (out) return lines((L) => L.map((x) => x.replace(/^( {1,4}|\t)/, ""))); if (a !== b) return lines((L) => L.map((x) => (x.trim() ? IND + x : x))); put(a, b, " ".repeat(4 - ((a - ls(a)) % 4))); };
    const comment = () => lines((L) => { const real = L.filter((x) => x.trim()); if (!real.length) return L; if (real.every((x) => /^\s*\/\//.test(x))) return L.map((x) => x.replace(/^(\s*)\/\/ ?/, "$1")); const n = Math.min(...real.map((x) => /^\s*/.exec(x)[0].length)); return L.map((x) => (x.trim() ? x.slice(0, n) + "// " + x.slice(n) : x)); });

    ta.value = val; draw();
    ta.addEventListener("input", () => { if (!busy) changed(); });
    ta.addEventListener("scroll", () => { ta.scrollTop = ta.scrollLeft = 0; });
    ta.addEventListener("beforeinput", (e) => { if (busy || !e.cancelable || e.isComposing) return; const t = e.inputType; if ((t === "insertText" && e.data && [...e.data].length === 1 && key(e.data)) || ((t === "insertLineBreak" || t === "insertParagraph") && enter()) || (t === "deleteContentBackward" && back())) e.preventDefault(); });
    ta.addEventListener("keydown", (e) => {
      if (e.isComposing) return; const mod = e.ctrlKey || e.metaKey;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); const n = o.exit && o.exit(); n ? n.focus() : ta.blur(); }
      else if (e.key === "Tab" && !mod && !e.altKey) { e.preventDefault(); e.stopPropagation(); tab(e.shiftKey); }
      else if (mod && e.key === "/") { e.preventDefault(); comment(); }
    });
    return {
      el: ta, get: () => ta.value,
      set: (v) => put(0, ta.value.length, v, 0),
      type: (t) => { if (t === "\t") return tab(); if (!key(t)) put(ta.selectionStart, ta.selectionEnd, t); },
      mark: (l) => { const n = ta.value.split("\n").length; marks = (l || []).filter((m) => m.line >= 1 && m.line <= n); draw(); },
      reveal, go: (line, col = 0) => { const L = ta.value.split("\n"), k = Q.clamp(line, 1, L.length) - 1, p = L.slice(0, k).reduce((s, x) => s + x.length + 1, 0), c = col > 0 ? Math.min(col - 1, L[k].length) : /^\s*/.exec(L[k])[0].length; ta.focus({ preventScroll: true }); ta.setSelectionRange(p + c, p + c); reveal(); Q.anim(gut.children[k], [{ background: "#ffd21f", color: "#0b3a41" }, { background: "transparent" }], { duration: 900 }); },
    };
  };
  /* the characters that phone keyboards hide */
  const KEYS = ["\t", "{", "}", "(", ")", "[", "]", ";", "<", ">", "&", "*", "::", "->"];
  Q.keyRow = (host, ed) => {
    host.innerHTML = `<div class="edkeys" role="group" aria-label="C++ characters">${KEYS.map((k, i) => `<button type="button" data-k="${i}"${k === "\t" ? ' aria-label="Indent"' : ""}>${k === "\t" ? "Tab" : esc(k)}</button>`).join("")}</div>`; const row = $(".edkeys", host);
    for (const t of ["pointerdown", "mousedown"]) row.addEventListener(t, (e) => e.preventDefault()); /* the editor keeps the focus, so the keyboard stays up */
    row.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) ed.type(KEYS[+b.dataset.k]); });
    /* while the on-screen keyboard is up, the row sits right on top of it */
    const vv = window.visualViewport; if (!vv) return;
    const dock = () => { if (!row.isConnected) { vv.removeEventListener("resize", dock); vv.removeEventListener("scroll", dock); return; } const was = row.classList.contains("dock"), up = document.activeElement === ed.el && vv.height < innerHeight * 0.8; row.classList.toggle("dock", up); row.style.top = up ? vv.offsetTop + vv.height - row.offsetHeight + "px" : ""; if (up && !was) ed.reveal(); };
    vv.addEventListener("resize", dock); vv.addEventListener("scroll", dock); ed.el.addEventListener("focus", dock); ed.el.addEventListener("blur", () => setTimeout(dock, 50));
  };
})();
