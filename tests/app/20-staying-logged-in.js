// 20. 🔑 Staying logged in: on Strava's login page the app ticks "remember me" and keeps the email you type; the next
//     login page has it filled in. The start-up log notes each session: when you logged in, when the session ended, and
//     whether the web view's session and long-lived cookies survived since the last run, and so why the login ended.
//     🍪 A login cookie saved in Settings is put back when iOS dropped the login, taken out when Strava refuses it, and
//     forgotten on Remove and on logging out; its value never leaves the Keychain and strava.com.
'use strict';
const { fakeAI } = require('../lib/fake-ai');

module.exports = { n: 20, title: 'Staying logged in', run: async (browser, H) => {
  const { start, check, until, pg, has, tap, text, noErrors, sc } = H;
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

  // 🍪 the saved login cookie (experimental). robots.txt tells the pretend Strava which cookies the web view holds.
  const GOOD = 'q7w8e9r0t1y2u3i4o5p6a7s8d9f0g1h2', KC = 'strava-digest-login-cookie', V = '_strava4_session';
  const base = () => sc.fixtures({ id: 'app-test' }).keychain;
  const cookieWorld = (auth, marks) => { auth.sent = []; auth.native = []; return [
    { match: /strava\.com\/robots\.txt/, respond: { contentType: 'text/html', body: `<!doctype html><script>${marks.map((c) => `document.cookie='${c}=1; path=/';`).join('')}var x=new XMLHttpRequest();x.open('GET','/seen-cookies?c='+encodeURIComponent(document.cookie),false);x.send();</script>` } },
    { match: /strava\.com\/seen-cookies/, respond: (req) => { const c = decodeURIComponent(req.url.split('c=')[1] || ''); auth.sent.push(c); if (c.includes(V + '=' + GOOD)) auth.loggedIn = true; return { body: 'ok', contentType: 'text/plain' }; } },
    { match: (url, req) => /strava\.com\/settings\/profile/.test(url) && !req.fromPage, respond: (req) => { auth.native.push(req.headers.Cookie || ''); return (req.headers.Cookie || '').includes(GOOD) ? { body: '<html><a href="/athletes/1">Me</a></html>', contentType: 'text/html' } : { status: 401, body: 'no', contentType: 'text/html' }; } },
    ...routes]; };
  const secret = async (emu, v, what) => {
    const files = [...emu.files.values()].some((f) => String(f).includes(v)), page = (await pg(emu).content()).includes(v), url = emu.requests.some((r) => String(r.url).includes(v));
    check(!log(emu).includes(v) && !files && !page && !url, what);
  };
  {
    console.log('  · 🍪 iOS closed Scriptable, with a saved cookie');
    const auth = { loggedIn: false, ai: fakeAI() }; auth.routes = cookieWorld(auth, ['sd_kept']);
    auth.keychain = Object.assign(base(), { [KC]: GOOD, 'strava-digest-session': JSON.stringify({ okAt: ago(36), probed: 1, cookieAt: ago(3000) }) });
    const e = await start(browser, auth);
    check(await until(() => has(e, 'section.person'), 30000), 'the digest opens without a login page');
    check(auth.sent[0].includes(V + '=' + GOOD), 'the cookie is back before Strava is asked anything');
    check(/saved login cookie put back/.test(log(e)) && /still logged in, .*with your saved cookie/.test(log(e)), 'the log says so');
    check(await until(() => auth.native.length === 1 && /saved login cookie \(2 days ago\): Strava accepts it/.test(log(e)), 8000), 'once the digest is up, Strava is asked whether it still works');
    await secret(e, GOOD, 'the cookie itself is never in the log, a file, the page or an address');
    noErrors(e); await e.close();
  }
  {
    console.log('  · 🍪 a saved cookie Strava no longer accepts');
    const OLD = 'zzzz8e9r0t1y2u3i4o5p6a7s8d9f0000', auth = { loggedIn: false, ai: fakeAI() }; auth.routes = cookieWorld(auth, ['sd_kept']);
    auth.keychain = Object.assign(base(), { [KC]: OLD, 'strava-digest-session': JSON.stringify({ okAt: ago(36), probed: 1, cookieAt: ago(3000), cookieOkAt: ago(36) }) });
    const e = await start(browser, auth);
    check(await until(() => has(e, '#cookiebad'), 20000), 'the login page shows and says the cookie no longer works');
    check(/Strava no longer accepts the saved login cookie \(saved 2 days ago, last accepted 36 min ago\)/.test(log(e)), 'the log says how long it lasted');
    await tap(e, '[data-act="login"]'); await until(() => has(e, '#signin'), 8000);
    check(!(await pg(e).evaluate(() => document.cookie)).includes(V), 'it is taken out, so it can\'t get in the way of the new login');
    await tap(e, '#signin');
    check(await until(() => has(e, 'section.person'), 30000), 'logging in works as before');
    noErrors(e); await e.close();
  }
  {
    console.log('  · 🍪 the web view is still logged in');
    const auth = { loggedIn: true, ai: fakeAI() }; auth.routes = cookieWorld(auth, ['sd_kept', 'sd_alive']);
    const kc = Object.assign(base(), { 'strava-digest-session': JSON.stringify({ okAt: ago(5), probed: 1 }) });
    const e = await start(browser, Object.assign(auth, { keychain: kc, alerts: [{ index: 0, text: ['strava_remember_id=1234567890123456'] }, { index: 0, text: [`_ga=GA1.2.3; ${V}=${GOOD}; sp=1`] }] }));
    await until(() => has(e, 'section.person'), 30000);
    check(auth.native.length === 0 && !auth.sent.join().includes(V), 'without a saved cookie nothing is put back or asked');
    await tap(e, '[data-act="settings"]'); await until(() => has(e, '#cfgsheet [data-act="cookie-paste"]'), 6000);
    await tap(e, '#cfgsheet [data-act="cookie-paste"]');
    check(await until(() => text(e, '#toast').then((t) => /isn't Strava's _strava4_session/.test(t)), 5000) && !e.keychain.has(KC), 'another cookie is refused, nothing is saved');
    await tap(e, '#cfgsheet [data-act="cookie-paste"]');
    check(await until(() => e.keychain.get(KC) === GOOD, 5000), 'a whole Cookie header is fine: only the login cookie is kept, in the Keychain');
    check(await until(() => text(e, '#cookiemsg').then((t) => /ends in …g1h2\. Strava last accepted it/.test(t)), 5000), 'Settings shows its last four characters and that Strava accepts it');
    await secret(e, GOOD, 'and never the cookie itself');
    await tap(e, '#cfgsheet [data-act="cookie-remove"]');
    check(e.keychain.has(KC), 'Remove asks first');
    await tap(e, '#cfgsheet [data-act="cookie-remove"]');
    check(await until(() => !e.keychain.has(KC), 5000), 'then forgets it');
    noErrors(e); await e.close();
  }
  {
    console.log('  · 🍪 logging out');
    const auth = { loggedIn: true, ai: fakeAI() }; auth.routes = cookieWorld(auth, ['sd_kept', 'sd_alive']); auth.keychain = Object.assign(base(), { [KC]: GOOD });
    const e = await start(browser, auth);
    await until(() => has(e, 'section.person'), 30000);
    await tap(e, '[data-act="settings"]'); await until(() => has(e, '#cfgsheet [data-act="logout"]'), 6000);
    await tap(e, '#cfgsheet [data-act="logout"]'); await tap(e, '#cfgsheet [data-act="logout"]');
    check(await until(() => has(e, '[data-act="login"]'), 20000) && !e.keychain.has(KC), 'Log out of Strava forgets the cookie, so you stay logged out');
    noErrors(e); await e.close();
  }
} };
