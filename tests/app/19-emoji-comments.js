// 19. 😀 Emoji comments: the 😀 button next to 👍 All picks a random share (50% by default) of the people waiting for your
//     kudos, asks the AI once for an emoji-only comment for each, and shows the queue to review: emoji only (any letters
//     the AI adds are dropped, a missing one gets a fallback), edit, 🔁 another idea, ✕ leave out, ➤ send one, then
//     😀 Send all (two taps) sends the rest one by one. Nobody with your kudos is ever in it; Strava refusing one marks
//     that row and the rest still go; Strava saying “too many” (429) stops the batch and keeps the rest. 100% picks everyone; without an AI key nothing is asked.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 19, title: 'Emoji comments', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors, sleep, savedSettings } = H;
  const waiting = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('section.person .person-k:not(.done)')].map((b) => b.dataset.kudo));
  const given = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('section.person .person-k.done')].map((b) => b.dataset.kudo));
  const rows = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('#esheet .emrow')].map((r) => ({ id: r.dataset.eid, cls: r.className, emoji: (r.querySelector('.emin') || {}).value || '' })));
  const ready = (emu) => until(() => pg(emu).evaluate(() => document.querySelectorAll('#esheet .emrow').length > 0 && !document.querySelector('#esheet .emrow.load')), 15000);
  const EMOJI = /^(?:\p{Regional_Indicator}{2}|[\p{Extended_Pictographic}\u2600-\u27BF](?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D[\p{Extended_Pictographic}\u2600-\u27BF](?:\uFE0F|\p{Emoji_Modifier})?)*)+$/u;

  {
    console.log('  · the queue: 50% of the people waiting, reviewed, then sent');
    const posts = [], failId = { v: '' };
    const routes = [{ match: (url, req) => /strava\.com\/feed\/activity\/\d+\/comment$/.test(url) && (req.method || 'GET') !== 'GET', respond: (req) => {
      const id = /activity\/(\d+)\/comment/.exec(req.url)[1]; const t = (req.json && req.json()) || {}; posts.push({ id, text: t.text });
      return id === failId.v ? { status: 422, json: { error: 'refused' } } : null; } }];
    let first = true;
    const ai = fakeAI({ emoji: (c) => { const list = JSON.parse(c.user); const o = {};
      list.forEach((a, i) => { o[a.id] = first && i === 0 ? 'Nice one 🔥!!' : ['🌅🏃💪', '🚴⛰️', '🥾🌲✨', '🏊💦', '☕🌄👏'][i % 5]; });
      if (first && list.length > 1) delete o[list[1].id];   // one missing: the app fills it in
      if (list.length === 1 && list[0].previous_suggestion) o[list[0].id] = '🦾🎯';
      first = false; return o; } });
    const emu = await opened(browser, { ai, routes }, 'emoji');
    const wait = await waiting(emu), kud = await given(emu);
    check(wait.length >= 4, `people are waiting for kudos (${wait.length})`);
    check(await has(emu, '.hdr [data-act="emoji-open"]'), 'a 😀 button sits next to 👍 All');
    await tap(emu, '.hdr [data-act="emoji-open"]');
    check(await until(() => has(emu, '#esheet .msb'), 4000), 'it opens the emoji comments sheet');
    check(await ready(emu), 'the queue fills with emoji comments');
    const asked = ai.of('emoji');
    const ids = JSON.parse((asked[0] || {}).user || '[]').map((x) => String(x.id));
    const want = Math.max(1, Math.round(wait.length * 0.5));
    check(asked.length === 1, 'one AI request for the whole queue');
    check(ids.length === want, `50% of the ${wait.length} waiting are picked (${ids.length})`);
    check(ids.every((id) => wait.includes(id)) && !ids.some((id) => kud.includes(id)), 'only people waiting for your kudos, nobody who has them');
    check(JSON.parse(asked[0].user).every((x) => 'sport' in x && 'start_time_local' in x && 'stats' in x), 'each comes with its sport, start time and stats');
    let r = await rows(emu);
    check(r.length === want && r.every((x) => EMOJI.test(x.emoji)), 'every comment is emoji only (letters the AI added are dropped, a missing one is filled in)');
    check(r[0].emoji === '🔥', '“Nice one 🔥!!” becomes 🔥');
    // edit one, swap another, leave one out
    await pg(emu).locator(`#esheet .emin[data-eid="${r[0].id}"]`).fill('🎉🎉');
    await pg(emu).locator(`#esheet .emin[data-eid="${r[0].id}"]`).dispatchEvent('input');
    if (r.length > 2) {
      await tap(emu, `#esheet [data-act="emo-re"][data-eid="${r[2].id}"]`);
      check(await until(() => rows(emu).then((x) => (x.find((y) => y.id === r[2].id) || {}).emoji === '🦾🎯'), 8000), '🔁 brings a different idea for that one');
      check((JSON.parse(ai.of('emoji')[1].user)[0] || {}).previous_suggestion, 'telling the AI what to avoid');
    }
    const out = r[r.length - 1].id;
    await tap(emu, `#esheet [data-act="emo-rm"][data-eid="${out}"]`);
    check(!(await rows(emu)).some((x) => x.id === out), '✕ leaves someone out');
    // send one by hand
    await tap(emu, `#esheet [data-act="emo-send"][data-eid="${r[0].id}"]`);
    check(await until(() => rows(emu).then((x) => /sent/.test((x.find((y) => y.id === r[0].id) || {}).cls)), 10000), '➤ sends that one, marked ✓');
    check(posts.length === 1 && posts[0].id === r[0].id && posts[0].text === '🎉🎉', 'with the edited emoji, to that activity');
    // send the rest, one refused
    r = await rows(emu);
    const rest = r.filter((x) => !/sent/.test(x.cls));
    failId.v = rest.length > 1 ? rest[1].id : '';
    await tap(emu, '#esheet [data-act="emo-all"]');
    check(await has(emu, '#esheet .emall.armed') && posts.length === 1, 'Send all asks first, and sends nothing yet');
    await tap(emu, '#esheet [data-act="emo-all"]');
    check(await until(() => rows(emu).then((x) => x.every((y) => /sent|fail/.test(y.cls))), 30000), 'the rest are sent one by one');
    const sentTo = posts.map((p) => p.id);
    check(rest.every((x) => sentTo.includes(x.id)) && !sentTo.includes(out) && !sentTo.some((id) => kud.includes(id)), 'every row once, nobody left out, nobody with your kudos');
    check(sentTo.filter((id) => id === r[0].id).length === 1, 'nobody gets two');
    check(posts.every((p) => EMOJI.test(p.text)), 'every posted comment is emoji only');
    noErrors(emu); await emu.close();
  }
  {
    console.log('  · 100%, 🎲 New pick, and one Strava refuses');
    const posts = [], failId = { v: '' };
    const routes = [{ match: (url, req) => /strava\.com\/feed\/activity\/\d+\/comment$/.test(url) && (req.method || 'GET') !== 'GET', respond: (req) => {
      const id = /activity\/(\d+)\/comment/.exec(req.url)[1]; posts.push(id); return id === failId.v ? { status: 500, body: 'Server error', contentType: 'text/plain' } : null; } }];   // a hiccup on Strava's side for that one
    const ai = fakeAI();
    const emu = await opened(browser, { ai, routes }, '100%');
    const wait = await waiting(emu);
    await tap(emu, '.hdr [data-act="emoji-open"]'); await ready(emu);
    await tap(emu, '#esheet [data-act="emo-share"][data-v="100"]');
    check(await until(() => ai.of('emoji').length === 2, 8000), '100% asks again');
    check(JSON.parse(ai.of('emoji')[1].user).length === wait.length, `everyone waiting is picked (${wait.length})`);
    check(await until(() => (savedSettings(emu) || {}).cfg && savedSettings(emu).cfg.emojiShare === 100, 4000), 'and 100% is kept for next time');
    await ready(emu);
    await tap(emu, '#esheet [data-act="emo-new"]');
    check(await until(() => ai.of('emoji').length === 3, 8000), '🎲 New pick asks for a fresh queue');
    await ready(emu);
    const all = await rows(emu); failId.v = all[2].id;
    await tap(emu, '#esheet [data-act="emo-all"]'); await tap(emu, '#esheet [data-act="emo-all"]');
    check(await until(() => rows(emu).then((x) => x.every((y) => /sent|fail/.test(y.cls))), 40000), 'Send all goes through all ' + all.length);
    const after = await rows(emu);
    check(/fail/.test(after.find((x) => x.id === failId.v).cls) && after.filter((x) => /sent/.test(x.cls)).length === all.length - 1, 'the one Strava refused is marked to try again, the rest are sent');
    check(await until(() => text(emu, '#toast').then((t) => new RegExp(`${all.length - 1} of ${all.length} sent`).test(t)), 4000), 'the toast says how many went');
    check(await has(emu, `#esheet [data-act="emo-send"][data-eid="${failId.v}"]`), 'and ↻ can send the refused one again');
    noErrors(emu); await emu.close();
  }
  {
    console.log('  · Strava says too many (HTTP 429)');
    const posts = [], full = { v: 99 }, log = (emu) => String([...emu.files.entries()].filter(([k]) => /log/i.test(k)).map(([, v]) => v).join('\n'));
    const routes = [{ match: (url, req) => /strava\.com\/feed\/activity\/\d+\/comment$/.test(url) && (req.method || 'GET') !== 'GET', respond: (req) => {
      posts.push(/activity\/(\d+)\/comment/.exec(req.url)[1]); return posts.length > full.v ? { status: 429, body: 'Too Many Requests', contentType: 'text/plain' } : null; } }];
    const emu = await opened(browser, { ai: fakeAI(), routes, settings: { cfg: { emojiShare: 100 } } }, 'too many');
    await tap(emu, '.hdr [data-act="emoji-open"]'); await ready(emu);
    const all = await rows(emu); full.v = 2;
    await tap(emu, '#esheet [data-act="emo-all"]'); await tap(emu, '#esheet [data-act="emo-all"]');
    check(await until(() => has(emu, '#esheet .emlimit'), 30000), 'the sheet says Strava paused your comments');
    await sleep(1500);
    check(posts.length === 3, `it stops right there: no second try, nobody else asked (${posts.length} requests)`);
    const t = await text(emu, '#esheet .emlimit');
    check(/too many in a short time\. Try again in an hour or so/.test(t) && t.includes(`2 sent, ${all.length - 2} not sent`), 'with how many went and when to try again');
    const now = await rows(emu);
    check(now.filter((x) => /sent/.test(x.cls)).length === 2 && !now.some((x) => /fail|sending/.test(x.cls)) && now.every((x, i) => x.emoji === all[i].emoji || /sent/.test(x.cls)), 'the rest keep their emojis, ready to send');
    check(/comments: Strava said too many \(HTTP 429\); people with an emoji comment from you: 2 in the last hour/.test(log(emu)), 'the log says after how many');
    const left = now.filter((x) => !/sent/.test(x.cls))[0].id;
    await tap(emu, `#esheet [data-act="emo-send"][data-eid="${left}"]`); await sleep(1500);
    check(posts.length === 3 && await has(emu, '#esheet .emlimit'), 'tapping ➤ again right away doesn\'t ask Strava');
    if (process.env.SHOT) await pg(emu).screenshot({ path: '/tmp/limit.png' });
    noErrors(emu); await emu.close();
  }
  {
    console.log('  · no AI key');
    const ai = fakeAI();
    const emu = await opened(browser, { ai, noAIKey: true }, 'no key');
    await tap(emu, '.hdr [data-act="emoji-open"]'); await sleep(600);
    check(/need an AI key/.test(await text(emu, '#toast')) && !(await has(emu, '#esheet')), 'it says emoji comments need an AI key');
    check(ai.calls.length === 0, 'and asks nothing');
    noErrors(emu); await emu.close();
  }
} };
