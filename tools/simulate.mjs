// Balance simulator. Uses the same rule functions the game uses (Q.fight in js/battle.js), so it cannot drift.
// node tools/simulate.mjs [fights per cell, default 3000] [levels, default "1,5,25,55,95,bosses"] [--brief] [--charm id] [--set=key=json] [--old path/to/old-rules.js]
// node tools/simulate.mjs 3000 bosses --rematch [--keep=0.5]   second and third tries at a boss, with and without the practice round
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const args = process.argv.slice(2); const oi = args.indexOf('--old'); const old = oi >= 0 ? args.splice(oi, 2)[1] : null;
const pos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--charm'); const N = +(pos[0] || 3000); const lv = (pos[1] || '1,5,25,55,95,bosses').split(',').flatMap((x) => (x === 'bosses' ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] : [+x]));
const noop = () => {}; const win = { Q: { esc: String, inline: String, wait: noop, $: noop, $$: () => [], S: { set: {} } } }; win.window = win; const ctx = vm.createContext(win);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); load('js/world.js'); const src = fs.readFileSync(path.join(root, 'js/drills.js'), 'utf8'); vm.runInContext(src, ctx, { filename: 'js/drills.js' }); if (old) { vm.runInContext(fs.readFileSync(path.join(path.dirname(old), 'battle.orig.js'), 'utf8'), ctx); } else load('js/battle.js');
const Q = win.Q; let charm = null; for (;;) { const i = args.indexOf('--charm'); if (i < 0) break; charm = args.splice(i, 2)[1]; }
const extra = +((args.find((a) => a.startsWith('--extra=')) || '=0').split('=')[1]); // hearts from a second wind
const sets = args.filter((a) => a.startsWith('--set=')); const E = old ? createRequire(import.meta.url)(path.resolve(old))(Q) : Q.fight;
for (const x of sets) { const [k, v] = [x.slice(6, x.indexOf('=', 6)), JSON.parse(x.slice(x.indexOf('=', 6) + 1))]; if (k in { peck: 1, splash: 1, dive: 1 }) E.ATK.find((a) => a.id === k).base = v; else if (k in E.POW) E.POW[k] = v; else E.T[k] = v; } // try numbers without editing the game: --set=hp0=16
const ATK = [{ id: 'peck', d: 1, base: 2 }, { id: 'splash', d: 2, base: 3 }, { id: 'dive', d: 3, base: 5 }].map((a, i) => (E.ATK ? E.ATK[i] : a));

// Players. p = chance of a right answer on easy / medium / hard, quick = chance of beating the quick timer, sec = seconds per turn,
// aware = when they don't know an answer, how often they notice that (and so reach for a power),
// care = how often the "sensible" policy really reads the sign and weighs it up; the rest of the time it goes by mood.
export const WHO = { lost: { p: [0.6, 0.45, 0.3], quick: 0.35, sec: 26, aware: 0.55, care: 0.6 }, learner: { p: [0.8, 0.7, 0.55], quick: 0.55, sec: 24, aware: 0.7, care: 0.7 }, knows: { p: [0.95, 0.9, 0.8], quick: 0.85, sec: 15, aware: 0.8, care: 0.85 } };
const hearts = (n) => 5 + (n * 130 >= 620) + (n * 130 >= 3600) + (n * 130 >= 10200); // a player who does most stages earns about 130 XP a level
const know = (p) => Math.max(0, (p - 0.25) / 0.75); // a right answer is either known, or a 1 in 4 guess

