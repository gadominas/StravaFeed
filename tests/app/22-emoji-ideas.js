// 22. 😀 Emoji ideas in the comment sheet: next to ✨ Suggest comments, six emoji-only ideas for that activity, also when it
//     already has your kudos; letters are dropped and repeats left out; ↻ asks for others; what you've typed stays in front
//     of the emoji; words are one tap away; an emoji comment doesn't teach Learn my style.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 22, title: 'Emoji ideas in the comment sheet', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors } = H;
  const list = (emu) => pg(emu).locator('#csheet .sug.em').allTextContents();
  const value = (emu) => pg(emu).locator('#csheet textarea').inputValue();
  const sent = (emu) => { const k = [...emu.files.keys()].find((x) => /sent-comments\.json$/.test(x)); return k ? emu.files.get(k).toString() : ''; };
  let n = 0;
  const ai = fakeAI({ emoji: () => (++n === 1 ? ['🏃💨', 'Nice 🌅!!', '🏃💨', '💪🔥', '🧊🥶', '👏👏', '🦾', 'wow'] : ['🚀', '🏃💨', '🐎💨', '🎉🥳', '⚡', '🌲🏃', '☕🙌']) });
  const auth = { ai, posted: [] };
  const emu = await opened(browser, auth, 'emoji ideas');
  const id = await pg(emu).evaluate(() => document.querySelector('section.person .person-k.done').dataset.kudo);
  await tap(emu, `.act[data-id="${id}"] [data-act="toggle-comment"]`); await until(() => has(emu, '#csheet .sgem'), 5000);
  const row = await pg(emu).evaluate(() => [...document.querySelectorAll('#csheet .sgrow .sgo')].map((b) => { const r = b.getBoundingClientRect(); return { top: r.top, h: r.height, fits: b.scrollWidth <= b.clientWidth + 1 }; }));
  check(row.length === 2 && Math.abs(row[0].top - row[1].top) < 1 && row.every((r) => r.fits && r.h >= 44), '😀 Emoji sits next to ✨ Suggest comments, both readable');
  await tap(emu, '#csheet .sgem');
  check(await until(async () => (await list(emu)).length > 0, 10000), 'ideas come, also for someone who already has your kudos');
  check((await list(emu)).join() === '🏃💨,🌅,💪🔥,🧊🥶,👏👏,🦾', `emoji only, no repeats (${(await list(emu)).join(' ')})`);
  check(ai.calls.length === 1 && ai.of('emoji').length === 1 && 'sport' in JSON.parse(ai.of('emoji')[0].user), 'one AI request, with the activity');
  check(!(await has(emu, '#csheet .sgem')) && await has(emu, '#csheet .sgo') && await has(emu, '#csheet .again'), '↻ takes the button\'s place, words stay one tap away');
  await tap(emu, '#csheet .sug.em >> nth=2');
  check(await value(emu) === '💪🔥', 'a tap puts it in the box');
  await pg(emu).locator('#csheet textarea').fill('Great run'); await pg(emu).locator('#csheet textarea').dispatchEvent('input');
  await tap(emu, '#csheet .sug.em >> nth=0'); await tap(emu, '#csheet .sug.em >> nth=1');
  check(await value(emu) === 'Great run 🌅', 'after your own words, and another pick replaces only the emoji');
  await tap(emu, '#csheet .again');
  check(await until(async () => (await list(emu)).includes('🚀'), 10000), '↻ brings others');
  check(/has seen these and wants others: .*🌅/.test(ai.of('emoji')[1].system) && !(await list(emu)).includes('🏃💨'), 'without the ones already shown');
  await pg(emu).locator('#csheet textarea').fill(''); await pg(emu).locator('#csheet textarea').dispatchEvent('input');
  await tap(emu, '#csheet .sug.em >> nth=0'); await tap(emu, '#csheet .cpost');
  check(await until(() => auth.posted.length === 1, 10000) && auth.posted[0].text === '🚀', 'Post sends it');
  await until(() => pg(emu).evaluate(() => !document.querySelector('#csheet:not([hidden])')), 8000);
  check(!sent(emu).includes('🚀'), 'it isn\'t kept as an example of your style');
  noErrors(emu); await emu.close();

  console.log('  · from emojis to words, and an error');
  let fail = false;
  const ai2 = fakeAI({ emoji: () => (fail ? { error: 'Overloaded', code: 'overloaded' } : ['🏃', '🌅', '💪']) });
  const e2 = await opened(browser, { ai: ai2 }, 'words');
  await tap(e2, '.act [data-act="toggle-comment"]'); await until(() => has(e2, '#csheet .sgem'), 5000);
  await tap(e2, '#csheet .sgem'); await until(async () => (await list(e2)).length === 3, 10000);
  fail = true; await tap(e2, '#csheet .again');
  check(await until(() => text(e2, '#toast').then((t) => /Emojis failed/.test(t)), 15000) && (await list(e2)).length === 3, 'when ↻ fails, the ideas stay and a note says so');
  await tap(e2, '#csheet .sgo:not(.sgem)');
  check(await until(() => ai2.of('comments').length === 1 && has(e2, '#csheet .sug:not(.em)'), 15000), '✨ Suggest comments writes words instead');
  check(await until(() => has(e2, '#csheet .sgem'), 3000) && !(await list(e2)).length, 'and 😀 Emoji is back');
  noErrors(e2); await e2.close();
} };
