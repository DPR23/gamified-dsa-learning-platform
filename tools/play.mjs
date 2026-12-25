// A bot that plays through levels with real mouse clicks, so a covered button is a failure.
// node tools/play.mjs <levels e.g. 1,2,10 or 1-20> [skill 0..1] [w] [h] [stages learn,drill,battle,code] [shotDir]
import { open, tap, play, finish } from './lib.mjs';
const [, , lv = '1', skill = '0.85', w = 1280, h = 860, stages = 'learn,drill,battle,code', shots] = process.argv;
const levels = lv.split(',').flatMap((x) => { const [a, b] = x.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
let errs = 0, seed = 7, where = ''; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, no = (...a) => { errs++; console.log(...a); };
const p = await open({ w: +w, h: +h, speed: 8 });

const check = async (tag) => {
  const o = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, t = document.querySelector('#screen').innerText, m = /.{0,50}(\bundefined\b(?! behaviou?r)|\bNaN\b|\[object \w).{0,40}/.exec(t);
    const wide = document.documentElement.scrollWidth > W + 1 ? [...document.querySelectorAll('#screen *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 2 && getComputedStyle(e).position !== 'absolute' && !e.closest('svg') && !e.closest('.v-code,.edw,pre'); }).slice(0, 2).map((e) => e.className || e.tagName) : null;
    return { wide, bad: m && m[0] };
  });
  if (o.wide) no('SIDEWAYS', tag, JSON.stringify(o.wide)); if (o.bad) console.log('TEXT?', tag, o.bad);
};
const snap = async (n) => shots && p.screenshot({ path: `${shots}/${n}.png` });
const has = (n, st) => p.evaluate(([n, st]) => { const C = Q.content[n]; return !!C && (st !== 'drill' || !!Q.level(n).drill) && (st !== 'code' || !!(C.code && (C.code.sig || C.code.methods))); }, [n, st]);

const learn = async () => {
  for (let i = 0; i < 20; i++) {
    await check(where + ' card ' + i); const b = await p.evaluate(() => (document.querySelector('#l-next') || {}).textContent); if (!b) return;
    if (!(await tap(p, '#l-next', where))) return no('STUCK', where, 'card', i); if (b.startsWith('Done')) return p.waitForTimeout(200);
    await p.waitForTimeout(410); /* two clicks in one spot within 400 ms count as one */
  }
};
const code = async (n) => {
  await p.evaluate((n) => { const e = document.querySelector('.edt'); e.value = Q.content[n].code.sol; e.dispatchEvent(new Event('input', { bubbles: true })); }, n); await tap(p, '#c-run', where);
  try { await p.waitForSelector('#c-out .res', { timeout: 60000 }); if (!(await p.$('#c-out .res.good'))) no('CODE', where, (await p.innerText('#c-out')).slice(0, 300)); } catch { no('CODE', where, 'no answer after 60 s'); }
  await check(where);
};
const fight = async (st, n) => {
  let k = 0, stuck = 0, before = ''; const t0 = Date.now();
  for (;;) {
    const s = await p.evaluate(() => bot.state()); if (s === 'end') break;
    if (s === 'atk') await check(where + ' q');
    if (s === 'go') await tap(p, '#go-on', where); else if (s === 'atk') await tap(p, `.atk:nth-child(${1 + Math.floor(rnd() * 3)})`, where); else if (s === 'ask') await play(p, rnd() < +skill, where);
    if (shots && k === 6) await snap(`${st}-${n}-${w}`);
    const now = await p.evaluate(() => bot.state() + bot.n); stuck = now === before ? stuck + 1 : 0; before = now;
    if (stuck > 40 || ++k > 3000) { no(stuck > 40 ? 'STUCK' : 'ENDLESS', where, now, (await p.innerText('#screen')).slice(0, 300)); break; }
    await p.waitForTimeout(stuck > 5 ? 420 : stuck ? 40 : 10); /* 420: past the guard against double clicks */
  }
  await check(where + ' end'); console.log(where, '-', await p.evaluate(() => (document.querySelector('.endcard h2') || {}).innerText), `(${((Date.now() - t0) / 1000).toFixed(1)} s)`); if (shots) await snap(`${st}-${n}-${w}-end`);
};

for (const n of levels) for (const st of stages.split(',')) {
  where = `level ${n} ${st}`; if (!(await has(n, st))) { if (st === 'code') console.log(where, '- not in C++ yet'); continue; }
  await p.evaluate(([st, n]) => Q.start(st, n), [st, n]); await p.waitForTimeout(80);
  await (st === 'learn' ? learn() : st === 'code' ? code(n) : fight(st, n));
}
if (errs) console.log(errs + ' problems while playing');
await finish('play ' + lv); if (errs) process.exitCode = 1;
