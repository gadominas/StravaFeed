// 20. 🔑 Staying logged in: on Strava's login page the app ticks "remember me" and keeps the email you type; the next
//     login page has it filled in. The start-up log notes each session: when you logged in, when the session ended, and
//     whether the web view's session and long-lived cookies survived since the last run.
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
  check(/session: still logged in, logged in .*; since the last run: session cookies/.test(log(e3)), 'the log notes the session and what the web view kept');
  noErrors(e3); await e3.close();
} };
