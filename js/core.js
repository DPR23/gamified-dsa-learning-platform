/* Core: saved state, sound, text helpers, code highlighting, the code runner. */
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
  const fresh = () => ({ v: 1, e: 0, t: 0, lang: "py", intro: 0, tips: {}, xp: 0, crumbs: 0, spent: 0, stars: {}, bugs: {}, hats: [], hat: null, colors: ["yellow"], color: "yellow",
    sec: 0, days: {}, rsec: {}, streak: { d: "", n: 0, best: 0 }, miss: {}, seen: {}, acc: {}, arcade: {}, daily: { d: "", n: 0 }, quests: null, ach: {}, side: {}, code: {}, perfect: {},
    set: { sfx: 1, music: 0, calm: 0, relaxed: 0, roam: 0 } });
  let S = fresh();
  try { const j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && j.v === 1) S = fill(j); } catch (e) {}
  function fill(j) { const f = fresh(); return { ...f, ...j, set: { ...f.set, ...(j.set || {}) }, streak: { ...f.streak, ...(j.streak || {}) } }; }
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
  async function push() { if (!docRef || busy || !dirty) return; busy = true; const at = dirty; try { await docRef.set(cloudCopy()); if (dirty === at) dirty = 0; Q.saveState = "cloud"; } catch (e) { Q.saveState = "local"; } busy = false; }
  Q.save = (now) => { S.t = Date.now(); dirty = S.t; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (now) push(); };
  Q.flush = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} push(); };
  setInterval(push, 6000);
  Q.saveCode = (n, lang, src) => { const k = n + "." + lang; if (S.code[k] === src) return; S.code[k] = src; Q.save(); if (codeRefs) codeRefs.doc("code-" + n + "-" + lang).set({ src }).catch(() => {}); };
  Q.loadCode = async (n, lang) => { const k = n + "." + lang; if (S.code[k]) return S.code[k]; if (codeRefs) try { const s = await Promise.race([codeRefs.doc("code-" + n + "-" + lang).get(), Q.wait(2500)]); if (s && s.exists) return (S.code[k] = String(s.data().src)); } catch (e) {} return null; };
  Q.connect = async (onMerged) => { // cloud save, when the page runs somewhere that offers it
    try { if (!window.claude || !claude.use) return; const [d, u] = await Promise.all([claude.use("db"), claude.use("user")]); if (!d || !u) return; const id = await u.id(); if (!id) return;
      codeRefs = d.collection("data/users/" + id); const ref = codeRefs.doc("save"); let snap = await ref.get(); if (snap.metadata && snap.metadata.fromCache && !snap.exists) { await Q.wait(3000); snap = await ref.get(); if (snap.metadata && snap.metadata.fromCache && !snap.exists) return; }
      if (snap.exists) { const c = JSON.parse(JSON.stringify(snap.data())); if (c && c.v === 1) { const before = JSON.stringify(S); S = Q.merge(S, fill(c)); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (JSON.stringify(S) !== before && onMerged) onMerged(); } }
      docRef = ref; Q.saveState = "cloud"; if (S.xp || S.intro) { dirty = 1; push(); } } catch (e) { console.warn("Cloud save unavailable", e); } };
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
  Q.touchDay = () => { const t = Q.today(); if (S.streak.d === t) return; S.streak.n = S.streak.d === Q.today(-1) ? S.streak.n + 1 : 1; S.streak.d = t; S.streak.best = Math.max(S.streak.best, S.streak.n); };
  Q.liveStreak = () => (S.streak.d === Q.today() || S.streak.d === Q.today(-1) ? S.streak.n : 0);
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
  let ac, master, mus; const A = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = 0.16; mus.connect(master); } if (ac.state === "suspended") ac.resume(); return ac; };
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
  const inline = (Q.inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => (p[0] === "`" && p.length > 2 ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"))).join(""));
  Q.md = (s) => String(s || "").trim().split(/\n\s*\n/).map((b) => { const L = b.split("\n"); let out = "", ul = []; const flush = () => { if (ul.length) out += `<ul>${ul.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`; ul = []; }; let par = []; const fp = () => { if (par.length) out += `<p>${inline(par.join(" "))}</p>`; par = []; }; L.forEach((l) => { if (/^\s*[-*] /.test(l)) { fp(); ul.push(l.replace(/^\s*[-*] /, "")); } else { flush(); par.push(l); } }); fp(); flush(); return out; }).join("");
  const KW = { py: "def return if elif else for while in not and or is None True False import from class pass break continue lambda yield with as try except finally raise global nonlocal assert del", js: "function return if else for while of in const let var new class extends this null undefined true false typeof break continue do switch case default try catch finally throw yield async await static constructor" };
  const KS = { py: new Set(KW.py.split(" ")), js: new Set(KW.js.split(" ")) };
  Q.hl = (src, lang) => String(src).split("\n").map((l) => { const re = lang === "py" ? /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*(\()?)/g : /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*(\()?)/g; let o = "", i = 0, m; while ((m = re.exec(l))) { o += esc(l.slice(i, m.index)); const t = m[0]; i = m.index + t.length; const c = m[1] ? "tc" : m[2] ? "ts" : m[3] ? "tn" : KS[lang].has(t) ? "tk" : m[5] ? "tf" : ""; o += c ? `<span class="${c}">${esc(t)}</span>` : esc(t); if (!t) break; } return o + esc(l.slice(i)); }).join("\n");
  Q.lang = () => (S.lang === "js" ? "js" : "py");
  Q.codeBlock = (c) => { const l = Q.lang(); return `<div class="codebox" data-codebox><div class="tabs" role="tablist"><button type="button" data-l="py" class="${l === "py" ? "on" : ""}">Python</button><button type="button" data-l="js" class="${l === "js" ? "on" : ""}">JavaScript</button></div><pre data-c="py" ${l === "py" ? "" : "hidden"}>${Q.hl(c.py, "py")}</pre><pre data-c="js" ${l === "js" ? "" : "hidden"}>${Q.hl(c.js, "js")}</pre></div>`; };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-codebox] .tabs button"); if (!b) return; S.lang = b.dataset.l; Q.save(); Q.$$("[data-codebox]").forEach((x) => { Q.$$(".tabs button", x).forEach((y) => y.classList.toggle("on", y.dataset.l === S.lang)); Q.$$("pre", x).forEach((y) => (y.hidden = y.dataset.c !== S.lang)); }); });

  /* ---------- code editor: a textarea over highlighted text ---------- */
  Q.editor = (host, lang, val, onChange) => {
    host.innerHTML = `<div class="ed"><div class="edn" aria-hidden="true"></div><div class="edw"><pre class="edh" aria-hidden="true"></pre><textarea id="code-src" class="edt" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your code"></textarea></div></div>`;
    const ta = $(".edt", host), h = $(".edh", host), n = $(".edn", host), ind = lang === "py" ? "    " : "  "; let hist = [];
    const draw = () => { h.innerHTML = Q.hl(ta.value, lang) + "\n"; const k = ta.value.split("\n").length; n.textContent = Array.from({ length: k }, (_, i) => i + 1).join("\n"); ta.style.height = "auto"; const H = Math.max(k * 22 + 28, 260); ta.style.height = H + "px"; h.style.height = H + "px"; const w = Math.max(...ta.value.split("\n").map((x) => x.length)) * 8.7 + 40; ta.style.width = h.style.width = `max(100%, ${w}px)`; };
    const swap = (v) => { const o = ta.value; if (o === v) return; let p = 0, q = 0; const m = Math.min(o.length, v.length); while (p < m && o[p] === v[p]) p++; while (q < m - p && o[o.length - 1 - q] === v[v.length - 1 - q]) q++; const t = v.slice(p, v.length - q); ta.focus({ preventScroll: true }); ta.setSelectionRange(p, o.length - q); try { document.execCommand(t ? "insertText" : "delete", false, t); } catch (e) {} if (ta.value !== v) ta.value = v; }; /* typed in, not assigned, so Undo still works */
    const set = (v, a, b = a) => { swap(v); ta.selectionStart = a; ta.selectionEnd = b; draw(); onChange && onChange(v); };
    ta.value = val; draw();
    ta.addEventListener("input", () => { draw(); onChange && onChange(ta.value); });
    ta.addEventListener("keydown", (e) => { const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, ls = v.lastIndexOf("\n", a - 1) + 1;
      if (e.key === "Escape") { ta.blur(); return; }
      if (e.key === "Tab") { e.preventDefault(); if (a !== b || e.shiftKey) { const le = v.indexOf("\n", b - (b > a ? 1 : 0)); const end = le < 0 ? v.length : le; const blk = v.slice(ls, end).split("\n").map((x) => (e.shiftKey ? x.replace(new RegExp("^ {1," + ind.length + "}"), "") : ind + x)).join("\n"); set(v.slice(0, ls) + blk + v.slice(end), a === b ? Math.max(ls, a - ind.length) : ls, a === b ? Math.max(ls, a - ind.length) : ls + blk.length); } else set(v.slice(0, a) + ind + v.slice(b), a + ind.length); }
      else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const line = v.slice(ls, a); let pad = line.match(/^ */)[0]; const more = lang === "py" ? /:\s*(#.*)?$/.test(line) : /[{([]\s*$/.test(line); if (more) pad += ind; else if (lang === "py" && /^\s*(return|pass|break|continue|raise)\b/.test(line)) pad = pad.slice(ind.length); const close = lang === "js" && more && /^[})\]]/.test(v.slice(b)); const t = "\n" + pad + (close ? "\n" + pad.slice(ind.length) : ""); set(v.slice(0, a) + t + v.slice(b), a + 1 + pad.length); }
      else if (e.key === "Backspace" && a === b && a > ls && /^ +$/.test(v.slice(ls, a)) && (a - ls) % ind.length === 0) { e.preventDefault(); set(v.slice(0, a - ind.length) + v.slice(a), a - ind.length); }
      else if (lang === "js" && e.key === "}" && a === b && /^ +$/.test(v.slice(ls, a)) && a - ls >= 2) { e.preventDefault(); set(v.slice(0, a - 2) + "}" + v.slice(a), a - 1); }
      else if ("([{".includes(e.key) && e.key.length === 1 && a === b && !/[\w"'([{]/.test(v[a] || " ")) { e.preventDefault(); const c = { "(": ")", "[": "]", "{": "}" }[e.key]; set(v.slice(0, a) + e.key + c + v.slice(a), a + 1); }
      else if (")]}".includes(e.key) && e.key.length === 1 && a === b && v[a] === e.key) { e.preventDefault(); set(v, a + 1); } });
    return { get: () => ta.value, set: (v) => set(v, 0), el: ta };
  };

  /* ---------- running code in workers ---------- */
  const PYV = "0.28.3", PYURLS = [...(location.protocol === "file:" ? [] : [new URL("py/", document.baseURI).href]), `https://cdn.jsdelivr.net/pyodide/v${PYV}/full/`]; /* the game carries its own copy; opened straight from disk it has to use the public one */
  const blobWorker = (src) => new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
  let pyw = null, pyReady = null;
  /* an artifact can't serve archives, so the standard library travels as text and is packed (stored, not squeezed) right here */
  const pySrc = `const pack = (rows) => { const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; }); const crc = (b) => { let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }; const E = new TextEncoder(), out = [], dir = []; let at = 0, dl = 0; for (const [name, text] of rows) { const n = E.encode(name), b = E.encode(text), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)), c = crc(b); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 33, true); d.setUint32(16, c, true); d.setUint32(20, b.length, true); d.setUint32(24, b.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true); out.push(h, n, b); dir.push(d, n); at += 30 + n.length + b.length; dl += 46 + n.length; } const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, rows.length, true); e.setUint16(10, rows.length, true); e.setUint32(12, dl, true); e.setUint32(16, at, true); return new Blob([...out, ...dir, e]); };
let py; self.onmessage = async (e) => { const m = e.data; try { if (m.init) { let bad; for (const url of m.urls) { try { let own = {}; if (url !== m.urls[m.urls.length - 1]) { const r = await fetch(url + "stdlib.json"); if (!r.ok) throw new Error("stdlib " + r.status); own = { stdLibURL: URL.createObjectURL(pack(await r.json())) }; } importScripts(url + "pyodide.js"); py = await loadPyodide({ ...own, indexURL: url, stdout: (s) => self.__o.push(s), stderr: () => {} }); break; } catch (x) { bad = bad ? new Error(bad.message + " / " + x.message) : x; py = null; } } if (!py) throw bad; self.__o = []; postMessage({ ready: 1 }); return; } self.__o = []; py.runPython(m.src.replace("setrecursionlimit(20000)", "setrecursionlimit(4000)")); postMessage({ id: m.id, out: self.__o[self.__o.length - 1] }); } catch (x) { postMessage({ id: m.id, err: String(x && x.message || x).split("\\n").filter(Boolean).pop(), init: m.init }); } }; self.__o = [];`;
  Q.pyBoot = () => { if (pyReady) return pyReady; pyReady = new Promise((ok, no) => { try { pyw = blobWorker(pySrc); } catch (e) { pyReady = null; return no(e); } const t = setTimeout(() => { Q.pyKill(); no(new Error("timeout")); }, 150000); pyw.onmessage = (e) => { clearTimeout(t); if (e.data.ready) ok(); else { Q.pyKill(); no(new Error(e.data.err)); } }; pyw.onerror = (e) => { clearTimeout(t); Q.pyKill(); no(new Error(e.message || "blocked")); }; pyw.postMessage({ init: 1, urls: PYURLS }); }); return pyReady; };
  Q.pyKill = () => { if (pyw) pyw.terminate(); pyw = null; pyReady = null; };
  const runPy = async (src, ms) => { await Q.pyBoot(); return new Promise((ok) => { const id = Math.random(); const t = setTimeout(() => { Q.pyKill(); ok({ tle: 1 }); }, ms); pyw.onmessage = (e) => { if (e.data.id !== id) return; clearTimeout(t); if (e.data.err) { Q.pyKill(); ok({ fatal: /call stack|recursion/i.test(e.data.err) ? "The call stack overflowed. Is there a base case?" : e.data.err }); } else ok(JSON.parse(e.data.out)); }; pyw.onerror = () => { clearTimeout(t); Q.pyKill(); ok({ fatal: "The Python runtime stopped." }); }; pyw.postMessage({ id, src }); }); };
  /* No eval: the player's code is part of the worker's own source, so a syntax error arrives as onerror with a line number. */
  const runJs = (src, ms, user) => new Promise((ok) => { let w; const off = user ? ("self.onmessage = () => { postMessage(" + src).split(user)[0].split("\n").length - 1 : 0, lines = user ? user.split("\n").length : 0; const at = (l) => (l > off && l <= off + lines ? ` (line ${l - off})` : ""); try { w = blobWorker("self.onmessage = () => { postMessage(" + src + "); };"); } catch (e) { return ok({ fatal: "This browser blocked the code runner." }); } const t = setTimeout(() => { w.terminate(); ok({ tle: 1 }); }, ms); w.onmessage = (e) => { clearTimeout(t); w.terminate(); const r = JSON.parse(e.data); (r.results || []).forEach((x) => { if (x.err && x.line) x.err += at(x.line); }); if (r.fatal && r.line) r.fatal += at(r.line); ok(r); }; w.onerror = (e) => { clearTimeout(t); w.terminate(); e.preventDefault && e.preventDefault(); ok({ fatal: String(e.message || "The code could not start").replace("Uncaught ", "") + at(e.lineno || 0) }); }; w.postMessage(1); });
  /* returns {rows:[{ok,out,want,args,err,ms,log,hidden,perf}], fatal, tle, pass} */
  Q.runCode = async (c, lang, src) => { const H = Q.harness, go = (s, t, ms) => (lang === "py" ? runPy(H.py(c, s, t), ms) : runJs(H.js(c, s, t), ms, s)); const tests = c.tests;
    const r = await go(src, tests, lang === "py" ? 6000 : 4000); if (r.fatal || r.tle) return { ...r, rows: [], log: r.log };
    const rows = r.results.map((x, i) => ({ ...x, i, want: tests[i].out, args: tests[i].args, ops: tests[i].ops, hidden: i >= 3, ok: !x.err && H.same(x.out, tests[i].out, c.cmp) }));
    let pass = rows.every((x) => x.ok); if (pass && c.perf) { const made = c.perf.make(); const t = c.kind === "class" ? made : { args: made }; const ref = await runJs(H.js(c, c.sol.js, [t]), 8000); if (ref.results && !ref.results[0].err) { const p = await go(src, [t], lang === "py" ? 5000 : 2500); const row = { perf: 1, i: rows.length, note: c.perf.note, ms: p.results ? p.results[0].ms : 0, err: p.fatal || (p.results && p.results[0].err), tle: p.tle }; row.ok = !row.err && !p.tle && H.same(p.results[0].out, ref.results[0].out, c.cmp); if (!row.ok && !row.err && !row.tle) row.err = "Wrong answer on the large input"; rows.push(row); pass = row.ok; } }
    return { rows, pass }; };
})();
