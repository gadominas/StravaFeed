// 23. 😀 Not the same people every day: the app remembers when each person last got an emoji comment from you (sent here, or
//     seen in the feed), shows it on their line and in the queue, and 🕓 leaves out whoever had one in the last 1, 2, 3 or
//     5 days (2 to start with; a tap asks the AI once, after the last tap). Each person can be left out of emojis, or of
//     👍 All too: from their name, or in Settings › People; a file that wasn't read is never written over.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 23, title: 'Emoji dates and people left out', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors, sleep, savedSettings, sc } = H;
  const at = (days, hour = 21) => { const d = new Date(sc.now); d.setDate(d.getDate() - days); d.setHours(hour, 0, 0, 0); return +d; };
  const people = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('section.person')].map((s) => { let h = s.previousElementSibling; while (h && !h.matches('h2.sec')) h = h.previousElementSibling;
    return { pid: s.dataset.pid, name: s.querySelector('.pn b').textContent, done: !!s.querySelector('.person-k.done'), group: h.className.replace('sec ', ''), chip: (s.querySelector('.echip') || { getAttribute: () => '' }).getAttribute('aria-label'), tiny: s.querySelector('.tlast') && !s.querySelector('.tlast').hidden ? s.querySelector('.tlast').textContent : '' }; }));
  const saved = (emu) => { const k = [...emu.files.keys()].find((x) => /StravaFeed\/people\.json$/.test(x)); return k ? JSON.parse(emu.files.get(k).toString()) : null; };
  const rows = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('#esheet .emrow')].map((r) => ({ pid: r.querySelector('.emwho').dataset.epid, last: r.querySelector('.emlast').textContent, load: r.classList.contains('load') })));
  const ready = (emu) => until(async () => { const r = await rows(emu); return r.length > 0 && r.every((x) => !x.load); }, 15000);
  const heads = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('h2.sec')].map((h) => { let n = 0, e = h.nextElementSibling; while (e && e.matches('section.person')) { n++; e = e.nextElementSibling; } return { cls: h.className.replace('sec ', ''), said: +h.querySelector('span').textContent, n }; }));
  const wait = (emu) => text(emu, '#esheet .emwait');

  // who is waiting, from a first look
  const e0 = await opened(browser, { ai: fakeAI(), data: { people: {} } }, 'first look');   // not the demo's own emoji dates
  const all = await people(e0), todo = all.filter((x) => x.group === 'todo');
  check(todo.length >= 5 && todo.every((x) => /None yet/.test(x.chip)), `nobody waiting has had an emoji yet, and their line says so (${todo.length})`);
  await e0.close();
  const [A, B, C, D] = todo;
  const notes = { [A.pid]: { name: A.name, at: at(1), text: '🔥' }, [B.pid]: { name: B.name, at: at(2), text: '🌅' }, [C.pid]: { name: C.name, at: at(4), text: '💪' } };

  for (const density of ['comfortable', 'tiny']) {
    console.log('  · the mark on a line: ' + density);
    const e = await opened(browser, { ai: fakeAI(), density, data: { people: notes } }, density);
    const by = Object.fromEntries((await people(e)).map((x) => [x.pid, x]));
    check(/Yesterday/.test(by[A.pid].chip) && /2 days ago/.test(by[B.pid].chip) && /4 days ago/.test(by[C.pid].chip) && /None yet/.test(by[D.pid].chip), 'yesterday, 2 days ago, 4 days ago, none yet (days on the calendar)');
    if (density === 'tiny') {
      check(by[A.pid].tiny === '😀1d' && by[C.pid].tiny === '😀4d' && by[D.pid].tiny === '', 'Tiny shows it on the 💬: 😀1d, 😀4d, nothing for none');
      const clear = await pg(e).evaluate(() => [...document.querySelectorAll('section.person.tiny')].every((s) => { const b = s.querySelector('.tlast'); if (b.hidden) return true; const r = b.getBoundingClientRect(); return ['.pn', '.tmore', '.twx'].map((q) => s.querySelector(q)).filter(Boolean).every((o) => { const q = o.getBoundingClientRect(); return q.right <= r.left + 1 || q.left >= r.right - 1 || q.bottom <= r.top + 1 || q.top >= r.bottom - 1; }); }));
      check(clear, 'without covering anything else');
    }
    noErrors(e); await e.close();
  }
  {
    console.log('  · 🕓 the delay');
    const ai = fakeAI(), auth = { ai, data: { people: notes }, settings: { cfg: { emojiShare: 100 } } };
    const e = await opened(browser, auth, 'delay');
    await tap(e, '.hdr [data-act="emoji-open"]'); check(await ready(e), 'the queue opens');
    const pids = async () => (await rows(e)).map((r) => r.pid);
    check(/No emoji for 2d/.test(await wait(e)), '2 days to start with');
    check(await pg(e).evaluate(() => { const w = document.querySelector('#esheet .emwait'); return w.scrollWidth <= w.clientWidth + 1 && [...document.querySelectorAll('#esheet .emctl button')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }); }), 'the button fits its text');
    let p = await pids();
    check(!p.includes(A.pid) && p.includes(B.pid) && p.length === todo.length - 1, 'yesterday\'s is left out, the one from two days ago is back');
    check(/1 had an emoji in the last 2 days/.test(await text(e, '#emout')), 'and it says why someone isn\'t picked');
    check((await rows(e)).find((r) => r.pid === B.pid).last === '😀 2 days ago', 'each row says when the last one was');
    let calls = ai.of('emoji').length;
    await tap(e, '#esheet [data-act="emo-wait"]');
    check(/3d/.test(await wait(e)), 'a tap: 3 days');
    await tap(e, '#esheet [data-act="emo-wait"]');
    check(/5d/.test(await wait(e)), 'another: 5 days');
    check(await ready(e), 'the queue is picked again'); p = await pids();
    check(![A, B, C].some((x) => p.includes(x.pid)) && p.length === todo.length - 3, 'now all three are left out');
    check(ai.of('emoji').length === calls + 1, 'two quick taps ask the AI once');
    await tap(e, '#esheet [data-act="emo-wait"]'); check(/Anyone/.test(await wait(e)), 'then anyone');
    check(await until(async () => (await pids()).length === todo.length && (await ready(e)), 8000), 'and everyone is back in');
    await tap(e, '#esheet [data-act="emo-wait"]'); check(/1d/.test(await wait(e)), 'and round to 1 day');
    await ready(e); check((await pids()).length === todo.length, 'yesterday is long enough for 1 day');
    check(await until(() => ((savedSettings(e) || {}).cfg || {}).emojiWait === 1, 4000), 'the choice is kept');
    // sending notes it
    await tap(e, `#esheet .emrow:has([data-epid="${D.pid}"]) [data-act="emo-send"]`);
    check(await until(() => ((saved(e) || {})[D.pid] || {}).at > at(0, 0), 8000), 'sending one is remembered');
    check(/Today/.test((await people(e)).find((x) => x.pid === D.pid).chip), 'and shows on their line');
    await tap(e, '#esheet [data-act="emo-new"]'); await ready(e);
    check(!(await pids()).includes(D.pid), 'so the next pick leaves them out');
    noErrors(e); await e.close();
  }
  {
    console.log('  · nobody left');
    const ai = fakeAI(), recent = Object.fromEntries(todo.map((x) => [x.pid, { name: x.name, at: at(1), text: '🔥' }]));
    const e = await opened(browser, { ai, data: { people: recent } }, 'nobody');
    await tap(e, '.hdr [data-act="emoji-open"]'); await sleep(500);
    check(/Nobody left to pick\. Tap 🕓/.test(await text(e, '#esheet .msb')) && ai.of('emoji').length === 0, 'it says so, and asks the AI nothing');
    noErrors(e); await e.close();
  }
  {
    console.log('  · leaving people out');
    const ai = fakeAI(), kudos = [], strava = { kudos };
    const e = await opened(browser, { ai, strava, data: { people: {} }, settings: { cfg: { emojiShare: 100 } } }, 'left out');
    const rule = async (v) => { await until(() => has(e, '#psheet .prule'), 3000); await tap(e, `#psheet [data-act="person-rule"][data-v="${v}"]`); await until(async () => !(await has(e, '#psheet .prule')), 5000); };
    const n = todo.length;
    await tap(e, `section.person[data-pid="${A.pid}"] .echip`);
    check(await until(() => has(e, '#psheet .prule'), 3000) && await pg(e).locator('#psheet .prule').count() === 3, 'tapping the 😀 under a name offers three choices');
    await rule('emoji');
    let a = (await people(e)).find((x) => x.pid === A.pid);
    check(a.group === 'todo' && /Off/.test(a.chip) && (saved(e)[A.pid] || {}).rule === 'emoji', 'Kudos only: still waiting for kudos, marked, and kept');
    await tap(e, `section.person[data-pid="${B.pid}"] .echip`); await rule('all');
    let h = await heads(e);
    check((await people(e)).find((x) => x.pid === B.pid).group === 'skip' && h.every((x) => x.said === x.n) && h.map((x) => x.cls).join() === 'todo,given,skip', 'Neither: they move to a “Left out” group, and the numbers follow');
    check(new RegExp(`All ${n - 1}$`).test(await text(e, '.hdr .allk')), '👍 All counts one less');
    await tap(e, '.hdr [data-act="emoji-open"]'); await ready(e);
    let r = (await rows(e)).map((x) => x.pid);
    check(!r.includes(A.pid) && !r.includes(B.pid) && r.length === n - 2, 'neither is in the emoji queue');
    await tap(e, `#esheet .emwho[data-epid="${C.pid}"]`); await rule('emoji');
    check(!(await rows(e)).some((x) => x.pid === C.pid) && await has(e, '#esheet .emrow'), 'a name in the queue does the same, and leaves the rest of the queue');
    await tap(e, '#esheet [data-act="emo-close"]');
    await tap(e, '.hdr [data-act="settings"]'); await until(() => has(e, '#peopleadd'), 5000);
    check(await pg(e).locator('#cfgsheet [data-act="person"]').count() === 3, 'Settings › People lists the three');
    await pg(e).locator('#peopleadd').selectOption(D.pid); await rule('all');
    check(await until(() => pg(e).locator('#cfgsheet [data-act="person"]').count().then((c) => c === 4), 4000), 'and can add someone');
    await tap(e, `#cfgsheet [data-act="person"][data-epid="${D.pid}"]`); await rule('');
    await tap(e, `#cfgsheet [data-act="person"][data-epid="${A.pid}"]`); await rule('');
    check(await until(() => pg(e).locator('#cfgsheet [data-act="person"]').count().then((c) => c === 2), 4000) && (await people(e)).find((x) => x.pid === D.pid).group === 'todo', 'or take them back in');
    await tap(e, '#cfgsheet [data-act="cfgclose"]');
    h = await heads(e); check(h.every((x) => x.said === x.n), 'the groups still add up');
    await tap(e, '.hdr [data-act="kudo-all"]'); await tap(e, '.hdr [data-act="kudo-all"]');
    check(await until(async () => (await people(e)).filter((x) => x.group === 'todo').every((x) => x.done), 20000) && !(await people(e)).find((x) => x.pid === B.pid).done, '👍 All reaches everyone but the one left out');
    await until(() => pg(e).evaluate(() => document.getElementById('kov').hidden), 8000);
    await tap(e, `section.person[data-pid="${B.pid}"] .person-k`);
    check(await until(async () => (await people(e)).find((x) => x.pid === B.pid).done, 8000), 'their own 👍 still works');
    noErrors(e); await e.close();
  }
  {
    console.log('  · opened again');
    const e = await opened(browser, { ai: fakeAI(), data: { people: { [B.pid]: { name: B.name, rule: 'all' }, [A.pid]: { name: A.name, rule: 'emoji', at: at(200) }, 999: { name: 'Long Ago', at: at(200) } } } }, 'again');
    const h = await heads(e);
    check(h.some((x) => x.cls === 'skip' && x.n === 1) && h.every((x) => x.said === x.n) && new RegExp(`All ${todo.length - 1}$`).test(await text(e, '.hdr .allk')), 'the choices are still there');
    await tap(e, `section.person[data-pid="${B.pid}"] .echip`); await until(() => has(e, '#psheet .prule'), 3000); await tap(e, '#psheet [data-act="person-rule"][data-v=""]');
    check(await until(async () => (await people(e)).find((x) => x.pid === B.pid).group === 'todo', 5000) && !(await heads(e)).some((x) => x.cls === 'skip'), 'taking the last one back in removes the empty group');
    check(saved(e)[A.pid] && !saved(e)[999], 'old dates are cleared away, choices never');
    noErrors(e); await e.close();
  }
} };
