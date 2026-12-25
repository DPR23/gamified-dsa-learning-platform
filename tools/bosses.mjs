// All ten bosses, won and lost, with the powers used as soon as they can be paid for, and the rule of each boss checked along the way. node tools/bosses.mjs [first] [last] [w] [h]
import { open, ok, finish, until, tap } from './lib.mjs';
const [, , a = 1, b = 10, w = 1280, h = 860] = process.argv;
const POW = { swap: 2, quack: 2, bubble: 4, preen: 3 };
for (let r = +a; r <= +b; r++) {
  const n = r * 10, p = await open({ w: +w, h: +h, speed: 6, save: { charms: { own: [], on: null } } }), gim = await p.evaluate((r) => Q.regions[r - 1].boss.gimmick, r);
  for (const win of [true, false]) {
    const used = {}, odd = new Set(); let turns = 0, seen = {}; await p.evaluate((n) => Q.start('battle', n), n);
    for (let k = 0; k < 900; k++) {
      const s = await until(p, ['atk', 'ask', 'go', 'end'], 9000); if (s === 'end') break; if (s.includes('timed')) { odd.add('stopped: ' + s); break; }
      const v = await p.evaluate(() => ({ h: bot.hearts(), f: bot.feathers(), foe: bot.foe(), web: (document.querySelector('.pow.webbed') || { dataset: {} }).dataset.pow, pow: [...document.querySelectorAll('.pow')].map((x) => [x.dataset.pow, !x.getAttribute('aria-disabled')]), txt: document.querySelector('#stage').innerText, clock: (document.querySelector('#bclock') || {}).textContent }));
      if (!(v.h >= 0 && v.foe >= 0 && v.f >= 0 && v.f <= 8)) odd.add(`numbers: hearts ${v.h}, foe ${v.foe}, feathers ${v.f}`); if (/undefined|NaN|\[object/.test(v.txt.replace(/undefined behaviou?r/g, ''))) odd.add('text: ' + v.txt.match(/.{0,30}(undefined|NaN|\[object).{0,20}/)[0]); if (v.web) seen.web = 1; if (v.clock) seen.clock = 1;
      if (s === 'go') { await p.evaluate(() => document.querySelector('#go-on')?.click()); continue; }
      // a power that has not been used yet, as soon as it can be paid for
      const pick = win && v.pow.find(([id, free]) => free && !used[id] && (id === 'swap' || id === 'quack' ? s === 'ask' : true));
      if (pick) { const q0 = await p.evaluate(() => bot.n); if (await tap(p, `[data-pow="${pick[0]}"]`, `boss ${n}`)) { used[pick[0]] = 1; await p.waitForTimeout(80); const v2 = await p.evaluate(() => ({ f: bot.feathers(), n: bot.n, h: bot.hearts() })); if (v.f - v2.f !== POW[pick[0]]) odd.add(`${pick[0]} cost ${v.f - v2.f} feathers, not ${POW[pick[0]]}`); if (pick[0] === 'swap') { await until(p, ['ask'], 4000); if ((await p.evaluate(() => bot.n)) === q0) odd.add('swap brought no new question'); } if (pick[0] === 'preen' && v2.h !== v.h + 1) odd.add('preen gave no heart'); continue; } }
      if (s === 'atk') { turns++; const f0 = v.foe; seen.foe = f0; await p.evaluate((k) => { const l = [...document.querySelectorAll('.atk')]; l[k % l.length]?.click(); }, k); if (gim === 'shuffle') seen.shuffle = 1; continue; }
      const good = win ? (turns % 6 !== 3 || !!used.preen) : turns % 5 === 0; seen.good = good;
      await p.evaluate((g) => bot.answer(g), good); await until(p, ['atk', 'go', 'end'], 9000);
    }
    const e = await p.evaluate(() => ({ t: (document.querySelector('.endcard h2') || {}).innerText || '(no end card)', won: !!document.querySelector('.endcard.win'), star: ((Q.S.stars[Q.regions.length ? +location.hash : 0] || 0), Q.S.bugs) })); const caught = await p.evaluate((n) => !!Q.S.bugs[n], n);
    ok(`boss ${n} (${gim}) ${win ? 'won' : 'lost'} after ${turns} turns${win ? ', powers: ' + (Object.keys(used).join(' ') || 'none') : ''}: ${e.t}`, !odd.size && (win ? e.won && caught : !e.won), [...odd].join(' | ') || e.t);
    if (win) { ok(`boss ${n}: at least two powers were used`, Object.keys(used).length >= 2, Object.keys(used).join(' ')); if (gim === 'web') ok('the web holds a power', seen.web); if (gim === 'clock') ok('the clock shows', seen.clock); }
    if (win && (await p.$('#loot .charm'))) { await tap(p, '#loot .charm'); await p.waitForTimeout(100); ok(`boss ${n}: a charm can be taken and is worn`, await p.evaluate(() => Q.S.charms.own.length === 1 && Q.S.charms.on === Q.S.charms.own[0])); await p.evaluate(() => { Q.S.bugs = {}; }); }
    if (!win) { const again = await p.$('#e-go'); ok(`boss ${n}: a lost fight can be fought again`, !!again); if (again) { await tap(p, '#e-go'); ok(`boss ${n}: and starts with full health`, (await until(p, ['atk'])) === 'atk' && (await p.evaluate(() => bot.hearts() >= 3 && !document.querySelector('.endcard')))); } }
  }
  await p.context().close();
}
await finish(`bosses ${a}-${b}`);
