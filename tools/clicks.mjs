// Clumsy hands: double clicks, held keys, and layers that lie on top of things. node tools/clicks.mjs [w] [h]
import { open, ok, finish, until, tap } from './lib.mjs';
const [, , w = 0, h = 0] = process.argv; const sizes = +w ? [[+w, +h]] : [[1280, 860], [360, 740]], N = 6;
for (const [w, h] of sizes) {
  const p = await open({ w, h }), at = `${w}x${h}`;
  const dbl = async (sel) => { const s = await p.evaluate((sel) => bot.spot(sel), sel); if (!s.x) return ok(`${at}: ${sel} can be pressed`, false, s), false; await p.mouse.click(s.x, s.y); await p.waitForTimeout(110); await p.mouse.click(s.x, s.y); return true; };
  const fight = async (k) => { await p.evaluate((n) => Q.start('battle', n), [21, 23, 31, 41, 61, 91][k]); await until(p, ['atk']); await p.waitForTimeout(420); /* past the guard against double clicks */ };
  const hits = {}; const add = (k, bad) => { (hits[k] = hits[k] || [0, 0])[1]++; if (bad) hits[k][0]++; };
  for (let k = 0; k < N; k++) {
    await fight(k); await dbl(`.atk:nth-child(${1 + (k % 3)})`); await p.waitForTimeout(60); add('on an attack answers the question too', await p.evaluate(() => bot.cur && bot.cur.h.classList.contains('answered')));
    await fight(k); await tap(p, '.atk'); await until(p, ['ask']); await p.waitForTimeout(80); let l = await p.evaluate(() => bot.plan(false)); if (l.length === 1) { await dbl(l[0].tap); await p.waitForTimeout(700); add('on a wrong answer presses Continue too', (await p.evaluate(() => bot.state())) !== 'go'); }
    await fight(k); await tap(p, '.atk'); await until(p, ['ask']); await p.evaluate(() => bot.answer(false)); await until(p, ['go']); await p.waitForTimeout(600); await dbl('#go-on'); await p.waitForTimeout(100); add('on Continue picks an attack too', !['atk', 'end'].includes(await p.evaluate(() => bot.state())));
    await p.evaluate((n) => Q.start('drill', n), 21 + k); await p.waitForTimeout(150); l = await p.evaluate(() => (bot.cur.s.kind === 'num' ? [] : bot.plan(false))); if (l.length) { await dbl(l[0].tap); await p.waitForTimeout(250); add('on a wrong drill step presses Go on too', !(await p.$('#go-on'))); }
  }
  for (const k in hits) ok(`${at}: a double click ${k}: ${hits[k][0]} of ${hits[k][1]}`, !hits[k][0]);
  { // two quick taps on two order lines are two answers, and must both count
    const n = await p.evaluate(() => { for (let n = 1; n <= 100; n++) { const q = Q.content[n] && Q.content[n].questions.find((x) => x.t === 'order'); if (q) { document.querySelector('#screen').innerHTML = '<div id="arena"></div>'; Q.askQuestion(document.querySelector('#arena'), q, () => {}, {}); return q.lines.length; } } return 0; });
    if (n) { await p.waitForTimeout(450); for (let i = 0; i < 2; i++) { const s = await p.evaluate(() => bot.spot('[data-p]:not([disabled])')); await p.mouse.click(s.x, s.y); await p.waitForTimeout(150); } ok(`${at}: two quick taps place two order lines`, (await p.$$('[data-k]')).length === 2, String((await p.$$('[data-k]')).length)); }
  }
  await fight(0); const h0 = await p.evaluate(() => [bot.hearts(), bot.n]); for (let k = 0; k < 30; k++) { await p.keyboard.down('1'); await p.waitForTimeout(33); } await p.keyboard.up('1');
  const r = await p.evaluate(() => [bot.hearts(), bot.n, bot.state()]); ok(`${at}: a held key 1 picks an attack and nothing more`, r[0] === h0[0] && r[1] <= h0[1] + 1 && r[2] === 'ask', [h0, r]);
  for (const s of ['river', 'daily', 'log', 'pad', 'battle', 'code']) {
    await p.evaluate((s) => (s === 'battle' || s === 'code' ? Q.start(s, 1) : Q.go(s)), s); await p.waitForTimeout(250); await p.evaluate(() => { document.querySelector('#toasts').replaceChildren(); });
    const o = await p.evaluate(() => { const o = {}; for (let x = 10; x < innerWidth; x += 30) for (let y = 10; y < innerHeight; y += 30) { const e = document.elementFromPoint(x, y), c = e && e.closest('#toasts,#fx,#shore'); if (c) o[c.id] = (o[c.id] || 0) + 1; } return o; });
    ok(`${at} ${s}: no decoration layer takes taps`, !Object.keys(o).length, o);
  }
  await p.context().close();
}
await finish('clicks');