// after = what an earlier loss on this level left behind: { hearts, prep, prac: questions practised, by difficulty }
function fight(n, who, policy, R, after) {
  const W = WHO[who], B = E.newFight(n, R, hearts(n) + extra + (after ? after.hearts : 0), charm); if (after && after.prep) E.prep(B); const prac = after && after.prac ? [...after.prac] : [0, 0, 0], missed = [0, 0, 0]; const hard = { left: B.boss ? 6 : 2 }, med = { left: B.boss ? 6 : 4 }; let turns = 0, time = 0, used = { peck: 0, splash: 0, dive: 0, swap: 0, quack: 0, bubble: 0, preen: 0 }; let low = B.hp;
  const pay = (k) => { if (R.f() > W.care) return false; const c = E.POW[k]; if (B.fe < c || B.web === k) return false; B.fe -= c; used[k]++; return true; };
  const left = () => B.bhp + B.phases.slice(B.ph + 1).reduce((a, b) => a + b, 0) * 0.85;
  while (B.hp > 0 && B.bhp > 0) {
    const forced = E.openTurn(B, R); const smart = policy === 'sensible'; let a;
    if (smart && !forced) { if (B.hp <= B.maxHp - 1 && B.hp <= 3 && pay('preen')) B.hp = Math.min(B.maxHp, B.hp + (old ? 1 : E.T.preen)); if (!B.shield && (B.intent === 'lunge' || B.hp <= 2) && B.intent !== 'nap' && pay('bubble')) B.shield = true; }
    if (forced) { a = { ...ATK[1], popped: true }; if (old) B.stack--; else B.stack.pop(); }
    else if (policy === 'peck') a = ATK[0]; else if (policy === 'dive') a = ATK[2]; else if (policy === 'splash') a = ATK[1];
    else if (R.f() > W.care) a = ATK[R.pick([0, 1, 1, 2])]; else if (B.gim === 'shuffle' && (old || R.f() < 0.25)) a = R.pick(ATK); // now a shell game: assume they lose track one time in four
    else { // sensible: weigh damage against the hearts at stake, reading the sign over the bug
      const risk = (B.intent === 'nap' || B.shield ? 0 : B.intent === 'lunge' ? 2 : 1) + (B.gim === 'twin' && B.intent !== 'nap' && !B.shield ? 1 : 0); const worth = (left() / Math.max(1, B.hp)) * 0.75; let best = -1e9;
      for (const x of ATK) { const p = W.p[x.d - 1], { x: dmg } = E.damage(x, B); let v = p * Math.min(dmg, B.bhp + 1) - (1 - p) * (old ? risk : B.shield ? 0 : E.risk(B, x)) * worth; if (B.intent === 'regrow') v -= 3 * (1 - (dmg >= 4 ? p : 0)); if (B.intent === 'lunge' && x.d > 1) v += p * 2.5; if (B.guard && x.d > 1) v += p * 3; if (B.gim === 'stretch') v -= (1 - p) * 3; if (!old) v += E.charged(B) ? 0 : p * (B.charge + 1) * 0.35; if (v > best) { best = v; a = x; } }
    }
    used[a.id]++; const calc = E.damage(a, B); let d = a.d; if (E.pool === 'old' && d === 3 && hard.left-- <= 0) d = med.left-- > 0 ? 2 : 1; // the old game handed out easier questions once the hard ones ran out
    let k = know(W.p[d - 1]); const drill = !forced && !prac[d - 1] && R.f() < [0.15, 0.25, 0][d - 1]; if (forced) k = k + (1 - k) * 0.6; else if (!drill && prac[d - 1] > 0) { prac[d - 1]--; k = Math.max(k, KEEP[who]); } /* the game serves missed questions first */ let knows = R.f() < k, g = 0.25;
    if (!knows && smart && !forced && R.f() < W.aware) { const risky = B.intent !== 'nap' && !B.shield; if (risky && pay('swap')) { knows = R.f() < k; } if (!knows && risky && pay('quack')) g = 0.5; }
    const ok = knows || R.f() < g; turns++; const sec = W.sec * (0.6 + R.f() * 0.8) * (a.d === 3 ? 1.25 : a.d === 1 ? 0.8 : 1);
    if (B.gim === 'clock') { B.clock -= sec; if (B.clock <= 0) { B.clock = old ? 45 : E.T.clockReset; B.hp--; if (B.hp <= 0) break; } } time += sec + (ok ? 4 : 12); B.turn++;
    if (ok) { E.right(B, a, calc, R.f() < W.quick * (knows ? 1 : 0.8)); } else if (old) E.wrong(B); else { E.wrong(B, a, { q: 1 }); if (!drill) missed[d - 1]++; }
    low = Math.min(low, B.hp); if (B.hp > 0 && B.bhp <= 0 && B.ph < B.phases.length - 1) { E.phase(B, R); for (let i = 0; i < (old ? E.reel.n : E.T.reel) && B.bhp > 1; i++) if (R.f() < W.p[0]) B.bhp = Math.max(1, B.bhp - (old ? E.reel.dmg : E.T.reelHit)); }
    if (turns > 200) break;
  }
  return { won: B.bhp <= 0 && B.hp > 0, turns, time, used, hp: B.hp, close: B.hp <= 2, missed, prac };
}
// --rematch: lose a boss, then try again, with and without the practice round. KEEP = how likely a question just practised, with its explanation, is known in the rematch. A guess, so try others: --keep=0.5
const kp = args.find((a) => a.startsWith('--keep=')), KEEP = kp ? { lost: +kp.slice(7), learner: +kp.slice(7), knows: +kp.slice(7) } : { lost: 0.7, learner: 0.85, knows: 0.95 };
if (args.includes('--rematch')) {
  const p3 = (x) => String(Math.round(x * 100)).padStart(4) + '%'; console.log(`wins on try 1 | try 2, 3 without practice | try 2, 3 with practice   (know a practised question: ${Object.values(KEEP).join(' / ')})`); const tot = {};
  for (const n of lv.filter((x) => x % 10 === 0)) for (const who in WHO) { const R = Q.rng(n * 31 + who.length), hit = { a: [0, 0], b: [0, 0], c: [0, 0], d: [0, 0], e: [0, 0] }; const put = (k, r) => { hit[k][0] += r.won; hit[k][1]++; return r; }; const cap = (m) => { let room = 6; return m.map((x) => { const t = Math.min(x, room); room -= t; return t; }); };
    for (let i = 0; i < N; i++) { const one = put('a', fight(n, who, 'sensible', R)); if (one.won) continue; if (!put('b', fight(n, who, 'sensible', R, { hearts: 1 })).won) put('c', fight(n, who, 'sensible', R, { hearts: 2 })); const two = put('d', fight(n, who, 'sensible', R, { hearts: 1, prep: true, prac: cap(one.missed) })); if (!two.won) put('e', fight(n, who, 'sensible', R, { hearts: 2, prep: true, prac: cap(two.missed).map((x, j) => x + two.prac[j]) })); }
    const v = Object.values(hit).map(([w, t]) => (t ? w / t : 1)); (tot[who] = tot[who] || []).push(v); console.log(`${String(n).padStart(3)} ${Q.regions[n / 10 - 1].boss.gimmick.padEnd(8)} ${who.padEnd(7)} ${p3(v[0])} | ${p3(v[1])} ${p3(v[2])} | ${p3(v[3])} ${p3(v[4])}`); }
  for (const who in tot) console.log(`all bosses   ${who.padEnd(7)} ${[0, 1, 2, 3, 4].map((i) => p3(tot[who].reduce((x, v) => x + v[i], 0) / tot[who].length)).join(' ')}`); process.exit(0);
}
const cell = (n, who, pol) => { const R = Q.rng(n * 1000 + who.length * 77 + pol.length); let w = 0, t = 0, tm = 0, close = 0; const u = {}; for (let i = 0; i < N; i++) { const r = fight(n, who, pol, R); w += r.won; t += r.turns; tm += r.time; close += r.won && r.close; for (const k in r.used) u[k] = (u[k] || 0) + r.used[k]; } return { win: w / N, turns: t / N, min: tm / N / 60, close: close / Math.max(1, w), u: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, v / N])) }; };
const pc = (x) => String(Math.round(x * 100)).padStart(3) + '%', f1 = (x) => x.toFixed(1).padStart(4);
const brief = args.includes('--brief'); const log = brief ? () => {} : console.log;
log('level        | who     | sensible: win turns min close | peck win t | splash     | dive       | sensible uses peck/splash/dive  swap quack bubble preen');
const sum = {}, by = {}; for (const n of lv) for (const who in WHO) { const s = cell(n, who, 'sensible'), a = cell(n, who, 'peck'), b = cell(n, who, 'splash'), c = cell(n, who, 'dive'), u = s.u; by[n + who] = s; const k = (n % 10 ? 'normal' : 'boss') + ' ' + who; (sum[k] = sum[k] || []).push(s, a, b, c);
  log(`${String(n).padStart(3)} ${(n % 10 ? '' : Q.regions[n / 10 - 1].boss.gimmick).padEnd(8)} | ${who.padEnd(7)} | ${pc(s.win)} ${f1(s.turns)} ${f1(s.min)} ${pc(s.close)}          | ${pc(a.win)} ${f1(a.turns)}  | ${pc(b.win)} ${f1(b.turns)}  | ${pc(c.win)} ${f1(c.turns)}  | ${f1(u.peck)}/${f1(u.splash)}/${f1(u.dive)}   ${f1(u.swap)} ${f1(u.quack)} ${f1(u.bubble)} ${f1(u.preen)}`); }
console.log('\nAverages      sensible        peck         splash       dive'); for (const k in sum) { const av = (o) => { const l = sum[k].filter((_, i) => i % 4 === o); return pc(l.reduce((x, y) => x + y.win, 0) / l.length) + ' ' + f1(l.reduce((x, y) => x + y.turns, 0) / l.length); }; console.log(k.padEnd(14), [0, 1, 2, 3].map(av).join('    ')); }
if (brief) for (const who in WHO) console.log(who.padEnd(8), 'sensible by level: ' + lv.map((n) => { const c = by[n + who]; return `${n}:${Math.round(c.win * 100)}/${c.turns.toFixed(0)}`; }).join('  '));
