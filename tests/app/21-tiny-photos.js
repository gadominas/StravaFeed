// 21. 📷 Photos in the Tiny layout: whoever has photos gets a small preview above the ⌄; one tap opens all of that
//     person's photos full screen, without unfolding the line. Nobody else has one, and nothing on the line overlaps.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 21, title: 'Photo previews in Tiny', run: async (browser, H) => {
  const { opened, check, until, pg, has, tap, text, noErrors, sleep } = H;
  const emu = await opened(browser, { ai: fakeAI(), density: 'tiny' }, 'tiny');
  await sleep(4000);   // the details load and redraw the lines
  const people = await pg(emu).evaluate(() => [...document.querySelectorAll('section.person')].map((s) => {
    const b = s.querySelector('.tph'), r = (e) => e.getBoundingClientRect(), h = r(s.querySelector('header'));
    const others = ['.pn', '.tcm', '.twx', '.chev', '.person-k'].map((q) => s.querySelector(q)).filter(Boolean).map(r);
    return { pid: s.dataset.pid, photos: s.querySelectorAll('.tacts img[data-photo]').length, preview: !!b, badge: b && b.querySelector('i') ? +b.querySelector('i').textContent : 0, chev: r(s.querySelector('.chev')).left - h.left,
      clear: !b || others.every((o) => o.right <= r(b).left + 0.5 || o.left >= r(b).right - 0.5 || o.bottom <= r(b).top + 0.5 || o.top >= r(b).bottom - 0.5), size: b ? Math.min(r(b).width, r(b).height) : 0 };
  }));
  const withP = people.filter((p) => p.photos), many = withP.find((p) => p.photos > 1);
  check(withP.length > 0 && people.some((p) => !p.photos), `some have photos, some don't (${withP.length} of ${people.length})`);
  check(people.every((p) => p.preview === p.photos > 0), 'exactly those with photos have a preview');
  check(people.every((p) => p.badge === (p.photos > 1 ? p.photos : 0)), 'with the number when there is more than one');
  check(withP.every((p) => p.clear && p.size >= 34), 'it covers nothing else on the line, and is big enough to tap');
  check(people.every((p) => Math.abs(p.chev - people[0].chev) < 40), 'the lines stay aligned');
  const p = many || withP[0], sel = `section.person[data-pid="${p.pid}"]`;
  await tap(emu, `${sel} .tph`);
  check(await until(() => has(emu, '#lb'), 4000), 'one tap opens the photos full screen');
  check(await pg(emu).locator('#lb .lbi img').count() === p.photos, `all ${p.photos} of them, to swipe through`);
  check(!(await has(emu, `${sel} .tacts`)), 'the line stays folded');
  await tap(emu, '#lb [data-act="lb-close"]');
  check(!(await has(emu, '#lb')), '✕ goes back to the digest');
  await tap(emu, `${sel} .chev`);
  check(await until(() => has(emu, `${sel} .tacts`), 3000), 'the ⌄ still unfolds the line');
  noErrors(emu); await emu.close();
  const e2 = await opened(browser, { ai: fakeAI(), density: 'comfortable' }, 'comfortable');
  check(!(await has(e2, '.tph')), 'the other layouts show the photos themselves, so no preview there');
  await e2.close();
} };
