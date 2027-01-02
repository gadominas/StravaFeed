// 24. 😀 Emoji comments the app didn't send itself (before it kept dates, or from the Strava app): Strava's feed brings few
//     comments or none, so the comments themselves are read quietly, five days back once a day; each date shows on the
//     line, the 💬 count is put right, and they leave the queue. “I already sent one today” covers what can't be seen.
//     🏃 Long runs: the distance of a run of 10 km or more stands out in every layout, on one line; the number is set in Settings.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 24, title: 'Emoji dates from Strava, and long runs', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors, sleep, savedSettings, sc } = H;
  const ME = 1000001, log = (emu) => String([...emu.files.entries()].filter(([k]) => /log/i.test(k)).map(([, v]) => v).join('\n'));
  const saved = (emu) => { const k = [...emu.files.keys()].find((x) => /StravaFeed\/people\.json$/.test(x)); return k ? JSON.parse(emu.files.get(k).toString()) : {}; };
  const file = (emu, n) => { const k = [...emu.files.keys()].find((x) => x.endsWith(`StravaFeed/${n}.json`)); return k ? JSON.parse(emu.files.get(k).toString()) : null; };
  const e0 = await opened(browser, { ai: fakeAI(), density: 'tiny' }, 'first look');
  const todo = await pg(e0).evaluate(() => [...document.querySelectorAll('section.person')].filter((s) => !s.querySelector('.person-k.done')).map((s) => ({ pid: s.dataset.pid, act: s.querySelector('.act').dataset.id, name: s.querySelector('.pn b').textContent, cc: +s.querySelector('.cc').textContent })));
  await e0.close();
  const [A, B, C, D] = todo, iso = (min) => new Date(+new Date(sc.now) - min * 60000).toISOString();
  const by = (id, name, txt, min) => ({ id: Math.round(min * 7 + id % 97), athlete_id: id, athlete: { id, firstname: name.split(' ')[0], lastname: name.split(' ')[1], name, profile_medium: '' }, text: txt, created_at: iso(min) });
  const other = by(2000999, 'Some One', '🔥🔥', 30);
  const pad = (n) => Array.from({ length: n }, (_, i) => by(2000900 + i, 'Friend ' + 'abcdefghijkl'[i % 12] + 'x', 'Nice', 60 + i));
  const lists = { [A.act]: pad(A.cc).concat(by(ME, 'Me Myself', '💗✨!', 20)), [B.act]: [by(ME, 'Me Myself', 'Great run 💗', 25)], [C.act]: [other] };
  const asked = [];
  const routes = [{ match: /strava\.com\/feed\/activity\/\d+\/comments/, respond: (req) => { const id = /activity\/(\d+)/.exec(req.url)[1]; asked.push(id); return { json: lists[id] || [] }; } }];
  {
    console.log('  · emojis the app didn\'t send');
    const e = await opened(browser, { ai: fakeAI(), density: 'tiny', routes, data: { people: {} }, settings: { cfg: { emojiShare: 100 } } }, 'looked up');
    const mark = (x) => pg(e).evaluate((pid) => { const m = document.querySelector(`section.person[data-pid="${pid}"] .tlast`); return m.hidden ? '' : m.textContent; }, x.pid);
    check(await until(async () => (await mark(A)) === '😀0d', 20000), 'one found in Strava\'s comments shows on their line');
    check(await until(() => /emoji dates: comments read on \d+ of \d+ activities, 5 days back \(\d+ had any in the feed\); 1 new date/.test(log(e)), 20000), 'the log says what was read');
    check((saved(e)[A.pid] || {}).text === '💗✨', 'and is kept');
    check(await mark(B) === '' && await mark(C) === '', 'words with an emoji, or someone else\'s emojis, don\'t count');
    check(await pg(e).evaluate((id) => +document.querySelector(`.act[data-id="${id}"] .cc`).textContent, A.act) === A.cc + 1, 'the 💬 number is put right');
    await tap(e, '.hdr [data-act="emoji-open"]'); await until(() => has(e, '#esheet .emrow'), 8000);
    check(!(await has(e, `#esheet [data-epid="${A.pid}"]`)) && await has(e, `#esheet [data-epid="${D.pid}"]`), 'they aren\'t picked');
    await until(() => pg(e).evaluate(() => !document.querySelector('#esheet .emrow.load')), 10000);
    await pg(e).evaluate(([pid, at]) => window.__people({ [pid]: { name: 'x', at, text: '🔥', rule: '' } }), [D.pid, +new Date(sc.now) - 60000]);
    check(!(await has(e, `#esheet [data-epid="${D.pid}"]`)) && await has(e, '#esheet .emrow'), 'one found while the queue is open leaves it');
    await tap(e, '#esheet [data-act="emo-close"]');
    const seen = file(e, 'emoji-seen'), n = asked.length;
    check(seen && seen.deep && Object.keys(seen.ids).length >= todo.length, 'what was read is remembered');
    noErrors(e); await e.close();
    const e2 = await opened(browser, { ai: fakeAI(), density: 'tiny', routes, data: { 'emoji-seen': seen, people: saved(e) } }, 'again');
    await sleep(5000);
    check(asked.length === n, 'opening again soon asks nothing twice');
    console.log('  · I already sent one today');
    await tap(e2, `section.person[data-pid="${B.pid}"] .chev`); await tap(e2, `section.person[data-pid="${B.pid}"] .echip`);
    await until(() => has(e2, '#psheet .psent'), 3000); await tap(e2, '#psheet .psent');
    check(await until(() => (saved(e2)[B.pid] || {}).at > 0, 5000) && await pg(e2).evaluate((pid) => document.querySelector(`section.person[data-pid="${pid}"] .tlast`).textContent, B.pid) === '😀0d', 'one tap marks today');
    await tap(e2, `section.person[data-pid="${B.pid}"] .echip`); await until(() => has(e2, '#psheet .prule'), 3000);
    check(!(await has(e2, '#psheet .psent')), 'and then the button is gone');
    noErrors(e2); await e2.close();
  }
  for (const density of ['tiny', 'compact', 'comfortable']) {
    console.log('  · long runs: ' + density);
    const look = (emu) => pg(emu).evaluate((d) => [...document.querySelectorAll('section.person .act')].map((a) => {
      const km = [...a.querySelectorAll('.st')].find((s) => /distance/i.test(s.textContent)), s = a.closest('section.person');
      return { run: /🏃|⛰/.test(a.querySelector('.emo').textContent), km: km ? parseFloat(km.querySelector('b').textContent) : 0, stat: !!km && km.classList.contains('long'), tag: (a.querySelector('.early.lr') || {}).textContent || '',
        chip: d === 'compact' ? !!a.querySelector('.ind .ic.long') : d === 'tiny' ? !!s.querySelector('.pn .ic.long') : null, first: s.querySelector('.act') === a, single: s.querySelectorAll('.act').length === 1 };
    }), density);
    const e = await opened(browser, { ai: fakeAI(), density }, density);
    let l = await look(e); const want = (from) => (x) => x.run && Math.round(x.km * 10) / 10 >= from;
    check(l.some(want(10)) && l.some((x) => x.run && x.km && !want(10)(x)) && l.some((x) => !x.run && x.km >= 10), `there are long runs, short runs and long rides (${l.filter(want(10)).length} long)`);
    check(l.every((x) => x.stat === want(10)(x) && (x.tag === '🏃 10K+') === want(10)(x)), 'only runs of 10 km or more are highlighted, with a 10K+ tag');
    await sleep(4000);   // the details (heart rate and more) are in
    const size = pg(e).viewportSize(), bad = [];
    for (const width of [440, 390, 320]) for (const ts of [1, 1.25]) {
      await pg(e).setViewportSize({ width, height: 900 });
      bad.push(...await pg(e).evaluate(([w, t]) => {
        document.documentElement.style.setProperty('--ts', t);
        const out = [], box = (x) => x.getBoundingClientRect(), lines = (x) => { const g = document.createRange(); g.selectNodeContents(x); return new Set([...g.getClientRects()].map((c) => Math.round(c.top))).size; };
        document.querySelectorAll('.st.long').forEach((st) => { for (let x = st.parentNode; x && x !== document.body; x = x.parentNode) if (getComputedStyle(x).display === 'none') { x.style.display = x.classList.contains('stats') ? 'grid' : 'block'; x.dataset.shown = '1'; } });
        document.querySelectorAll('.st.long').forEach((st) => {
          const b = st.querySelector('b'), was = b.textContent;
          for (const v of ['10.00 km', '42.20 km', '100.00 km']) {
            b.textContent = v; const r = box(b), all = [...st.parentNode.children], row = all.filter((o) => o !== st && Math.abs(box(o).top - box(st).top) < 1);
            if (!r.width) { out.push('not shown'); continue; }
            if (lines(b) !== 1) out.push(v + ' on two lines');
            if (row.some((o) => box(o).left > r.left && box(o).left < r.right + 1)) out.push(v + ' runs into the next number');
            if (row.some((o) => lines(o.querySelector('b')) === 1 && Math.abs(box(o.querySelector('small')).top - box(st.querySelector('small')).top) > 1.5)) out.push(v + ' label out of line');
          }
          b.textContent = was;
        });
        return [...new Set(out)].map((o) => `${o} (${w} wide, text ${t})`);
      }, [width, ts]));
      if (process.env.SHOT && ts === 1 && width === 440) { await pg(e).evaluate(() => document.querySelector('.st.long').scrollIntoView({ block: 'center' })); await pg(e).screenshot({ path: `/tmp/badge-${density}.png` }); }
    }
    await pg(e).evaluate(() => { document.documentElement.style.setProperty('--ts', 1); document.querySelectorAll('[data-shown]').forEach((x) => { x.style.display = ''; delete x.dataset.shown; }); }); await pg(e).setViewportSize(size);
    check(!bad.length, 'the highlighted distance stays on one line, beside the other numbers' + (bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''));
    if (density !== 'comfortable') check(l.filter((x) => density === 'compact' || x.single).every((x) => x.chip === want(10)(x)), 'on the folded line too');
    if (density === 'tiny') {
      await tap(e, '.hdr [data-act="settings"]'); await until(() => has(e, '#cfgsheet'), 5000);
      const set = async (v) => { const i = pg(e).locator('#cfgsheet .cfgin[data-k="longRun"]'); if (await i.count()) { await i.fill(String(v)); await i.dispatchEvent('change'); } else await pg(e).evaluate((x) => send('cfg', { k: 'longRun', v: x }, setState), v); await until(() => ((savedSettings(e) || {}).cfg || {}).longRun === v, 4000); };
      await set(15); await tap(e, '#cfgsheet [data-act="cfgclose"]');
      check(await until(async () => { l = await look(e); return l.length && l.every((x) => x.stat === want(15)(x)); }, 10000), 'set to 15 in Settings, the page follows');
      check(l.filter(want(15)).every((x) => x.tag === '🏃 15K+'), 'and so does the tag');
      await tap(e, '.hdr [data-act="settings"]'); await until(() => has(e, '#cfgsheet'), 5000); await set(0); await tap(e, '#cfgsheet [data-act="cfgclose"]');
      check(await until(async () => { l = await look(e); return l.length && !l.some((x) => x.stat || x.tag); }, 10000), '0 turns it off');
    }
    noErrors(e); await e.close();
  }
} };
