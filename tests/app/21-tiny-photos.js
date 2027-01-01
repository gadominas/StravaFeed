// 21. 📷 Photos in the Tiny layout: whoever has photos gets a small preview above the ⌄; one tap opens all of that
//     person's photos full screen, without unfolding the line. Nobody else has one, and nothing on the line overlaps.
//     A link that doesn't open is left out of the number and the viewer; when none opens, nothing is hidden.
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

  // a link that doesn't open (Ines's third photo)
  const DEAD = /photos\/lake-i3\.jpg/, no = (status) => ({ status, body: 'no', contentType: 'application/xml' });
  const log = (emu) => String([...emu.files.entries()].filter(([k]) => /log/i.test(k)).map(([, v]) => v).join('\n'));
  const line = (emu) => pg(emu).evaluate(() => { const s = [...document.querySelectorAll('section.person')].find((x) => /Ines/.test(x.querySelector('.pn b').textContent)); s.id = 'ines'; const i = s.querySelector('.tph i'); return { badge: i ? +i.textContent : 0, photos: s.querySelectorAll('.tacts img[data-photo]').length }; });
  const slides = (emu) => pg(emu).evaluate(() => ({ shown: [...document.querySelectorAll('#lb .lbi img')].filter((i) => i.naturalWidth > 0).length, all: document.querySelectorAll('#lb .lbi').length, thumbs: document.querySelectorAll('#lb .lbthumbs button').length, count: document.getElementById('lbc').textContent }));
  {
    console.log('  · a link that doesn\'t open, found in the background');
    const e = await opened(browser, { ai: fakeAI(), density: 'tiny', routes: [{ match: DEAD, respond: no(403) }] }, 'dead link');
    check(await until(async () => { const l = await line(e); return l.badge === 2 && l.photos === 2; }, 20000), 'the number drops from 3 to 2');
    const heads = e.requests.filter((r) => /\/photos\//.test(r.url) && r.method === 'HEAD').map((r) => r.url);
    check(heads.length > 0 && new Set(heads).size === heads.length, `each link is asked for once, headers only (${heads.length})`);
    check(/photos: 1 of \d+ links don't open, left out: 403 https:\/\/media/.test(log(e)), 'the log notes it');
    await line(e); await tap(e, '#ines .tph'); await until(async () => (await slides(e)).shown === 2, 5000);
    const s = await slides(e);
    check(s.all === 2 && s.shown === 2 && s.thumbs === 2 && s.count === '1 / 2', 'the viewer has just the two that open');
    noErrors(e); await e.close();
  }
  {
    console.log('  · one only the viewer finds');
    const e = await opened(browser, { ai: fakeAI(), density: 'tiny', routes: [{ match: (url, req) => DEAD.test(url), respond: (req) => no(req.method === 'HEAD' ? 503 : 404) }] }, 'viewer');
    await sleep(4000);
    check((await line(e)).badge === 3, 'an unclear answer hides nothing');
    await tap(e, '#ines .tph');
    check(await until(async () => { const s = await slides(e); return s.all === 2 && s.shown === 2 && s.thumbs === 2 && s.count === '1 / 2'; }, 6000), 'the broken one leaves the viewer, its thumbnail and the count');
    await tap(e, '#lb .lbthumbs button >> nth=1');
    check(await until(async () => (await slides(e)).count === '2 / 2', 4000), 'the thumbnails still lead to the right photo');
    await tap(e, '#lb [data-act="lb-close"]');
    check((await line(e)).badge === 2, 'and the preview\'s number follows');
    noErrors(e); await e.close();
  }
  {
    console.log('  · no photo opens (a bad connection)');
    const e = await opened(browser, { ai: fakeAI(), density: 'tiny', routes: [{ match: /\/photos\/\w+-\w+\.jpg/, respond: no(404) }] }, 'offline');
    await sleep(4000);
    check((await line(e)).badge === 3, 'nobody\'s photos are hidden');
    await tap(e, '#ines .tph'); await sleep(1200);
    check((await slides(e)).all === 3 && await pg(e).evaluate(() => [...document.querySelectorAll('#lb .lbi')].every((d) => /didn’t load/.test(getComputedStyle(d, '::after').content) && getComputedStyle(d.querySelector('img')).display === 'none')), 'the viewer says the photo didn\'t load, instead of a broken picture');
    await e.close();
  }

  {
    console.log('  · photo links inside data written as text on the activity page');
    const none = people.find((x) => !x.photos), url = (n) => `https://dgtzuqphqg23d.cloudfront.net/AbCdEfGhIjKlMnOpQr${n}-1536x2048.jpg`;
    const data = [1, 2, 3].map((n) => ({ photo_id: 'p' + n, thumbnail: url(n), large: url(n), video: null, lat: 54.6872, lng: 25.2797, owner_id: 123456 }));
    const html = `<html><body><img src="${url(1)}"><div data-react-props="${JSON.stringify({ items: data }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></div></body></html>`;
    const act = await (async () => { const x = await opened(browser, { ai: fakeAI(), density: 'tiny' }, 'who'); const id = await pg(x).evaluate((pid) => document.querySelector(`section.person[data-pid="${pid}"] .act`).dataset.id, none.pid); await x.close(); return id; })();
    const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'), asked = [];
    const e = await opened(browser, { ai: fakeAI(), density: 'tiny', routes: [
      { match: (u) => new RegExp(`strava\\.com/activities/${act}$`).test(u), respond: () => ({ body: html, contentType: 'text/html' }) },
      { match: /dgtzuqphqg23d/, respond: (req) => { asked.push(req.url); return /^https:[^&"%]+-1536x2048\.jpg$/.test(req.url) ? { body: PNG, contentType: 'image/png' } : { status: 400, body: 'no', contentType: 'text/plain' }; } }] }, 'encoded');
    const shown = () => pg(e).evaluate((pid) => [...document.querySelectorAll(`section.person[data-pid="${pid}"] .tacts img[data-photo]`)].map((i) => i.getAttribute('src')), none.pid);
    check(await until(async () => (await shown()).length === 3, 20000), `all three show (${(await shown()).length})`);
    await sleep(2000);
    check((await shown()).length === 3 && asked.length > 0 && asked.every((u) => u.length < 90), 'each link ends where it should');
    check(!/links don't open/.test(log(e)) && !/quot|lat|owner/.test(log(e)), 'nothing is left out, and no data lands in the log');
    noErrors(e); await e.close();
  }
} };
