// Battle regressions in a real browser: daily pool, arcade explanations, unknown charms, the practice round, powers on phones.
// node tools/test-battle.mjs [w] [h]
import { createRequire } from 'module'; const require = createRequire('/usr/lib/node_modules/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const [, , w = 360, h = 740] = process.argv; const br = await pw.chromium.launch(); const p = await br.newPage({ viewport: { width: +w, height: +h } }); let bad = 0;
const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : x); }; p.on('pageerror', (e) => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1]); });
const url = new URL('../index.html', import.meta.url).href; await p.goto(url); await p.waitForTimeout(400);
/* a bad id in the save, as an edited or newer save could have */
const hook = () => {
  Q.S.intro = 1; Object.assign(Q.S.set, { calm: 1, sfx: 0, roam: 1 }); const nf = Q.fight.newFight; Q.fight.newFight = (...a) => (window.B = nf(...a)); window.asked = [];
  const aq = Q.askQuestion, as = Q.askStep; Q.askQuestion = (h, q, d) => { window.cur = { h, q }; asked.push(q); return aq(h, q, d); }; Q.askStep = (h, s, d) => { window.cur = { h, s }; return as(h, s, d); };
  window.ans = (good) => { const { h, q, s } = cur, o = [...h.querySelectorAll('.opt')], x = q || s, t = q ? (q.t === 'out' ? 'mcq' : q.t) : s.kind; // answers whatever is on the screen
    if (t === 'mcq' || t === 'choice') o.find((e) => (+e.dataset.i === (q ? 0 : s.a)) === good).click(); else if (t === 'num') { h.querySelector('#num-in').value = good ? x.a : x.a + 1; h.querySelector('form').requestSubmit(); }
    else if (t === 'bug') [...h.querySelectorAll('.bl')].find((e) => (+e.dataset.i === q.line) === good).click(); else if (t === 'multi') { o.filter((e) => (+e.dataset.i < q.n) === good).forEach((e) => e.click()); h.querySelector('#q-check').click(); }
    else if (t === 'order') { const ix = [...q.lines.keys()]; if (!good) ix.reverse(); ix.forEach((i) => { const e = h.querySelector(`[data-p="${i}"]`); e && e.click(); }); h.querySelector('#q-check').click(); }
    else { const a = [].concat(s.a); [...h.querySelectorAll('[data-t]')].find((e) => a.includes(e.dataset.t) === good).dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
};
await p.evaluate(hook); const see = (s, ms = 4000) => p.waitForSelector(s, { timeout: ms }).then(() => true, () => false); const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s); const start = async (n, f = '') => { await p.evaluate(([n, f]) => { Q.start('battle', n); eval(f); }, [n, f]); await see('.atk:not(:disabled)'); };

await p.evaluate(() => { Q.S.charms = { own: ['jetpack', 'tuft'], on: 'jetpack' }; }); await start(5); ok('an unknown charm is dropped, the fight starts', await p.evaluate(() => Q.S.charms.own.join() === 'tuft' && Q.S.charms.on === null && !!document.querySelector('.hearts i')));

await p.evaluate(() => { Q.S.stars = {}; for (let n = 10; n < 20; n++) Q.S.stars[n] = 1; Q.S.miss = {}; Q.go('daily'); }); await see('#d-go'); await p.evaluate(() => (asked.length = 0)); await click('#d-go');
for (let i = 0; i < 10; i++) { await see('#dq .step'); await p.evaluate(() => ans(true)); if (!(await see('#go-on'))) break; await click('#go-on'); await p.waitForTimeout(40); }
const from = await p.evaluate(() => [...new Set(asked.map((q) => +Object.keys(Q.content).find((n) => Q.content[n].questions.includes(q))))]); ok('the daily catch asks about every level won, not only the first ones', from.some((n) => n >= 10) && from.every((n) => n === 1 || (n >= 10 && n < 20)), from.join());

/* the clock reads performance.now, so push that forward until 2 seconds are left */
await p.evaluate(() => { const real = performance.now.bind(performance); window.skip = 0; performance.now = () => real() + skip; Q.runId++; Q.arcadeRun(1); }); await p.waitForTimeout(250); await p.evaluate(() => (skip += 57500)); await p.waitForTimeout(250); await p.evaluate(() => ans(false)); await p.waitForTimeout(900);
ok('arcade: a slip that ends the run still shows why', await p.evaluate(() => !document.querySelector('.endcard') && !!document.querySelector('#go-on') && document.querySelector('#a-t').textContent.trim().startsWith('0')), await p.evaluate(() => document.querySelector('#screen').innerText.slice(0, 160))); await p.evaluate(() => { const g = document.querySelector('#go-on'); g && g.click(); }); ok('and then the run ends', await see('.endcard'));

await start(3); await p.evaluate(() => { B.shield = false; Q.S.set.calm = 0; document.querySelector('.atk').click(); }); await p.waitForTimeout(60); await p.evaluate(async () => { ans(false); while (!document.querySelector('#go-on')) await new Promise((r) => setTimeout(r)); document.querySelector('#go-on').click(); }); ok('a tap on Continue during the bite is not lost', await see('.atk:not(:disabled)')); await p.evaluate(() => (Q.S.set.calm = 1));
const lose = async (n) => { await start(n, 'B.shield = false; B.hp = 2'); for (let i = 0; i < 9 && !(await p.$('.endcard')); i++) { await p.evaluate(() => { B.shield = false; const a = document.querySelector('.atk:not(:disabled)'); a && a.click(); }); await p.waitForTimeout(60); await p.evaluate(() => ans(false)); await see('#go-on'); await click('#go-on'); await p.waitForTimeout(500); } };
await p.evaluate(() => { Q.S.stars = {}; Q.S.tries = {}; Q.S.charms = { own: [], on: null }; }); await lose(5); ok('a lost normal fight keeps its short end card', (await see('.endcard')) && !(await p.$('#e-prac'))); await lose(10); ok('a lost boss offers practice', await see('#e-prac'));
const missed = await p.evaluate(() => B.missed.length); await click('#e-prac'); let n = 0, slip = true; for (; n < 20 && !(await p.$('.endcard')); n++) { await p.waitForTimeout(60); await p.evaluate((g) => ans(g), !slip); slip = false; if (!(await see('#go-on'))) break; await click('#go-on'); await p.waitForTimeout(60); }
ok('a slip in practice brings the question back once', n === missed + 1, `${n} answers for ${missed} missed`); ok('practice ends with a rematch', (await p.textContent('.endcard')).includes('rematch')); ok('practice is not recorded as learned', await p.evaluate(() => Object.keys(Q.S.miss).some((k) => k.startsWith('10.')) || !B.missed.some((x) => x.qid)));
await click('#e-go'); await see('.atk:not(:disabled)'); ok('the rematch starts in a bubble, with a perfect quack and an extra heart', await p.evaluate(() => B.shield && Q.fight.charged(B) && B.hp === Q.hearts() + 1)); await lose(10); ok('the head start is used up', await p.evaluate(() => !(Q.S.prep || {})[10]));

if (+w < 760) { // the longest code question of the course, on a phone
  await start(25); await p.evaluate(() => { let best = null; for (const k in Q.content) for (const q of Q.content[k].questions) if (q.code && (!best || q.code.length > best.code.length)) best = q; const ask = Q.askQuestion; Q.askQuestion = (h, _, d) => ask(h, best, d); Q.askStep = (h, _, d) => ask(h, best, d); document.querySelector('.atk').click(); }); await p.waitForTimeout(300);
  const at = () => p.evaluate(() => { const r = document.querySelector('.powers').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 8, r.top + r.height / 2); return { top: r.top, bottom: r.bottom, hit: !!(e && e.closest('.powers')), tall: document.documentElement.scrollHeight > innerHeight + 40 }; });
  for (const y of [0, 0.5, 1]) { await p.evaluate((y) => scrollTo(0, y * (document.documentElement.scrollHeight - innerHeight)), y); await p.waitForTimeout(80); const r = await at(); ok(`powers can be reached at ${y * 100}% of a long question`, r.bottom <= +h + 1 && r.top > 0 && r.hit && r.tall, JSON.stringify(r)); }
  ok('nothing sticks out sideways', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); if (process.env.SHOT) { await p.evaluate(() => scrollTo(0, 200)); await p.screenshot({ path: process.env.SHOT }); }
}
console.log(bad ? bad + ' PROBLEMS' : 'battle ok'); await br.close(); process.exit(bad ? 1 : 0);
