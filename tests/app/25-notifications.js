// 25. 🔔 Notifications: the bell in the header shows how many are new; one tap lists what Strava's own bell has (kudos,
//     comments, likes of your comments, followers and the rest), by day, with filters. Opening it marks them read on
//     Strava. What was seen is kept, so the list goes further back than Strava's. A tap opens your activity, a friend's,
//     or Strava. When Strava doesn't answer, the kept ones show and the sheet says so.
//     However long the list, the text and the phone's width, no row runs into another, and no text into the time.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 25, title: 'Notifications', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors, sleep } = H;
  const MINE = '9100901', log = (emu) => String([...emu.files.entries()].filter(([k]) => /log/i.test(k)).map(([, v]) => v).join('\n'));
  const file = (emu) => { const k = [...emu.files.keys()].find((x) => x.endsWith('StravaFeed/notifications.json')); return k ? JSON.parse(emu.files.get(k).toString()) : null; };
  const pic = (id) => `https://dgalywyr863hv.cloudfront.net/pictures/athletes/${id}/1/large.jpg`;
  const friend = '9100102';
  const strava = [
    { id: 11, category: 'gave-kudos', text: '<strong>Ines &amp; Co</strong> gave kudos to <strong>Morning <em>Run</em></strong>.', read: false, icon: pic(1), actionable_link: `/activities/${MINE}#kudos`, display_date: 'Today at 9:05 AM' },
    { id: 12, category: 'comment-created', text: '<strong>Marta Kowal</strong> commented: Great <img src=x onerror="window.__hacked=1"> pace!', read: false, icon: pic(2), actionable_link: `https://www.strava.com/activities/${friend}#comments`, display_date: 'Today at 7:30 AM' },
    { id: 13, category: 'reaction-received', text: '<strong>Priya Shah</strong> liked your comment.', read: true, icon: '', actionable_link: '/activities/555#comments', display_date: 'Yesterday at 10:15 PM' },
    { id: 14, category: 'new-follower', text: '<strong>Tomas Berg</strong> is following you.', read: true, actionable_link: '/athletes/2000105', display_date: 'Oct 20, 2026 at 3:08 PM' },
    { id: 15, category: 'challenge-completed', title: 'Challenge', text: 'You finished the October 100.', read: true, actionable_link: '/challenges/42', display_date: '19 October 2026 at 15:08' },
    { id: 16, category: 'other-thing', text: 'Elsewhere', read: true, actionable_link: 'https://example.org/activities/1', display_date: 'pirmadienį' },
    null, {},
  ];
  const world = (o = {}) => { const w = { reads: 0, list: strava, count: 2, status: 200, token: '' }; Object.assign(w, o); w.routes = [
    { match: /notifications\/num_new_notifications/, respond: () => ({ json: w.count }) },
    { match: /notifications\/mark_all_read/, respond: (req) => { w.reads++; w.method = req.method; w.token = (req.headers || {})['x-csrf-token'] || ''; w.count = 0; w.list = w.list.map((n) => n && n.id ? Object.assign({}, n, { read: true }) : n); return { json: { success: true } }; } },
    { match: /frontend\/athlete\/notifications$/, respond: () => (w.status === 200 ? { json: w.list } : { status: w.status, body: 'no', contentType: 'text/html' }) }]; return w; };
  const rows = (emu) => pg(emu).evaluate(() => [...document.querySelectorAll('#nsheet .nrow')].map((r) => ({ text: r.querySelector('.ntx').textContent, bold: [...r.querySelectorAll('.ntx b')].map((b) => b.textContent), time: r.querySelector('.ntm > span').textContent, kind: (r.querySelector('.nav > i') || { textContent: '✨' }).textContent, dot: !!r.querySelector('.ndot') })));
  const opensInStrava = (emu) => { const out = []; const o = emu.o.log; emu.o.log = (l) => { out.push(l); o(l); }; return out; };

  const w = world();
  const e = await opened(browser, { ai: fakeAI(), routes: w.routes, density: 'tiny' }, 'bell');
  check(await until(async () => (await has(e, '#belln')) && (await text(e, '#belln')) === '2', 10000), 'the bell shows how many are new');
  const hdr = await pg(e).evaluate(() => { const b = [...document.querySelectorAll('.hdr .brand .hbtn')].map((x) => x.getBoundingClientRect()), n = document.querySelector('.brand-name').getBoundingClientRect(); return { n: b.length, row: b.every((r) => Math.abs(r.top - b[0].top) < 1 && r.right <= innerWidth), free: n.right <= b[0].left && document.querySelector('.brand-name').scrollWidth <= Math.ceil(n.width) + 1 }; });
  check(hdr.n === 3 && hdr.row && hdr.free, 'it sits beside Settings and refresh, and the name still fits');
  await tap(e, '.hdr [data-act="notes"]');
  check(await until(async () => (await rows(e)).length === 6, 8000), 'one tap lists them all');
  let r = await rows(e);
  check(r.map((x) => x.kind).join() === '👍,💬,❤️,👥,✨,✨', 'kudos, comments, likes of your comments, followers and the rest');
  check(r[0].text === 'Ines & Co gave kudos to Morning Run.' && r[0].bold.join('|') === 'Ines & Co|Morning Run' && r[0].time === '09:05', 'who did what, and when');
  check(!(await pg(e).evaluate(() => window.__hacked)) && /Great\s+pace!/.test(r[1].text) && !(await has(e, '#nsheet .ntx img')), 'code in a comment stays out');
  check(r.map((x) => x.dot).join() === 'true,true,false,false,false,false' && /2 new/.test(await text(e, '#nsub')), 'the new ones have a dot');
  const days = await pg(e).locator('#nsheet .nday').allTextContents();
  check(days[0] === 'Today' && days[1] === 'Yesterday' && /Tuesday 20 October/.test(days[2]) && /Monday 19 October/.test(days[3]) && days[4] === 'Earlier', `by day, also with a date it can't read (${days.join(', ')})`);
  check(await until(() => w.reads === 1, 5000) && w.method === 'POST' && await until(async () => !(await has(e, '#belln')), 4000), 'opening it marks them read on Strava, and the number goes');
  check(/notifications: 6 from Strava, 2 new, 6 kept \(gave-kudos/.test(log(e)) && /1 dates not read, like “pirmadienį”/.test(log(e)) && !/Ines|Marta/.test(log(e)), 'the log says what came, without names');
  await tap(e, '#nsheet [data-act="notes-filter"][data-v="comments"]');
  r = await rows(e); check(r.length === 1 && r[0].kind === '💬' && await has(e, '#nsheet [data-v="comments"].on'), 'a filter shows one kind');
  await tap(e, '#nsheet [data-act="note-go"]');
  check(await until(() => has(e, '#det'), 4000) && await pg(e).evaluate(() => document.getElementById('det').dataset.id) === friend, 'a friend\'s activity on the page opens here');
  await pg(e).evaluate(() => closeDetail());
  check(await has(e, '#nsheet .nrow') && await pg(e).evaluate(() => document.body.style.overflow) === 'hidden', 'and closing it goes back to the notifications');
  await tap(e, '#nsheet [data-act="notes-filter"][data-v="all"]');
  await tap(e, '#nsheet .nrow >> nth=0');
  check(await until(() => has(e, '#msheet .msb'), 4000) && await pg(e).evaluate(() => MINE.id) === MINE, 'your own opens with its kudos and comments');
  await pg(e).evaluate(() => closeMine());
  const out = opensInStrava(e);
  for (const i of [2, 3, 4, 5]) { await tap(e, `#nsheet .nrow >> nth=${i}`); await sleep(700); }
  const went = out.filter((l) => /Safari\.open/.test(l)).join('\n');
  check(/strava:\/\/activities\/555/.test(went) && /strava:\/\/athletes\/2000105/.test(went) && /https:\/\/www\.strava\.com\/challenges\/42/.test(went), 'older ones, athletes and challenges open in Strava');
  check(!/example\.org/.test(went) && /no page/.test(await text(e, '#toast')), 'never a link outside Strava');
  await tap(e, '#nsheet [data-act="notes-close"]');
  const kept = file(e); noErrors(e); await e.close();

  console.log('  · the next time');
  const w2 = world({ count: 1, list: [{ id: 20, category: 'gave-kudos', text: '<strong>Ada Novak</strong> gave kudos.', read: false, actionable_link: '/activities/1#kudos', display_date: 'Today at 9:30 AM' }, Object.assign({}, strava[0], { read: true, display_date: 'Yesterday at 9:05 AM' })] });
  const e2 = await opened(browser, { ai: fakeAI(), routes: w2.routes, density: 'comfortable', data: { notifications: kept } }, 'later');
  await tap(e2, '.hdr [data-act="notes"]'); await until(async () => (await rows(e2)).length === 7, 8000);
  r = await rows(e2);
  check(r.length === 7 && /Ada Novak/.test(r[0].text) && r.filter((x) => x.dot).length === 1, 'new ones come on top of those kept, nothing twice, only the new one has a dot');
  check(file(e2).find((n) => n.id === '11').at === kept.find((n) => n.id === '11').at, 'each keeps the time it had');
  await tap(e2, '#nsheet [data-act="notes-close"]');
  console.log('  · Strava doesn\'t answer');
  w2.status = 500; await tap(e2, '.hdr [data-act="notes"]');
  check(await until(() => has(e2, '#nerr'), 8000) && (await rows(e2)).length === 7 && /HTTP 500/.test(await text(e2, '#nerr')), 'it says so, and shows the kept ones');
  check(w2.reads === 1, 'and marks nothing read');
  w2.status = 200; await tap(e2, '#nsheet [data-act="notes-retry"]');
  check(await until(async () => !(await has(e2, '#nerr')) && (await rows(e2)).length === 7, 8000), 'Try again works');
  await tap(e2, '#nsheet [data-act="notes-close"]');
  await tap(e2, '[data-act="settings"]'); await until(() => has(e2, '#cfgsheet [data-act="logout"]'), 6000);
  await tap(e2, '#cfgsheet [data-act="logout"]'); await tap(e2, '#cfgsheet [data-act="logout"]');
  check(await until(() => (file(e2) || []).length === 0, 20000), 'logging out clears them');
  await e2.close();

  console.log('  · a long list: nothing overlaps');
  const texts = [
    '<strong>André Spínola</strong> liked your comment: "Ending a year with a PR! This..."',
    '<strong>Gediminas Simutis</strong> and 1 other commented on <strong>2 + 0 + 2 + 7 =11 🐐🥰</strong>.',
    '<strong>Victor Larocque</strong> liked your comment: "☕️🏃🙌"',
    '<strong>Neda Rubavičiūtė</strong> and 31 others gave you kudos on <strong>Zero Salad in the System</strong>',
    '<strong>Aleksandra-Konstancija Wojciechowska-Brzęczyszczykiewicz</strong> commented on <strong>Naujametinis_bėgimas_aplink_visą_Vilniaus_miestą_ir_atgal</strong>: a long one that goes on for three or four lines on a small phone.',
  ];
  const many = Array.from({ length: 131 }, (_, i) => ({ id: 1000 + i, category: ['reaction-received', 'comment-created', 'reaction-received', 'gave-kudos', 'comment-created'][i % 5], text: texts[i % 5], read: i > 2, icon: '', actionable_link: '/activities/1', display_date: i === 7 ? 'praėjusį pirmadienį vakare' : i < 40 ? `Today at ${1 + i % 9}:0${i % 10} AM` : `Oct ${20 - Math.floor(i / 20)}, 2026 at 3:08 PM` }));
  for (const [textSize, width] of [[1, 440], [1, 320], [1.25, 375]]) {
    const w3 = world({ list: many, count: 3 });
    const e3 = await opened(browser, { ai: fakeAI(), routes: w3.routes, settings: { textSize } }, `text ${textSize}, ${width} wide`);
    await pg(e3).setViewportSize({ width, height: 800 });
    await tap(e3, '.hdr [data-act="notes"]'); await until(async () => (await rows(e3)).length === 131, 8000);
    const bad = await pg(e3).evaluate(() => {
      const box = document.querySelector('#nsheet .msb'), out = [], r = (el) => el.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const lines = (el) => { const g = document.createRange(); g.selectNodeContents(el); return [...g.getClientRects()].filter((x) => x.width); };
      const kids = [...box.children]; kids.forEach((k, i) => { if (i && r(k).top < r(kids[i - 1]).bottom - 0.5) out.push('block ' + i + ' over the one before'); });
      document.querySelectorAll('#nsheet .nrow').forEach((n, i) => {
        const me = r(n), tx = lines(n.querySelector('.ntx')), tm = lines(n.querySelector('.ntm')), av = r(n.querySelector('.nav'));
        if (tx.concat(tm, [av]).some((x) => x.top < me.top - 0.5 || x.bottom > me.bottom + 0.5 || x.right > me.right + 0.5)) out.push('row ' + i + ' spills out');
        if (tx.some((a) => tm.some((b) => hit(a, b)) || hit(a, av))) out.push('row ' + i + ' text over time or picture');
      });
      if (box.scrollWidth > box.clientWidth + 1) out.push('wider than the sheet');
      return out;
    });
    check(!bad.length, `131 rows, each in its own space${bad.length ? ': ' + bad.slice(0, 4).join('; ') + ` (${bad.length})` : ''}`);
    if (process.env.SHOT) await pg(e3).screenshot({ path: `/tmp/long-${textSize}-${width}.png` });
    await e3.close();
  }
} };
