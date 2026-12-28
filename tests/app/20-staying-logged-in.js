// 20. 🔑 Staying logged in: on Strava's login page the app ticks "remember me" and keeps the email you type; the next
//     login page has it filled in. The start-up log notes each session: when you logged in, when the session ended, and
//     whether the web view's session and long-lived cookies survived since the last run, and so why the login ended.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 20, title: 'Staying logged in', run: async (browser, H) => {
  const { start, check, until, pg, has, tap, noErrors, sc } = H;
  const PAGE = `<!doctype html><html><head><title>Log In | Strava</title><meta name="csrf-token" content="t0k3n"></head><body><h1>Log in</h1>
<form id="login" action="/session/new-login" method="get"><input type="email" name="email" autocomplete="username">
<label><input type="checkbox" name="remember_me" value="on"> Remember me</label><button id="signin" type="submit">Log In</button></form></body></html>`;
  const log = (emu) => { const k = [...emu.files.keys()].find((x) => /-startup\.log$/.test(x)); return k ? emu.files.get(k).toString() : ''; };
  const seen = [];
  const routes = [{ match: /strava\.com\/login/, respond: { body: PAGE, contentType: 'text/html' } },
    { match: /strava\.com\/session\/new-login/, respond: (req) => { seen.push(req.url); return null; } }];

  console.log('  · first login: remember me ticked, the email kept');
  const auth = { loggedIn: false, ai: fakeAI(), routes };
  const emu = await start(browser, auth);
  check(await until(() => has(emu, '[data-act="login"]'), 20000), 'the app shows its login page');
  await tap(emu, '[data-act="login"]');
  check(await until(() => has(emu, '#signin'), 8000), 'Strava\'s login form is on screen');
  check(await until(() => pg(emu).evaluate(() => document.querySelector('input[name=remember_me]').checked), 8000), '“Remember me” gets ticked by itself');
  await pg(emu).locator('input[name=email]').fill('runner@example.com');
  await tap(emu, '#signin');
  check(await until(() => has(emu, 'section.person'), 30000), 'the digest opens after logging in');
  check(seen.some((u) => /remember_me=on/.test(u)), 'Strava gets remember_me=on with the login');
  check(await until(() => emu.keychain.get('strava-digest-login-email') === 'runner@example.com', 6000), 'the email is kept for next time');
  const L = log(emu);
  check(/session: logged out; logged in unknown/.test(L), 'the log notes the session that ended');
  check(/session: login page: remember-me box ticked/.test(L) && /session: logged in \(remember-me box ticked\); cookies Strava left readable/.test(L), 'and the new login, with the remember-me box and the cookies Strava left');
  noErrors(emu); await emu.close();

  console.log('  · next login page: the email is filled in');
  const keychain = Object.assign({}, sc.fixtures({ id: 'app-test' }).keychain, { 'strava-digest-login-email': 'runner@example.com' });
  const e2 = await start(browser, { loggedIn: false, ai: fakeAI(), routes, keychain });
  await until(() => has(e2, '[data-act="login"]'), 20000); await tap(e2, '[data-act="login"]');
  check(await until(() => pg(e2).evaluate(() => (document.querySelector('input[name=email]') || {}).value === 'runner@example.com'), 8000), 'the email from last time is in the box');
  check(/session: login page: your email filled in/.test(log(e2)), 'and the log says so');
  noErrors(e2); await e2.close();

  console.log('  · still logged in');
  const e3 = await start(browser, { loggedIn: true, ai: fakeAI() });
  check(await until(() => has(e3, 'section.person'), 30000), 'a returning athlete goes straight to the digest');
  check(/session: still logged in, logged in .*; first session note, nothing to compare with yet/.test(log(e3)) && !/cookies gone/.test(log(e3)), 'the first note has nothing to compare with, and doesn\'t claim cookies were lost');
  noErrors(e3); await e3.close();

  // why the login ended: the two marker cookies the web view still has, and when the app last saw you logged in
  const robots = (cookies) => ({ match: /strava\.com\/robots\.txt/, respond: { body: `<!doctype html><script>${cookies.map((c) => `if (!sessionStorage.${c}) { sessionStorage.${c} = 1; document.cookie = '${c}=1; path=/'; }`).join('')}</script>`, contentType: 'text/html' } });
  const ago = (min) => +new Date(sc.now) - min * 60000;
  const cases = [
    { label: 'iOS closed Scriptable', cookies: ['sd_kept'], session: { okAt: ago(36), probed: 1 }, log: /session: why: iOS closed Scriptable, and Strava's login ends with it/, told: true },
    { label: 'Strava ended it', cookies: ['sd_kept', 'sd_alive'], session: { okAt: ago(36), probed: 1 }, log: /session: why: Strava ended it/, told: false },
    { label: 'the last login wasn\'t finished', cookies: ['sd_kept', 'sd_alive'], session: { okAt: ago(88), outAt: ago(51), probed: 1 }, log: /session: why: the last login wasn't finished/, told: false },
  ];
  for (const c of cases) {
    console.log('  · logged out: ' + c.label);
    const kc = Object.assign({}, sc.fixtures({ id: 'app-test' }).keychain, { 'strava-digest-session': JSON.stringify(c.session) });
    const e = await start(browser, { loggedIn: false, ai: fakeAI(), routes: [robots(c.cookies), ...routes], keychain: kc });
    check(await until(() => has(e, '[data-act="login"]'), 20000), 'the login page shows');
    check(c.log.test(log(e)), 'the log says why');
    check((await has(e, '#whyout')) === c.told, c.told ? 'and so does the login page' : 'the login page doesn\'t blame iOS');
    noErrors(e); await e.close();
  }
} };
