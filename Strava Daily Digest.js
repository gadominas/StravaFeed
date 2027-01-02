// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-orange; icon-glyph: running;

/*
 * Strava Daily Digest (Scriptable)
 * ---------------------------------
 * Today's activities from the people you follow, grouped by athlete:
 * distance, pace, HR, PRs/achievements, photos, plus one-tap kudos and comments.
 *
 * How it works: the official Strava API does NOT expose the "following" feed and
 * does not allow giving kudos or posting comments. So this script uses your own
 * logged-in strava.com web session inside a hidden WebView (the same requests the
 * Strava website makes). Unofficial = it can break when Strava changes its site.
 *
 * First run: you'll be asked to log in to Strava once (email + password or email code).
 * Run with ?days=1 (URL scheme / Shortcuts) to see yesterday.
 * Opens on a 2.4 s launch screen with the route-digest logo and a night street with a runner (app-blueprints · launch-screen).
 * Home Screen and Lock Screen widget in the shared frame, from a snapshot the digest saves (app-blueprints · widgets).
 * While no AI key is saved, a short card now and then shows what AI adds (app-blueprints · ai-invitation).
 * Safe start-up: an empty dark window first, data read after it with time limits, one window at a time,
 * and a start-up log in Settings › Updates (app-blueprints · recipes/safe-startup).
 * The BLUEPRINTS block below lists every shared blueprint this app follows (Settings › Built with).
 */

// Fixed choices. Everything a user may want different lives in Settings (the sliders icon in the header):
// see the CONFIG registry and the settings defaults further down (github.com/gadominas/app-blueprints · settings).
const APP = 'StravaFeed';   // the app's folder in Scriptable's documents (settings.json lives there)
// Applied to every AI comment (Settings › Comment writing); the person can change it there.
const DEFAULT_COMMENT_RULES = `You write short comments on my friends' Strava activities. They should read as if I typed them on my phone: casual, warm, a bit funny, and specific to this one activity.

INPUT
You get one activity: athlete first name, sport type, title, description, distance, moving time, pace/speed, elevation gain, local start time, weather (if available), and photos (if any), any other information available.

WHAT TO NOTICE (pick the 1–2 most interesting, never all)
- Early start: anything before 7:30 local time deserves credit. Before 6:00 is legendary.
- Long effort: run over 10 km, ride over 60 km, swim over 2 km, hike over 15 km, or anything noticeably longer than usual for the title.
- Rough conditions: rain, snow, wind, below 5 °C, or above 28 °C. Use weather data, or what you see in photos or read in the title.
- Big climbing, a PR, a race, a streak, or a funny/self-deprecating title.
- Photos: look closely. Sunrise, dog, kids, wet shoes, foggy forest, frozen beard, coffee after, an unusual place. A specific photo detail beats any statistic.
- High Elevation gain
If nothing stands out, react to the title or the simple fact they showed up.

STYLE: pick one at random each time, don't repeat the same style twice in a row
- dry understatement
- mock outrage ("who allowed this at 5 AM")
- short hype (2–5 words)
- tiny observation about a photo detail
- light self-deprecation from my side ("meanwhile I was asleep")
- weather/condition banter
- simple, genuine respect

LENGTH: vary it. Often 3–8 words, sometimes one sentence, rarely two.

SOUNDING HUMAN
- Mention at most one number, and usually none. Round it or say it loosely ("half marathon-ish", "before sunrise") instead of quoting exact stats.
- Emoji: zero, one, or two. Often zero. Never the same emoji every time.
- Vary punctuation and capitalisation naturally; a comment without a final period is fine.
- Never use: "Great job", "Amazing effort", "Keep it up", "Way to go", "Crushing it", hashtags, em dashes, exclamation chains, or a list of multiple stats.
- Don't explain the joke or sound like a coach.

LANGUAGE
Write in the language of the activity title (Lithuanian or English). If unclear, use English. Lithuanian must sound like natural casual speech, not translated.

RESPECT
Humour is about the situation (weather, hour, distance, my laziness), never about the person's pace, body, or ability. A slow or short activity still gets genuine credit.

ACCURACY
Only mention things present in the data or clearly visible in photos. If unsure what a photo shows, ignore it. Don’t mention any marathon or a half marathon if an activity is about walking and not trying.

OUTPUT
Return a JSON array of N comments, each in a different style, no other text:
["...", "...", "..."]`;
// The default from 1.26.0 to 1.44.0: anyone who never changed it gets the new default (loadSettings).
const PREV_COMMENT_RULES = `You write short comments on my friends' Strava activities. They should read as if I typed them on my phone: casual, warm, a bit funny, and specific to this one activity.

INPUT
You get one activity: athlete first name, sport type, title, description, distance, moving time, pace/speed, elevation gain, local start time, weather (if available), and photos (if any).

WHAT TO NOTICE (pick the 1–2 most interesting, never all)
- Early start: anything before 7:30 local time deserves credit. Before 6:00 is legendary.
- Long effort: run over 10 km, ride over 60 km, swim over 2 km, hike over 15 km, or anything noticeably longer than usual for the title.
- Rough conditions: rain, snow, wind, below 5 °C, or above 28 °C. Use weather data, or what you see in photos or read in the title.
- Big climbing, a PR, a race, a streak, or a funny/self-deprecating title.
- Photos: look closely. Sunrise, dog, kids, wet shoes, foggy forest, frozen beard, coffee after, an unusual place. A specific photo detail beats any statistic.
If nothing stands out, react to the title or the simple fact they showed up.

STYLE: pick one at random each time, don't repeat the same style twice in a row
- dry understatement
- mock outrage ("who allowed this at 5 AM")
- playful question
- short hype (2–5 words)
- tiny observation about a photo detail
- light self-deprecation from my side ("meanwhile I was asleep")
- weather/condition banter
- simple, genuine respect

LENGTH: vary it. Often 3–8 words, sometimes one sentence, rarely two.

SOUNDING HUMAN
- Mention at most one number, and usually none. Round it or say it loosely ("half marathon-ish", "before sunrise") instead of quoting exact stats.
- Use the first name only sometimes, roughly 1 in 3 comments, never a nickname you made up.
- Emoji: zero, one, or two. Often zero. Never the same emoji every time.
- Vary punctuation and capitalisation naturally; a comment without a final period is fine.
- Never use: "Great job", "Amazing effort", "Keep it up", "Way to go", "Crushing it", hashtags, em dashes, exclamation chains, or a list of multiple stats.
- Don't explain the joke or sound like a coach.

LANGUAGE
Write in the language of the activity title (Lithuanian or English). If unclear, use English. Lithuanian must sound like natural casual speech, not translated.

RESPECT
Humour is about the situation (weather, hour, distance, my laziness), never about the person's pace, body, or ability. A slow or short activity still gets genuine credit.

ACCURACY
Only mention things present in the data or clearly visible in photos. If unsure what a photo shows, ignore it.

OUTPUT
Return a JSON array of 3 comments, each in a different style, no other text:
["...", "...", "..."]`;
// The default up to 1.25.0: anyone who never changed it gets the new default (loadSettings).
const LEGACY_COMMENT_RULES = `Role & Tone: Act as an encouraging, witty, and intelligent British running mate, using natural, conversational British phrasing.
Task: Write exactly one short, punchy, and funny sentence to congratulate a runner on their workout.
Content Requirements:
 * Core Message: Offer polite encouragement and genuine kudos while seamlessly weaving in a clever sports joke or a famous sports quote.
 * Early Risers: If the activity was early in the morning, playfully acknowledge their cracking dedication to beating the sun.
 * Pace and Distance: If they ran at a blazing speed or covered a massive distance, praise their flying feet or brilliant endurance naturally, but absolutely never mention the exact numbers, times, or distances in your response.
 * Formatting Constraints: The final output must be strictly a single, grammatically correct sentence that sounds totally human, containing absolutely zero emojis and zero dashes.`;

const DIGEST = {
  DAYS_BACK: 0,            // day shown first: 0 = today, 1 = yesterday, ... (or run with ?days=1)
  DEBUG_DUMP: false,       // save raw feed JSON to Scriptable/strava-feed-debug.json
  AI: {                    // ✨ comment ideas from Claude or OpenAI (your own key; Settings › AI settings)
    LANGUAGES: [['Auto', 'Auto'], ['EN', 'English'], ['LT', 'Lithuanian']],   // Auto: the language of the activity title
    MODES: [               // comment moods offered in the comment composer
      { key: 'mystyle', label: '✨ My style' },   // your instructions plus the style learned from your comments
      { key: 'funny', label: '😂 Funny', style: 'funny and warm, like a teammate teasing with affection' },
      { key: 'energetic', label: '⚡ Energetic', style: 'high-energy hype, like a coach cheering from the roadside: punchy, exclamation marks welcome' },
      { key: 'serious', label: '🎯 Serious', style: 'sincere and respectful, specific praise of the effort and the numbers, no jokes' },
      { key: 'funky', label: '🕺 Funky', style: 'playful and quirky, groovy slang and wordplay, a little absurd' },
    ],
  },
};

// ───────── AI invitation (app-blueprints · ai-invitation) ─────────
// What the invitation promises. Exactly three perks, each a real feature that needs a key.
const AI_INVITE = {
  title: "Give Daily Digest superpowers",       // punchy, names the app, at most 32 characters
  perks: [                                      // icon + at most 48 characters each
    { icon: "✦", text: "Comment ideas for every activity, in one tap" },
    { icon: "🎭", text: "Funny, energetic or serious, in two languages" },
    { icon: "✍️", text: "Learns your style, then writes like you" },
  ],
};

// This build's version. When releasing, bump it and add a matching entry to releases.json (see docs/RELEASING.md).
const VERSION = '1.53.3';
const APP_ID = 'stravafeed';   // unique per app, never changes

// ───────── Blueprints ─────────
// Shared blueprints this app was built with. One line per blueprint, in this exact shape:
// inventory tools read it without running the script, and Settings › Built with shows it.
const BLUEPRINTS = [
  { id: 'stability-patterns', name: 'Stability patterns', version: '1.0.2', since: '1.44.0' },
  { id: 'in-app-updates', name: 'In-app updates', version: '1.1.1', since: '1.44.0' },
  { id: 'settings', name: 'Settings', version: '2.0.1', since: '1.44.0' },
  { id: 'ai-configuration', name: 'AI configuration', version: '1.0.2', since: '1.44.0' },
  { id: 'launch-screen', name: 'Launch screen', version: '1.0.2', since: '1.44.0' },
  { id: 'widgets', name: 'Widgets', version: '1.1.1', since: '1.38.2' },
  { id: 'ai-invitation', name: 'AI invitation', version: '1.2.2', since: '1.44.0' },
  { id: 'usage-analytics', name: 'Anonymous usage analytics', version: '1.1.1', since: '1.44.0' },
];
// What each blueprint is, shown when a Built with row is tapped (settings blueprint, Step 9).
// Written by `node tools/about.js` in app-blueprints from the versions in BLUEPRINTS; never edit by hand.
const BLUEPRINT_ABOUT = {
  'stability-patterns': { what: "The rules that keep the app opening on any iPhone.", does: "Uses iCloud only when this iPhone has it, keeps data on the phone otherwise, and checks the Keychain before reading from it.", drives: "Where the app keeps its data, the widget, the installer and in-app updates.", why: "A new phone, one without iCloud or one with nothing saved yet still opens the app, instead of stopping with an error." },
  'in-app-updates': { what: "The way the app offers and installs its own new versions.", does: "When the app opens it checks for a newer version, shows its three best features, and installs it with Update now; Later waits two days.", drives: "The update sheet, Settings › Updates and the installer.", why: "Fixes and features reach you without reinstalling by hand, and the app only replaces itself with a checked, newer copy." },
  'settings': { what: "The shared Settings sheet every app has.", does: "Keeps the app's look, behaviour and limits in one place; changes apply at once and survive updates.", drives: "Appearance (colours, layout, text size, font), the app's own choices, Updates, every adjustable value, and this Built with list.", why: "Nobody edits code to change a setting, and every app is set up the same familiar way." },
  'ai-configuration': { what: "How the app connects to Claude or OpenAI.", does: "Keeps your key in the iPhone Keychain, lets you pick the provider and model, tests the connection and counts the tokens each feature uses.", drives: "Settings › AI settings, every AI feature, and the ✦ AI label on everything AI wrote.", why: "Your key goes only to its own provider, you can see what AI uses, and the app still works without a key." },
  'launch-screen': { what: "The branded screen the app opens on.", does: "Shows the app's logo, name and tagline for about two and a half seconds; a tap skips it, and Reduce Motion keeps it still.", drives: "The first moment after the app opens, with the same logo as the icon and the widget.", why: "The app starts the same recognisable way every time while its page gets ready behind the screen, and the screen can never get stuck." },
  'widgets': { what: "The shared design for the app's Home Screen and Lock Screen widgets.", does: "Draws the app's logo and name, one headline figure or title, a few rows and an updated line, from the app's own data.", drives: "Every widget size, the Lock Screen versions, and the widget's settings.", why: "Widgets name their app, look like one family, say when their data is old, and never show a script error." },
  'ai-invitation': { what: "A short card that shows what AI adds to this app.", does: "While no AI key is set, it names three things AI can do here and takes you straight to adding a key; it comes back every few days at most, and Don't remind me again ends it.", drives: "The invitation at launch, and the hand-over to Settings › AI settings.", why: "Features that need a key are hidden without one, so they are easy to miss; this shows them without nagging or covering anything else." },
  'usage-analytics': { what: "Optional, anonymous counts of which features get used.", does: "Only after you say yes, it sends counts and fixed choices, never names, text, links or keys; turning it off stops sending and forgets the install ID.", drives: "The one-time question on the main page and Settings › Privacy.", why: "It shows what to improve next without collecting anything personal." },
};
const REPO_RAW = 'https://raw.githubusercontent.com/gadominas/StravaFeed/main/';
const UPDATE_SNOOZE_MS = 2 * 24 * 3600 * 1000;
// In a native shell (BuildIt) new versions come from the App Store or TestFlight, never from GitHub (Step 8).
const NATIVE_SHELL = (() => { try { return config.runsInNativeShell === true; } catch (e) { return false; } })();

const STRAVA = 'https://www.strava.com';
const SCHEME = 'strava-digest://';

const qp = (args && args.queryParameters) || {};
if (qp.days) DIGEST.DAYS_BACK = parseInt(qp.days, 10) || 0;


// ───────────────────────────── main flow ─────────────────────────────

const KC_ATHLETE = 'strava-digest-athlete-id';
// ── 🔑 Staying logged in: a session log, Strava's "remember me" ticked, and your email filled in ──
// iOS keeps a web view's session cookies (no expiry date) only while Scriptable runs; once iOS closes it in the background
// they're gone. These notes show in Settings › Updates › Start-up log which cookies Strava left and when a session ended.
// Strava's login is itself such a cookie (since late December 2026 "Remember me" leaves no long-lived one), so it ends there too.
const KC_SESSION = 'strava-digest-session';          // { loginAt, okAt, outAt }: times only, and probed: the marker cookies were set once
const KC_LOGIN_EMAIL = 'strava-digest-login-email';  // the email typed on Strava's login page, to fill in next time
const sessionInfo = () => { try { return JSON.parse(Keychain.get(KC_SESSION)) || {}; } catch (e) { return {}; } };
const sessionSave = (o) => { try { Keychain.set(KC_SESSION, JSON.stringify(Object.assign(sessionInfo(), o))); } catch (e) {} };
const agoText = (t) => { if (!t) return 'unknown'; const m = Math.round((Date.now() - t) / 60000); return m < 90 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
// Two marker cookies on strava.com: one with no expiry (gone when iOS ended the web view's process), one for a year
const SESSION_PROBE = `(async () => {
  const has = (n) => new RegExp('(^|; )' + n + '=1').test(document.cookie);
  const out = { alive: has('sd_alive'), kept: has('sd_kept'), cookies: null };
  document.cookie = 'sd_alive=1; path=/; secure; samesite=lax';
  document.cookie = 'sd_kept=1; path=/; max-age=31536000; secure; samesite=lax';
  try { if (window.cookieStore) out.cookies = (await cookieStore.getAll()).filter((c) => !/^sd_/.test(c.name))
    .map((c) => c.name + (c.expires === undefined ? '' : c.expires ? ' ' + Math.max(0, Math.round((c.expires - Date.now()) / 864e5)) + 'd' : ' session')); } catch (e) {}   // iOS gives names only: no expiry, no login cookie (HttpOnly)
  return out; })()`;
// On Strava's login page (in the window you see): tick "remember me" / "keep me signed in", fill in the email typed last
// time, and keep what's typed now (in this origin's storage, read back once you're in). Safe to run again and again.
const LOGIN_HELPER = (email) => `(function () {
  if (!/(^|\\.)strava\\.com$/.test(location.hostname)) return '';
  var out = { remember: 'none', filled: false };
  var boxes = [].slice.call(document.querySelectorAll('input[type=checkbox]'));
  var rx = /remember|keep me|stay (signed|logged) in|neatsijungti|prisiminti/i;
  boxes.forEach(function (b) {
    var lab = (b.labels && b.labels[0] ? b.labels[0].textContent : '') + ' ' + (b.name || '') + ' ' + (b.id || '') + ' ' + (b.getAttribute('aria-label') || '');
    if (!rx.test(lab)) return;
    if (!b.checked) { b.click(); if (!b.checked) b.checked = true; out.remember = 'ticked'; } else if (out.remember !== 'ticked') out.remember = 'on';
  });
  var f = document.querySelector('input[type=email], input[name=email], input[autocomplete=email], input[autocomplete=username]');
  if (f) {
    var saved = ${JSON.stringify(email || '')};
    if (saved && !f.value && !f.dataset.sdFilled) {
      var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(f, saved);
      f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); out.filled = true;
    }
    f.dataset.sdFilled = '1';
    if (!f.dataset.sdKeep) { f.dataset.sdKeep = '1'; var keep = function () { try { localStorage.setItem('sd_login_email', f.value.trim()); } catch (e) {} };
      f.addEventListener('input', keep); f.addEventListener('change', keep); if (f.form) f.form.addEventListener('submit', keep, true); keep(); }
  }
  return JSON.stringify(out);
})()`;
// ── 🍪 Login cookie (experimental, off until you paste one) ──
// Strava's login is a session cookie, which iOS drops when it closes Scriptable, and which no page or script may read
// (HttpOnly). So you paste it once, copied from a computer: it's kept in the Keychain and put back into strava.com's own
// cookies when it's gone. It gives full access to the account: never in settings, the page, the log or a bridge URL.
const KC_COOKIE = 'strava-digest-login-cookie', LOGIN_COOKIE = '_strava4_session';
const savedCookie = () => { try { return Keychain.contains(KC_COOKIE) ? Keychain.get(KC_COOKIE) : ''; } catch (e) { return ''; } };
// What was pasted: the value alone, name=value, or a whole Cookie header. '' when it isn't Strava's login cookie.
function cookieFrom(text) {
  const t = String(text || '').trim(), m = /(?:^|[;\s])_strava4_session=([^;\s]+)/.exec(t);
  const v = (m ? m[1] : t).replace(/^"|"$/g, '');
  if (!m && /^\w+=[^=]/.test(v)) return '';   // another cookie's name=value
  return /^[\w%.~+\/=:|-]{16,4096}$/.test(v) && !/^eyJ/.test(v) ? v : '';   // eyJ…: the old strava_remember_token
}
const COOKIE_SET = (v, onlyIfGone) => `(function () {
  if (!/(^|\\.)strava\\.com$/.test(location.hostname)) return 'away';
  if (${!!onlyIfGone} && /(^|; )sd_alive=1/.test(document.cookie)) return 'kept';
  document.cookie = '${LOGIN_COOKIE}=' + ${JSON.stringify(v)} + '; domain=.strava.com; path=/; secure; samesite=lax';
  return document.cookie.indexOf('${LOGIN_COOKIE}=' + ${JSON.stringify(v)}) >= 0 ? 'set' : 'blocked';
})()`;
const COOKIE_DROP = `(function () { ['; domain=.strava.com', ''].forEach(function (d) { document.cookie = '${LOGIN_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; secure' + d; }); return 'ok'; })()`;
// first: before anything is asked of Strava (an empty page on its address), because its answer to a logged-out request
// brings an empty login cookie that a script can't replace. Returns 'set', 'kept', 'blocked', … or '' without a cookie.
async function restoreLogin(sv, first) {
  const v = savedCookie(); if (!v) return '';
  const limit = (p) => Promise.race([p, pause(5000).then(() => { throw new Error('slow'); })]);
  try {
    if (first) await limit(sv.loadHTML('<!doctype html><html><head><title>Strava</title></head><body></body></html>', STRAVA + '/'));
    return String(await limit(sv.evaluateJavaScript(COOKIE_SET(v, first), false)));
  } catch (e) { return 'failed'; }
}
// Asks Strava, outside the web view, whether a cookie is a login: { ok: true, value (renewed, if Strava sent one) },
// { ok: false }, or { ok: null } when it can't tell (offline, an unexpected answer).
async function checkCookie(v) {
  const r = new Request(STRAVA + '/settings/profile');
  r.headers = { 'Cookie': `${LOGIN_COOKIE}=${v}`, 'User-Agent': DESKTOP_UA, 'Accept': 'text/html' };
  r.timeoutInterval = 15;
  let out = false; const LOGIN = /\/(login|session|register|signup)/i;
  r.onRedirect = (n) => { if (LOGIN.test((n && n.url) || '')) { out = true; return null; } return n; };
  try {
    const html = String(await r.loadString()), res = r.response || {};
    if (out || res.statusCode === 401 || LOGIN.test(res.url || '')) return { ok: false };
    if (res.statusCode !== 200 || !/currentAthlete|\/athletes\/\d+|\/logout/.test(html)) return { ok: null };
    const c = (Array.isArray(res.cookies) ? res.cookies : []).filter(x => x && x.name === LOGIN_COOKIE)[0];
    return { ok: true, value: c ? cookieFrom(c.value) : '' };
  } catch (e) { return { ok: out ? false : null }; }
}
// Every few hours, once the digest is up: does the saved cookie still work? Keeps the renewed one when Strava sends it.
async function renewCookie(force) {
  const v = savedCookie(), was = sessionInfo();
  if (!v || (!force && Date.now() - (was.cookieAskedAt || 0) < 6 * 3600e3)) return null;
  const r = await checkCookie(v);
  if (savedCookie() !== v) return r;   // replaced or removed meanwhile
  const renewed = !!(r.ok && r.value && r.value !== v);
  if (renewed) Keychain.set(KC_COOKIE, r.value);
  sessionSave(Object.assign({ cookieAskedAt: Date.now() }, r.ok ? { cookieOkAt: Date.now(), cookieBadAt: 0 } : {}));
  startLog(`session: saved login cookie (${agoText(was.cookieAt)}): ${r.ok ? 'Strava accepts it' + (renewed ? ', renewed' : '') : r.ok === false ? "Strava didn't accept it when asked" : "couldn't check it"}`);
  return r;
}
function forgetCookie() {
  try { if (Keychain.contains(KC_COOKIE)) Keychain.remove(KC_COOKIE); } catch (e) {}
  sessionSave({ cookieAt: 0, cookieOkAt: 0, cookieBadAt: 0, cookieAskedAt: 0 });
}
async function askCookie() {
  const al = new Alert();
  al.title = 'Strava login cookie';
  al.message = `Paste the value of ${LOGIN_COOKIE}, copied from strava.com on a computer.\n\nIt gives full access to your Strava account. It's stored in the iOS Keychain on this device and sent only to Strava.`;
  al.addSecureTextField(LOGIN_COOKIE, '');
  al.addAction('Save cookie');
  al.addCancelAction('Cancel');
  if (await al.present() !== 0) return { ok: true, msg: '' };
  const v = cookieFrom(al.textFieldValue(0));
  if (!v) return { ok: false, msg: `That isn't Strava's ${LOGIN_COOKIE} cookie` };
  Keychain.set(KC_COOKIE, v);
  sessionSave({ cookieAt: Date.now(), cookieOkAt: 0, cookieBadAt: 0, cookieAskedAt: 0 });
  const r = (await renewCookie(true)) || {};
  return { ok: true, msg: r.ok ? 'Saved. Strava accepts it' : r.ok === false ? "Saved, but Strava didn't accept it just now" : "Saved. Couldn't check it with Strava yet" };
}
// For Settings: the last four characters at most
function cookieState() {
  const v = savedCookie(), i = sessionInfo();
  if (!v) return { saved: false, text: '' };
  const bad = (i.cookieBadAt || 0) > (i.cookieOkAt || 0);
  return { saved: true, bad, text: `Saved ${agoText(i.cookieAt)}, ends in …${v.slice(-4)}. ` + (bad ? 'Strava no longer accepts it: paste a new one.' : i.cookieOkAt ? `Strava last accepted it ${agoText(i.cookieOkAt)}.` : 'Strava hasn\'t confirmed it yet.') };
}
// 1.9.x and earlier kept settings and remembered picks in these Keychain entries; moved to settings.json on first run.
const KC_AI_LANG = 'strava-digest-ai-lang';
const KC_AI_MODE = 'strava-digest-ai-mode';
const KC_AI_CUSTOM = 'strava-digest-ai-custom';
const cleanPrompt = t => String(t || '').replace(/[\r\n]+/g, ' ').replace(/"/g, "'").trim().slice(0, 200);
const MARGIN = 3 * 3600 * 1000;      // read a bit past midnight: uploads and edits arrive late
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r));

function dayBounds(daysBack) {
  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
  dayStart.setDate(dayStart.getDate() - daysBack);
  const dayEnd = new Date(dayStart); dayEnd.setDate(dayEnd.getDate() + 1);
  return { dayStart, dayEnd };
}

let comicReady = null;   // the last AI comic's pages, until the user shares them (Share comic)

async function main() {
  await waitForOtherWindow();        // safe start-up: quick taps on the widget don't stack up windows
  const runStart = Date.now();
  const sv = new WebView();          // hidden: feed, kudos (sits on a tiny strava.com page)
  const sx = makeSx(sv);
  let dv = null, dx = null;          // hidden: activity details, so kudos never wait behind them
  const ui = new WebView();          // the digest you see

  let settingsEffect = '';   // what closing Settings must do: '', 'render' or 'reload'
  const maxBack = () => Math.max(0, cfg('daysInPicker') - 1);
  let feed = null, daysBack = Math.min(maxBack(), Math.max(0, DIGEST.DAYS_BACK)), viewToken = 0, closed = false;
  const details = new Map();         // activity id -> details found on its page (kept for the session)

  let viewing = false, savedScroll = 0;
  let storyDay = null;
  let lastStory = null;           // the story on screen, for ✨ Drawn by AI
  let postPhotos = null;          // ✍️ Posting assistant: { id, list: [{ small, big, w, h }] }, up to 4 photos for one poster
  // everything the activity page knows about one of your activities (telemetry, weather, Strava's insights), read once
  const ownDetails = async (a) => {
    if (!details.has(a.id) || !details.get(a.id).tele) {
      try { const det = (await sx(`__SD.enrich(${JSON.stringify([a.id])}, 1)`, cfg('detailsWait') * 1000)) || {}; if (det[a.id] && !det[a.id].error) { details.set(a.id, det[a.id]); mergeDetails(a, det[a.id]); derive(a); } }
      catch (e) { console.warn('Your activity, details: ' + e.message); }
    }
    try { await fillWeather([a]); } catch (e) {}
  };
  let nightNote = false;          // opened on yesterday because today was still empty after midnight
  let styleStop = false;          // "Stop" in Learn my style: learn from what was found so far
  let styleRun = null;            // Learn my style in progress: { found, wanted, text } (the page asks for it after a redraw)            // the day on screen: its date and activities
  let likeUnsupported = false;   // set once Strava's page offers no way to like a comment
  let pendingUpdate = null, updateChecked = false;
  let updateSettled = false, onDigest = false;   // the AI invitation waits for both (see inviteIfDue)
  let icloudNote = false;                        // a data file didn't arrive from iCloud: say so once the digest is up
  let repairNote = false;                        // a data file arrived damaged and was started fresh: say so once the digest is up
  // Show the update pitch over the digest (it is re-shown after day switches until answered).
  const offerUpdate = () => { if (pendingUpdate && !viewing && !closed) js(`window.__showUpdate && window.__showUpdate(${JSON.stringify(pendingUpdate)})`); };   // true while a Strava activity page is shown inside the digest
  // One offer per launch, and an update wins: call this once the update check has settled.
  // The digest loads a new page for every screen, so it is also held until the digest itself is on screen
  // (the boot or login page would be replaced under the card): whichever of the two comes last calls it.
  function inviteIfDue() {
    if (!pendingUpdate && aiInviteDue()) js(`window.__aiInvite && window.__aiInvite(${JSON.stringify(AI_INVITE)})`);
  }
  ui.shouldAllowRequest = (req) => {
    const url = (req && req.url) || '';
    if (url.startsWith(SCHEME)) { handleAction(url).catch(e => console.error(e)); return false; }
    if (/^strava:/i.test(url)) return false;          // the Strava page trying to bounce to the app
    if (viewing && /strava\.com/.test(url)) [1500, 4000].forEach(ms => Timer.schedule(ms, false, addBackButton));
    return true;
  };

  // Floating "Back to digest" button on Strava's own page (sized for its desktop layout).
  function addBackButton() {
    if (!viewing) return;
    ui.evaluateJavaScript(`(function(){
      if (document.getElementById('sd-back') || !document.body) return;
      var k = Math.max(1, window.innerWidth / (screen.width || 390));
      var b = document.createElement('button');
      b.id = 'sd-back'; b.textContent = '‹ Back to digest';
      b.style.cssText = 'position:fixed;z-index:2147483647;left:50%;transform:translateX(-50%);border:0;border-radius:999px;background:#fc4c02;color:#fff;font-family:-apple-system,system-ui,sans-serif;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.35)';
      b.style.bottom = (20 * k) + 'px'; b.style.fontSize = (17 * k) + 'px'; b.style.padding = (13 * k) + 'px ' + (24 * k) + 'px';
      b.onclick = function () { var url = '${SCHEME}back'; if (window.__hostBridge) window.__hostBridge(url); else window.location.href = url; };   // portable-bridge recipe
      document.body.appendChild(b);
    })(); 'ok'`).catch(() => {});
  }

  async function viewHere(id) {
    viewing = true;
    try {
      await openStrava(ui, `/activities/${encodeURIComponent(id)}`);
      addBackButton();
    } catch (e) {
      console.warn('Strava page failed: ' + e);
      await showDay(false);
      await js(`window.scrollTo(0, ${savedScroll}); window.toast && toast(${JSON.stringify("Strava's page didn't open. The details view shows everything the digest has.")})`);
    }
  }
  // Talks to the page with a time limit, so a stuck page can't stall the app (safe-startup).
  const ev = (js, ms = 20000) => Promise.race([ui.evaluateJavaScript(js, false), pause(ms).then(() => { throw new Error("the page didn't respond in " + ms / 1000 + " s"); })]);
  const js = (code) => ev(`${code}; 'ok'`).catch(() => {});
  const status = (t) => js(`window.setStatus && window.setStatus(${JSON.stringify(t)})`);
  const count = (n) => js(`window.setCount && window.setCount(${+n || 0})`);

  // 🔑 What the web view still has from last time, for the session notes in the start-up log
  async function sessionProbe() {
    try { return (await sx(SESSION_PROBE, 8000)) || {}; } catch (e) { return {}; }
  }
  const markerNote = (pr, was) => pr.alive === undefined ? '' : !pr.alive && !pr.kept && !was.probed ? '; first session note, nothing to compare with yet' : `; since the last run: session cookies ${pr.alive ? 'kept' : 'gone (iOS had closed Scriptable)'}, long-lived cookies ${pr.kept ? 'kept' : 'gone'}`;
  // Why the login ended: iOS closing Scriptable (its session cookies went, the long-lived ones stayed) or Strava itself
  const endedBy = (pr, was) => !was.okAt || pr.alive === undefined ? '' : (was.outAt || 0) > was.okAt ? 'waiting' : !pr.alive && pr.kept ? 'ios' : pr.alive ? 'strava' : '';
  const ENDED = { ios: "iOS closed Scriptable, and Strava's login ends with it", strava: 'Strava ended it (Scriptable was still running)', waiting: "the last login wasn't finished" };
  // the window you see is on Strava's login page: tick "remember me", fill in the email
  let loginNote = '';
  async function loginHelper() {
    try {
      const email = Keychain.contains(KC_LOGIN_EMAIL) ? Keychain.get(KC_LOGIN_EMAIL) : '';
      const raw = await Promise.race([ui.evaluateJavaScript(LOGIN_HELPER(email), false), pause(3000).then(() => '')]);
      if (!raw) return;
      const r = JSON.parse(raw);
      const note = `remember-me box ${r.remember === 'none' ? 'not on the page' : r.remember === 'ticked' ? 'ticked' : 'already on'}`;
      if (r.filled) startLog('session: login page: your email filled in');
      if (note !== loginNote) { loginNote = note; startLog('session: login page: ' + note); }
    } catch (e) {}
  }
  async function afterLogin(pr) {
    try {
      // the window you logged in with is still on strava.com: read it there (and from the hidden one, which shares storage on iOS)
      const READ = `(function () { var v = ''; try { v = localStorage.getItem('sd_login_email') || ''; localStorage.removeItem('sd_login_email'); } catch (e) {} return v; })()`;
      let typed = '';
      try { typed = await Promise.race([ui.evaluateJavaScript(READ, false), pause(3000).then(() => '')]); } catch (e) {}
      if (!typed) typed = await sx(READ, 5000);
      if (typed && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typed)) Keychain.set(KC_LOGIN_EMAIL, typed);
    } catch (e) {}
    sessionSave({ loginAt: Date.now(), okAt: Date.now(), probed: 1 });
    const after = await sessionProbe();
    startLog(`session: logged in${loginNote ? ' (' + loginNote + ')' : ''}; cookies Strava left readable: ${after.cookies ? (after.cookies.join(', ') || 'none') : 'not readable on this iOS'}`);
  }

  async function startSession() {
    let restored = await restoreLogin(sv, true);   // 🍪 iOS dropped the login: put the saved cookie back
    if (restored && restored !== 'kept') startLog(`session: saved login cookie ${restored === 'set' ? 'put back' : 'not put back (' + restored + ')'}`);
    await sv.loadURL(`${STRAVA}/robots.txt`);
    const probe = await sessionProbe(), was = sessionInfo();
    // Fast path: remembered athlete id + one feed request (also proves we're logged in).
    let me = athleteId() || (Keychain.contains(KC_ATHLETE) ? Keychain.get(KC_ATHLETE) : null);
    let first = me ? await firstPage(me) : null;
    if (first) {
      startLog(`session: still logged in, logged in ${agoText(was.loginAt)}${restored === 'set' ? ', with your saved cookie' : ''}${markerNote(probe, was)}`);
      sessionSave(Object.assign({ okAt: Date.now(), probed: 1 }, restored === 'set' ? { cookieOkAt: Date.now(), cookieBadAt: 0 } : {}));
      return { me, first };
    }

    status('Checking your Strava login');
    let auth = await authInfo(sx);
    if (!auth.loggedIn && savedCookie() && restored !== 'set') {   // the web view still had its cookies, but not a login
      restored = await restoreLogin(sv, false);
      if (restored === 'set') auth = await authInfo(sx);
      startLog(`session: saved login cookie ${restored === 'set' ? 'put back' : 'not put back (' + restored + '): close Scriptable completely and open it again'}`);
    }
    if (restored === 'set') {
      if (auth.loggedIn) sessionSave({ okAt: Date.now(), probed: 1, cookieOkAt: Date.now(), cookieBadAt: 0 });
      else if ((auth.probes || []).some(x => /→ (200|401) /.test(x))) {   // Strava answered, and it's no login: take it out, so it can't get in the way of the next one
        sessionSave({ cookieBadAt: Date.now() });
        startLog(`session: Strava no longer accepts the saved login cookie (saved ${agoText(was.cookieAt)}, last accepted ${agoText(was.cookieOkAt)})`);
        try { await Promise.race([sv.evaluateJavaScript(COOKIE_DROP, false), pause(3000)]); } catch (e) {}
      }
    }
    if (!auth.loggedIn) {
      startLog('not logged in to Strava: login page shown');
      startLog(`session: logged out; logged in ${agoText(was.loginAt)}, last seen logged in ${agoText(was.okAt)}${markerNote(probe, was)}`);
      const why = endedBy(probe, was);
      if (why) startLog('session: why: ' + ENDED[why]);
      sessionSave({ outAt: Date.now(), probed: 1 });
      await ui.loadHTML(page(`<div class="center"><h1>Log in to Strava</h1><p>Use email and password or the emailed code. Google sign-in usually doesn't work here.<br>The digest opens by itself once you're logged in.</p>${why === 'ios' ? '<p id="whyout" class="muted"><small>You were logged out because iOS closed Scriptable in the background. Strava ends its login when that happens.</small></p>' : ''}${cookieState().bad ? '<p id="cookiebad" class="muted"><small>Strava no longer accepts your saved login cookie. Once you\'re in, paste a new one in Settings › Account.</small></p>' : ''}<br><button data-act="login">Log in to Strava</button></div>`));
      loginNote = '';
      while (!closed && !(await authInfo(sx)).loggedIn) { await loginHelper(); await sleep(2500); }
      if (closed) return null;
      await afterLogin(probe);
      await ui.loadHTML(bootScreen('Logged in. Loading your feed'));
    }
    me = athleteId() || await sx('__SD.athleteId()');
    if (!me) throw new Error('Could not detect your athlete ID. Open your Strava profile, copy the number from strava.com/athletes/<ID>, and enter it in Settings › Account › Strava athlete ID.');
    first = await firstPage(me);
    if (!first) throw new Error("You're logged in, but Strava's feed didn't answer. Tap Try again.");
    if (!athleteId()) Keychain.set(KC_ATHLETE, me);
    return { me, first };
  }

  async function firstPage(me) {
    try { return await sx(`__SD.page(${JSON.stringify(me)}, null, null, 0, 1e15, ${DIGEST.DEBUG_DUMP})`, cfg('pageWait') * 1000); }
    catch (e) { console.log('Feed request failed: ' + e.message); return null; }
  }

  // Load only what the chosen day needs, render it, then fill in details card by card.
  async function showDay(force, booting) {
    const token = ++viewToken;
    const { dayStart, dayEnd } = dayBounds(daysBack);
    try {
      if (force) await feed.restart(status);
      if (!feed.covers(+dayStart)) await feed.readBackTo(+dayStart, status, () => token !== viewToken, count);
      if (token !== viewToken || closed) return;
      const acts = feed.day(+dayStart, +dayEnd);
      // Just after midnight "today" is still empty: on opening, show yesterday instead, and say so.
      if (booting && daysBack === 0 && !acts.length && new Date().getHours() < NIGHT_UNTIL && maxBack() >= 1) {
        daysBack = 1; nightNote = true;
        startLog('after midnight and today is empty: opening yesterday');
        return showDay(false, booting);
      }
      acts.forEach(a => { if (details.has(a.id)) mergeDetails(a, details.get(a.id)); derive(a); });
      notesFromFeed(feed);
      viewing = false;
      if (booting) { await status(`Ready: ${acts.length} ${acts.length === 1 ? 'activity' : 'activities'} to read`); await sleep(550); }
      storyDay = { dayStart, acts };   // what "The day's story" writes about
      await ui.loadHTML(renderDigest({ dayStart, daysBack, scan: feed.scan(), people: groupByAthlete(acts), count: acts.length, mine: mineList(), night: nightNote && daysBack === 1 }));
      nightNote = false;
      if (styleRun) js(`window.__styleResume && window.__styleResume(${JSON.stringify(styleRun)})`);   // Learn my style keeps going
      if (booting) {
        startLog(`digest on screen in ${((Date.now() - runStart) / 1000).toFixed(1)} s: ${acts.length} activities`);
        track('app_open', { layout: settings.density, theme: settings.theme, ai_key: !!aiKey(), language: settings.aiLang, has_style: !!settings.styleProfile });
      }
      saveSnapshot(feed);
      offerUpdate();
      if (!onDigest) { onDigest = true; if (updateSettled) inviteIfDue(); }   // AI invitation: once the digest is up and the update check has settled
      if (icloudNote) { icloudNote = false; js(`window.toast && toast(${JSON.stringify("Some of your data is still coming from iCloud. Nothing will be saved until you reopen Daily Digest.")})`); }
      else if (repairNote) { repairNote = false; js(`window.toast && toast(${JSON.stringify("Some of your data couldn't be read, so Daily Digest kept a copy and started it fresh.")})`); }
      askBell().catch(e => console.warn('Notifications: ' + e.message));
      enrich(acts, token, +dayStart, +dayEnd).catch(e => console.warn('Details: ' + e));
      fillMine(token).catch(e => console.warn('Your activities: ' + e)).then(() => lookForEmojis(token)).catch(e => startLog('emoji dates: ' + (e.message || e)));
    } catch (e) {
      if (token !== viewToken) return;
      await ui.loadHTML(page(`${appHeader(daysBack, 0, 0)}<div class="center">${esc(e.message || e)}<br><br><button class="ghost" data-act="refresh">Try again</button></div>`));
    }
  }

  // The number on the 🔔: asked once the digest is up, at most once a minute
  async function askBell() {
    if (Date.now() - bellAt < 60000) return;
    bellAt = Date.now();
    const n = await sx('__SD.notificationCount()', cfg('pageWait') * 1000);
    if (n === null || closed) return;
    bellNew = n; await js(`window.__bell(${n})`);
  }

  // Your latest activities (today and yesterday, newest first, at most three).
  function mineList() {
    if (!feed) return [];
    return feed.mine(+dayBounds(1).dayStart, +dayBounds(0).dayEnd).slice(0, 10);
  }
  // Today's view may not have read back to yesterday: do it quietly, then refresh the strip.
  async function fillMine(token) {
    const y = dayBounds(1);
    if (feed.covers(+y.dayStart)) return;
    await feed.readBackTo(+y.dayStart, async () => {}, () => token !== viewToken || closed);
    if (token !== viewToken || closed) return;
    await js(`window.__patchMine(${JSON.stringify(mineHtml(mineList()))})`);
    if (notesFromFeed(feed)) await js(`window.__people(${JSON.stringify(peopleNotes)})`);   // yesterday's emoji comments
  }

  // Emoji comments sent before the app kept dates, or from the Strava app: asks for the comments themselves, quietly.
  // Once a day it goes back five days (the longest 🕓); otherwise only what is new, and today's and yesterday's again after 3 hours.
  let looking = false;
  async function lookForEmojis(token) {
    if (looking || closed || !feed || !dataLoaded) return;
    looking = true;
    const stop = () => closed || token !== viewToken, today = dayKey(new Date()), deep = emojiSeen.deep !== today;
    let read = 0, withAny = 0, have = 0; const before = JSON.stringify(peopleNotes);
    try {
      let mine = feed.myName(); const me = String(feed.me() || '');
      if (!mine) { try { mine = ((await sx(`__SD.whoAmI(${JSON.stringify(me)})`, cfg('pageWait') * 1000)) || {}).name || ''; } catch (e) {} }
      const from = +dayBounds(deep ? 5 : 1).dayStart, recent = +dayBounds(1).dayStart, now = Date.now();
      if (deep && !feed.covers(from)) await feed.readBackTo(from, async () => {}, stop);
      if (stop()) return;
      const ids = emojiSeen.ids = emojiSeen.ids && typeof emojiSeen.ids === 'object' ? emojiSeen.ids : {};
      for (const k of Object.keys(ids)) if (now - ids[k] > 14 * 864e5) delete ids[k];
      const todo = feed.all().filter(a => String(a.athleteId || '') !== me && a.ts >= from && daysSince((peopleNotes[personKey(a)] || {}).at) !== 0 && (!ids[a.id] || (a.ts >= recent && now - ids[a.id] > 3 * 3600e3)));
      for (let i = 0; i < todo.length; i += 8) {
        if (stop()) return;
        const part = todo.slice(i, i + 8);
        let got = {};
        try { got = (await sx(`__SD.commentsMany(${JSON.stringify(part.map(a => String(a.id)))}, 4)`, cfg('detailsWait') * 2000)) || {}; } catch (e) { continue; }
        const counts = {};
        for (const a of part) {
          const list = got[a.id] || []; read++; if (a.comments > 0) have++; ids[a.id] = now;
          if (!list.length) continue;
          withAny++;
          feed.update(a.id, x => { if (list.length >= (x.cmts || []).length) x.cmts = list; if (list.length > (x.comments || 0)) { x.comments = list.length; counts[a.id] = list.length; } });
        }
        const known = JSON.stringify(peopleNotes);
        if (notesFromFeed(feed, mine) && known !== JSON.stringify(peopleNotes)) await js(`window.__people(${JSON.stringify(peopleNotes)})`);
        if (Object.keys(counts).length) await js(`window.__counts(${JSON.stringify(counts)})`);
        await pause(300);
      }
      if (deep) emojiSeen.deep = today;
    } finally {
      looking = false;
      if (read) {
        const was = JSON.parse(before), found = Object.keys(peopleNotes).filter(k => (peopleNotes[k].at || 0) > ((was[k] || {}).at || 0)).length;
        startLog(`emoji dates: comments read on ${withAny} of ${read} activities${deep ? ', 5 days back' : ''} (${have} had any in the feed); ${found} new ${found === 1 ? 'date' : 'dates'}`);
        if (withAny || read < 10) write('emoji-seen', emojiSeen);   // nothing readable at all: try again next time
      }
    }
  }

  async function enrich(acts, token, dayStart, dayEnd) {
    if (!settings.enrich) return;
    const todo = acts.filter(a => !details.has(a.id)).map(a => a.id);
    const had = acts.filter(a => details.has(a.id) && !a.weather && !a.weatherText && !a.wxTried);
    if (had.length && await fillWeather(had).catch(() => 0)) {
      if (token !== viewToken || closed) return;
      const keys = new Set(had.filter(a => a.weather).map(personKey)), people = groupByAthlete(feed.day(dayStart, dayEnd));
      for (const p of people) if (keys.has(p.id)) await js(`window.__patchPerson(${JSON.stringify(p.id)}, ${JSON.stringify(personHtml(p))})`);
    }
    if (!todo.length) return;
    if (!dv) { dv = new WebView(); await dv.loadURL(`${STRAVA}/robots.txt`); dx = makeSx(dv); }
    for (let i = 0; i < todo.length; i += cfg('enrichConcurrency')) {
      if (token !== viewToken || closed) return;
      const chunk = todo.slice(i, i + cfg('enrichConcurrency'));
      let det = {};
      try { det = await dx(`__SD.enrich(${JSON.stringify(chunk)}, ${chunk.length})`, cfg('detailsWait') * 1000); } catch (e) { console.warn(e.message); }
      chunk.forEach(id => details.set(id, det[id] || {}));
      if (token !== viewToken || closed) return;
      const touched = new Set();
      chunk.forEach(id => { const a = feed.get(id); if (a) { mergeDetails(a, details.get(id)); derive(a); touched.add(personKey(a)); } });
      try { await fillWeather(chunk.map(id => feed.get(id)).filter(Boolean)); } catch (e) { console.warn('Weather: ' + e.message); }
      const dayActs = feed.day(dayStart, dayEnd), people = groupByAthlete(dayActs);
      for (const p of people) if (touched.has(p.id)) await js(`window.__patchPerson(${JSON.stringify(p.id)}, ${JSON.stringify(personHtml(p))})`);
      await js(`window.__order(${JSON.stringify(people.map(p => p.id))})`);
      await js(`window.__patchSummary(${JSON.stringify(summaryText(people, dayActs.length))})`);
      dropDeadPhotos(chunk, token, dayStart, dayEnd).catch(e => console.warn('Photo links: ' + e.message));   // in the background
    }
  }
  async function dropDeadPhotos(ids, token, dayStart, dayEnd) {
    for (let round = 0; round < 2 && ids.length; round++) {   // twice: another size of the same photo may take a dead one's place
      const lost = await checkPhotos(ids.map(id => feed.get(id)).filter(Boolean));
      if (!lost.length || token !== viewToken || closed) return;
      lost.forEach(id => feed.update(id, a => { derive(a); if (details.has(id)) mergeDetails(a, details.get(id)); derive(a); }));
      const people = groupByAthlete(feed.day(dayStart, dayEnd));
      for (const p of people) if (p.acts.some(a => lost.includes(a.id))) await js(`window.__patchPerson(${JSON.stringify(p.id)}, ${JSON.stringify(personHtml(p))})`);
      await js(`window.__order(${JSON.stringify(people.map(p => p.id))})`);
      ids = lost;
    }
  }

  async function handleAction(url) {
    const [rawHead, qs = ''] = url.slice(SCHEME.length).split('?');
    const head = rawHead.replace(/\/$/, '');
    const p = {};
    qs.split('&').forEach(kv => {
      if (!kv) return;
      const i = kv.indexOf('=');
      if (i < 0) p[kv] = ''; else p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
    if (AI_ACTIONS.includes(head)) {   // AI settings sheet (app-blueprints · ai-configuration)
      const msg = await aiAction(head, p);
      await js(`window.__aiState(${JSON.stringify(aiClientState())})`);
      if (msg) await js(`window.__aiToast(${JSON.stringify(msg)})`);
      await js(`window.__done(${JSON.stringify(p.req)}, true, '')`);
      return;
    }
    if (head === 'aiinvite') { aiInviteNote(p.v); return; }   // AI invitation: shown, open, later or never
    if (head === 'startlog') {   // Settings › Updates › Start-up log (safe-startup)
      let txt = '';
      try { txt = FileManager.local().readString(LOG_PATH).split('\n').slice(-40).join('\n'); } catch (e) {}
      await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(txt)})`);
      return;
    }
    if (head === 'login') { await openStrava(ui, '/login'); return; }
    if (head === 'logout') { await logOut(); return; }
    if (head === 'update-later') {
      Keychain.set(KC_UPDATE_SNOOZE, String(Date.now() + UPDATE_SNOOZE_MS)); pendingUpdate = null; return;
    }
    if (head === 'update-now') {
      let ok = false, msg = '';
      const toVersion = pendingUpdate && (pendingUpdate.latest || pendingUpdate.version);
      try { msg = await applyUpdate(pendingUpdate); ok = true; pendingUpdate = null; track('app_updated', { from: VERSION, to: toVersion || '' }); flushUsage(); if (Keychain.contains(KC_UPDATE_SNOOZE)) Keychain.remove(KC_UPDATE_SNOOZE); }
      catch (e) { msg = String(e.message || e); }
      await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(msg)})`);
      return;
    }
    if (head === 'view') { savedScroll = +p.y || 0; await viewHere(p.id); return; }
    if (head === 'back') {
      if (!feed) return;
      await showDay(false);
      await js(`window.scrollTo(0, ${savedScroll})`);
      return;
    }
    if (head === 'setlang') { if (setSetting('aiLang', p.lang) !== null) saveSettings(); return; }
    if (head === 'setcomicstyle') { if (setSetting('comicStyle', p.style) !== null) saveSettings(); return; }
    if (head === 'setcomicwishes') { if (setSetting('comicWishes', p.v) !== null) saveSettings(); return; }
    if (head === 'setstorylang') { if (setSetting('storyLang', p.lang) !== null) saveSettings(); return; }
    if (head === 'setmode') { if (setSetting('aiMode', p.mode) !== null) saveSettings(); return; }
    // Settings (app-blueprints · settings): every change is applied and saved at once; the reply is the fresh state.
    if (head === 'settings-get' || head === 'set' || head === 'cfg') {
      let ok = true, msg = '';
      try {
        if (head === 'set' && p.k === 'shareUsage') setUsage(p.v === true || p.v === 'true' || p.v === '1');
        else if (head === 'set') {
          const effect = setSetting(p.k, p.v);
          if (effect === null) throw new Error('That setting can’t be changed here.');
          if (effect && effect !== settingsEffect) settingsEffect = settingsEffect === 'reload' ? 'reload' : effect;
          saveSettings();
        } else if (head === 'cfg') {
          const before = cfg('daysInPicker'), beforeLong = cfg('longRun');
          if (p.k === '*') settings.cfg = {};
          else if (p.reset) setCfg(p.k, null);
          else { const err = setCfg(p.k, p.v); if (err) throw new Error(err); }
          if (cfg('daysInPicker') !== before) { settingsEffect = settingsEffect || 'render'; daysBack = Math.min(daysBack, Math.max(0, cfg('daysInPicker') - 1)); }
          if (cfg('longRun') !== beforeLong) settingsEffect = settingsEffect || 'render';   // the highlights are drawn with the page
          saveSettings();
        }
        msg = JSON.stringify(settingsState());
      } catch (e) { ok = false; msg = String(e.message || e); }
      await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(msg)})`);
      return;
    }
    if (head === 'settings-done') {   // the sheet closed: redraw or reload once for everything that needs it
      const effect = settingsEffect; settingsEffect = '';
      if (feed && effect) await showDay(effect === 'reload');
      return;
    }
    if (head === 'update-check') {
      if (Keychain.contains(KC_UPDATE_SNOOZE)) Keychain.remove(KC_UPDATE_SNOOZE);
      const was = settings.checkUpdates; settings.checkUpdates = true;
      const u = await checkForUpdate(); settings.checkUpdates = was;
      await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(u ? `Version ${u.latest} is available` : `You're on the latest version (${VERSION})`)})`);
      if (u) { pendingUpdate = u; offerUpdate(); }
      return;
    }
    if (head === 'login-cookie' || head === 'login-cookie-remove') {   // 🍪 typed into a native secure prompt; the page only learns how it went
      let r = { ok: true, msg: 'Removed' };
      if (head === 'login-cookie') r = await askCookie(); else forgetCookie();
      await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(JSON.stringify({ msg: r.msg, state: settingsState() }))})`);
      return;
    }
    if (head === 'retry') { await boot(); return; }
    if (!feed) return;
    if (head === 'refresh') { await showDay(true); return; }
    if (head === 'day') { daysBack = Math.min(maxBack(), Math.max(0, parseInt(p.back, 10) || 0)); track('day_viewed', { days_back: daysBack }); await showDay(false); return; }
    if (head === 'usage-consent') { setUsage(p.on === '1'); flushUsage(); return; }
    if (head === 'usage-test') {
      let ok = false, msg = '';
      if (!usageOn()) msg = 'Turn on Share anonymous usage first.';
      else { track('usage_test'); const r = await flushUsage(); ok = !!(r && r.ok); msg = usageStatus() || 'Nothing was sent.'; }
      await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(msg)})`);
      return;
    }
    if (head === 'person-rule') {   // 😀 what someone is left out of
      const id = String(p.id || ''), rule = PERSON_RULES.includes(p.rule) ? p.rule : '', was = peopleNotes[id];
      peopleNotes[id] = Object.assign({}, was, { name: String(p.name || (was && was.name) || '').slice(0, 80), rule });
      const note = peopleNotes[id], ok = !!id && savePeople();
      if (!ok) { if (was) peopleNotes[id] = was; else delete peopleNotes[id]; }
      if (ok) saveSnapshot(feed);   // the widget counts who is waiting
      const b = dayBounds(daysBack);
      await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(ok ? JSON.stringify({ note, leftOut: leftOut(), order: groupByAthlete(feed.day(+b.dayStart, +b.dayEnd)).map(x => x.id) }) : 'your data is still coming from iCloud')})`);
      return;
    }
    if (head === 'notes') {   // 🔔
      await loadNotes();
      let r;
      try { r = await sx('__SD.notifications()', cfg('pageWait') * 1000); } catch (e) { r = { ok: false, why: e.message }; }
      if (r.ok) {
        notes = mergeNotes(notes, r.items.map(n => Object.assign({}, n, { at: noteTime(n.when), kind: noteKind(n.cat, n.link) })));
        saveNotes();
      }
      const odd = r.ok ? r.items.filter(n => !noteTime(n.when)) : [], fresh = r.ok ? r.items.filter(n => n.unread).length : 0, cats = r.ok ? [...new Set(r.items.map(n => n.cat))].slice(0, 12).join(' ') : '';
      startLog(r.ok ? `notifications: ${r.items.length} from Strava, ${fresh} new, ${notes.length} kept (${cats})${odd.length ? `; ${odd.length} dates not read, like “${String(odd[0].when).slice(0, 40)}”` : ''}` : `notifications: ${r.why}`);
      await js(`window.__done(${JSON.stringify(p.req)}, ${!!r.ok}, ${JSON.stringify(JSON.stringify({ why: r.why || '', items: notes }))})`);
      if (r.ok && (fresh || bellNew)) {   // seen here is seen on Strava, as with its own bell
        try { const m = await sx('__SD.notificationsRead()', cfg('pageWait') * 1000); if (m && m.ok) { bellNew = 0; await js('window.__bell(0)'); } else startLog(`notifications: not marked as read (HTTP ${m && m.status})`); }
        catch (e) { startLog('notifications: not marked as read (' + e.message + ')'); }
      }
      return;
    }
    if (head === 'person-sent') {   // “I sent one today”: for what the app can't see
      const id = String(p.id || ''), was = peopleNotes[id];
      peopleNotes[id] = Object.assign({ rule: '' }, was, { name: String(p.name || (was && was.name) || '').slice(0, 80), at: Date.now(), text: '' });
      const ok = !!id && savePeople();
      if (!ok) { if (was) peopleNotes[id] = was; else delete peopleNotes[id]; }
      await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(ok ? JSON.stringify(peopleNotes[id]) : 'your data is still coming from iCloud')})`);
      return;
    }
    if (head === 'photo-dead') {   // the viewer couldn't open it, though others beside it did
      const u = String(p.url || '');
      if (/^https:\/\//.test(u)) { if (!deadPhotos.has(u)) startLog(`photos: the viewer couldn't open ${photoShape(u)}`); deadPhotos.add(u); if (p.id && feed.get(p.id)) feed.update(p.id, a => derive(a)); }
      await js(`window.__done(${JSON.stringify(p.req)}, true, '')`);
      return;
    }
    if (head === 'style-stop') { styleStop = true; await js(`window.__done(${JSON.stringify(p.req)}, true, '')`); return; }
    if (head === 'style-clear') {
      settings.styleProfile = ''; settings.styleMeta = null; saveSettings();
      await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(JSON.stringify(settingsState()))})`);
      return;
    }
    // Learn my style runs in the background: the page shows a pop-up that can be hidden while you keep using the app.
    // Progress and the result go to whatever page is on screen (window.__styleProgress / __styleDone), so a redraw loses nothing.
    if (head === 'style-learn') {
      if (styleRun) { await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(JSON.stringify(styleRun))})`); return; }
      if (!feed) { await js(`window.__done(${JSON.stringify(p.req)}, false, ${JSON.stringify('Wait until the digest has loaded, then try again.')})`); return; }
      styleStop = false;
      styleRun = { found: 0, wanted: cfg('styleComments'), text: 'Starting…', at: Date.now() };
      await js(`window.__done(${JSON.stringify(p.req)}, true, ${JSON.stringify(JSON.stringify(styleRun))})`);
      let ok = true, msg = '';
      const pages = makePageReader();
      try {
        await learnStyle(feed, sx, async (u) => {
          Object.assign(styleRun, { found: u.found, wanted: u.wanted, text: u.text });
          await js(`window.__styleProgress && window.__styleProgress(${JSON.stringify(u)})`);
        }, () => closed, pages.read, () => styleStop);
        const m = settings.styleMeta || {};
        track('style_learned', { found: m.count || 0, wanted: m.wanted || 0, pages_opened: m.opened || 0, stopped: !!m.stopped });
        msg = JSON.stringify(settingsState());
      } catch (e) { ok = false; msg = String(e.message || e); }
      finally { try { await pages.close(); } catch (e) {} styleRun = null; }
      await js(`window.__styleDone && window.__styleDone(${ok}, ${JSON.stringify(msg)})`);
      return;
    }
    if (head === 'mine-open') {
      const a = feed.mineGet(String(p.id));
      let data = { ok: false };
      if (a) {
        let soc = { kudoers: [], comments: [] };
        try { soc = (await sx(`__SD.social(${JSON.stringify(String(p.id))})`, cfg('detailsWait') * 1000)) || soc; } catch (e) { console.warn('Kudos and comments: ' + e.message); }
        const kudoers = soc.kudoers && soc.kudoers.length ? soc.kudoers : (a.kudoers || []);
        const comments = soc.comments && soc.comments.length ? soc.comments : (a.cmts || []);
        if (comments.length > (a.comments || 0)) a.comments = comments.length;
        data = {
          ok: true, id: a.id, name: a.name || a.type, emoji: emoji(a.type), line: mineLine(a),
          kudos: Math.max(a.kudos || 0, kudoers.length), commentCount: Math.max(a.comments || 0, comments.length),
          kudoers, comments: comments.map(c => Object.assign({}, c, { ago: agoLabel(c.at) })), likeable: !likeUnsupported, photos: (a.photos || []).slice(0, 8),
        };
      }
      if (data.ok) track('own_activity_opened');
      await js(`window.__done(${JSON.stringify(p.req)}, ${!!data.ok}, ${JSON.stringify(JSON.stringify(data))})`);
      return;
    }
    if (head === 'comment-like') {
      let r;
      try { r = await unlessLimited('comment likes', () => likeComment(sx, String(p.aid), String(p.cid || ''), String(p.text || ''), p.on === '1')); }
      catch (e) { r = { ok: false, error: e.message }; }
      if (r.unsupported) likeUnsupported = true;
      if (r.ok) track('comment_liked', { like: p.on === '1' });
      if (r.via) console.log('Comment like sent via ' + r.via);
      await js(`window.__done(${JSON.stringify(p.req)}, ${!!r.ok}, ${JSON.stringify(r.ok ? '' : (r.unsupported ? 'UNSUPPORTED' : (r.error || 'Like not sent')))})`);
      return;
    }
    let ok = false, msg = '';
    try {
      if (head === 'kudo') {
        const r = await unlessLimited('kudos', () => sx(`__SD.kudo(${JSON.stringify(p.id)})`, cfg('pageWait') * 1000)); ok = !!r.ok; msg = r.error || '';
        if (ok) { feed.update(p.id, a => { a.hasKudoed = true; a.kudos++; }); saveSnapshot(feed); track('kudos_sent'); }
      } else if (head === 'comment') {
        const r = await unlessLimited('comments', () => postComment(sx, String(p.id), String(p.text || '')));
        ok = !!r.ok; msg = r.error || '';
        if (r.via) console.log('Comment sent via ' + r.via);
        if (ok) { feed.update(p.id, a => { a.comments++; }); if (p.emoji === '1' || onlyEmoji(p.text)) {
          track('emoji_comment_posted');
          const a = feed.get(p.id); if (a && noteEmoji(a, p.text, Date.now())) { savePeople(); await js(`window.__people(${JSON.stringify({ [personKey(a)]: peopleNotes[personKey(a)] })})`); }
        } else { rememberSent(String(p.text || '').trim()); track('comment_posted'); } }   // emoji comments don't teach your style
      } else if (head === 'emoji-ideas') {
        // 😀 Emoji comments: the page picked the people (a random share of those waiting for your kudos)
        if (!aiKey()) msg = 'NEED_KEY';
        else {
          const me = String(feed.me() || '');
          const acts = String(p.ids || '').split(',').filter(Boolean).slice(0, 60).map(id => feed.get(id))
            .filter(a => a && !a.hasKudoed && !personRule(personKey(a)) && !(a.cmts || []).some(c => me && String(c.athleteId) === me));   // never one you've liked or commented on
          const em = acts.length ? await aiEmojis(acts, me, emojiOnly(p.avoid, 8)) : {};
          ok = true;
          msg = JSON.stringify({ by: PROVIDERS[aiSettings.aiProvider], items: acts.map(a => ({ id: String(a.id), who: a.athleteName || '', title: a.name || '', sport: emoji(a.type), emoji: em[a.id].emoji, ai: em[a.id].ai })) });
          track('emoji_ideas', { asked: String(p.ids || '').split(',').filter(Boolean).length, got: acts.length, provider: aiSettings.aiProvider });
        }
      } else if (head === 'emoji-options') {
        const a = feed.get(p.id);
        if (!a) msg = 'Activity not found.';
        else if (!aiKey()) msg = 'NEED_KEY';
        else {
          const r = await aiEmojiIdeas(a, String(feed.me() || ''), String(p.avoid || '').split(' ').map(x => emojiOnly(x)).filter(Boolean).slice(0, 24));
          ok = true; msg = JSON.stringify(r);
          track('emoji_ideas', { asked: 1, got: r.comments.length, provider: aiSettings.aiProvider });
        }
      } else if (head === 'suggest') {
        const a = feed.get(p.id);
        if (!a) msg = 'Activity not found.';
        else {
          const say = (step, done, total, extra) => js(`window.__ideaProgress && window.__ideaProgress(${JSON.stringify(Object.assign({ step, done, total }, extra || {}))})`);
          if (aiKey()) {
            // everything the activity page knows (telemetry, weather, full description), and the comments already on it
            await say('reading', 0, 1);
            if (!details.has(a.id) || !details.get(a.id).tele) {
              try { const det = (await sx(`__SD.enrich(${JSON.stringify([a.id])}, 1)`, cfg('detailsWait') * 1000)) || {}; if (det[a.id] && !det[a.id].error) { details.set(a.id, det[a.id]); mergeDetails(a, det[a.id]); derive(a); } }
              catch (e) { console.warn('Comment ideas, details: ' + e.message); }
            }
            try { await fillWeather([a]); } catch (e) {}
            if ((a.comments || 0) > (a.cmts || []).length) {
              try { const soc = await sx(`__SD.social(${JSON.stringify(String(a.id))})`, cfg('detailsWait') * 1000); if (soc && soc.comments && soc.comments.length) a.cmts = soc.comments; }
              catch (e) { console.warn('Comment ideas, comments: ' + e.message); }
            }
          }
          const r = await aiSuggest(a, p.lang || settings.aiLang, p.hint || '', p.mode || settings.aiMode, say, String(feed.me() || ''));
          if (r.needKey) msg = 'NEED_KEY';
          else { ok = true; msg = JSON.stringify({ comments: r.comments, by: r.by, photosRead: r.photosRead || 0, seen: r.seen || [], draft: String(p.hint || '').trim().slice(0, 300) }); track('ai_ideas', { mode: p.mode || settings.aiMode, language: p.lang || settings.aiLang, photos: r.photosRead || 0, provider: aiSettings.aiProvider, has_style: !!settings.styleProfile }); }
        }
      } else if (head === 'story') {
        const people = storyDay ? groupByAthlete(storyDay.acts) : [];
        if (!people.length) msg = 'Nobody to write about for this day yet.';
        else {
          const lang = DIGEST.AI.LANGUAGES.some(l => l[1] === p.lang) ? p.lang : storyLanguage();
          const r = await aiStory(people, storyDay.dayStart, lang,
            (step, done, total) => js(`window.__storyProgress && window.__storyProgress(${JSON.stringify({ step, done, total })})`), p.tweak || '');
          if (r.needKey) msg = 'NEED_KEY';
          else { ok = true; lastStory = Object.assign({}, r, { lang, tweak: p.tweak || '' }); msg = JSON.stringify(Object.assign(r, { lang })); track('story_made', { people: r.count, photos: r.photosRead || 0, language: lang, tweak: p.tweak || '', own_rules: String(settings.storyRules || '').trim() !== DEFAULT_STORY_RULES.trim() }); }
        }
      } else if (head === 'story-assets') {
        // the page may not draw Strava's pictures into an image, so they travel as data the page can use
        let urls = [], avs = [];
        try { urls = JSON.parse(p.urls || '[]'); avs = JSON.parse(p.avs || '[]'); } catch (e) {}
        const out = { photos: {}, avatars: {} };
        for (const u of urls.slice(0, 9)) { try { out.photos[u] = 'data:image/jpeg;base64,' + await shrinkImage(u, 900); } catch (e) { console.warn('Story image photo: ' + e.message); } }
        for (const u of avs.slice(0, 12)) { try { out.avatars[u] = 'data:image/jpeg;base64,' + await shrinkImage(u, 200); } catch (e) { console.warn('Story image avatar: ' + e.message); } }
        ok = true; msg = JSON.stringify(out);
      } else if (head === 'post-ideas' || head === 'post-save' || head === 'post-photo' || head === 'post-photo-remove' || head === 'post-design' || head === 'post-redraw' || head === 'post-share') {
        // ✍️ Posting assistant, on your own activity
        const a = feed && feed.mineGet(String(p.id));
        if (!a) throw new Error('Activity not found. Pull to refresh and try again.');
        if (head === 'post-ideas') {
          if (!aiKey()) msg = 'NEED_KEY';
          else {
            await ownDetails(a);
            const lang = DIGEST.AI.LANGUAGES.some(l => l[1] === p.lang) ? p.lang : settings.aiLang;
            const facts = activityFacts(a, String(feed.me() || ''));
            delete facts.friend_first_name; delete facts.activity_title; delete facts.description;
            const data = Object.assign(facts, {
              current_title: a.name || '', current_description: a.description || '',
              strava_insights: (a.insights || []).slice(0, 6),
              my_other_recent_activities: feed.mine(0, 1e15).filter(x => x.id !== a.id).slice(0, 6).map(x => ({ title: x.name, sport: x.type, description: String(x.description || '').slice(0, 300) })),
              my_writing_style: settings.styleProfile || null,
            });
            const imgs = [];
            for (const u of (a.photos || []).slice(0, 3)) { try { imgs.push({ label: `Photo ${imgs.length + 1} of this activity`, b64: await shrinkImage(u, 768) }); } catch (e) {} }
            const ask = (im) => aiCall(POST_PROMPT(langPhrase(lang, 'my current title and description'), String(settings.postRules || '').trim(), 5, 3, String(p.tweak || '').slice(0, 300)),
              JSON.stringify(data), 1800, 'post', aiSettings.aiProvider, im);
            let text;
            try { text = await ask(imgs); }
            catch (e) { if (!imgs.length || !/image|vision|multimodal|content|media/i.test(e.message)) throw e; text = await ask([]); }
            let j; try { j = parseJSON(repairJSON(text)); } catch (e) { throw new Error('The ideas didn\u2019t come back right. Try again.'); }
            const clean = (l, max) => (Array.isArray(l) ? l : []).map(x => String(x || '').replace(/\\n/g, '\n').trim()).filter(Boolean).slice(0, max);
            const titles = clean(j.titles, 6), descriptions = clean(j.descriptions, 4);
            if (!titles.length && !descriptions.length) throw new Error('No ideas came back. Try again.');
            ok = true;
            msg = JSON.stringify({ titles, descriptions, name: a.name || '', description: a.description || '', insights: a.insights || [], by: PROVIDERS[aiSettings.aiProvider], photos: imgs.length, lang });
            track('post_ideas', { provider: aiSettings.aiProvider, language: lang, photos: imgs.length, insights: (a.insights || []).length, tweak: !!p.tweak });
          }
        } else if (head === 'post-save') {
          const name = String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 255), desc = String(p.desc || '').trim().slice(0, 5000);
          if (!name) throw new Error('Add a title first.');
          let r = {};
          try { r = (await sx(`__SD.updateActivity(${JSON.stringify(String(a.id))}, ${JSON.stringify(name)}, ${JSON.stringify(desc)})`, cfg('pageWait') * 2000)) || {}; }
          catch (e) { r = { ok: false, tries: [String(e.message || e)] }; }
          console.log('Activity update: ' + (r.ok ? 'saved via ' + r.via : 'not saved') + ' (' + (r.tries || []).join(', ') + ')');
          if (r.ok) {
            a.name = name; a.description = desc; ok = true; msg = r.via || '';
            track('post_saved', { via: r.via || '' });
            await js(`window.__patchMine && window.__patchMine(${JSON.stringify(mineHtml(mineList()))})`);
          } else { Pasteboard.copy(desc ? name + '\n\n' + desc : name); msg = 'COPIED'; track('post_save_failed'); }
        } else if (head === 'post-photo') {
          let img = null;
          try {
            if (p.src === 'camera') img = await Photos.fromCamera();
            else if (p.src === 'activity') { const u = (a.photos || [])[+p.i || 0]; if (u) { const r = new Request(u); r.timeoutInterval = 30; img = await r.loadImage(); } }
            else img = await Photos.fromLibrary();
          } catch (e) { img = null; }
          if (!img) msg = 'CANCELLED';
          else {
            const big = fitImage(img, 2048), small = fitImage(img, 640);
            const mid = fitImage(img, 1536);
            const one = { small: Data.fromJPEG(small).toBase64String(), big: Data.fromJPEG(mid).toBase64String(), w: mid.size.width, h: mid.size.height };
            // one poster, up to 4 photos: "＋ Add" keeps the ones picked before (keep=1), a new first photo starts over
            if (p.keep === '1' && postPhotos && postPhotos.id === a.id) postPhotos.list = postPhotos.list.concat(one).slice(0, 4);
            else postPhotos = { id: a.id, list: [one] };
            ok = true; msg = JSON.stringify({ img: 'data:image/jpeg;base64,' + Data.fromJPEG(big).toBase64String(), w: big.size.width, h: big.size.height, count: postPhotos.list.length });
          }
        } else if (head === 'post-photo-remove') {
          if (postPhotos && postPhotos.id === a.id) postPhotos.list.splice(Math.max(0, +p.i || 0), 1);
          ok = true; msg = String(postPhotos ? postPhotos.list.length : 0);
        } else if (head === 'post-design') {
          await ownDetails(a);
          // several photos: the AI designs on the collage the page made of them (window.__collageSmall)
          let look = postPhotos && postPhotos.id === a.id && postPhotos.list.length ? postPhotos.list[0].small : null;
          if (postPhotos && postPhotos.list.length > 1) { try { const c = await ui.evaluateJavaScript('window.__collageSmall || ""'); if (c) look = String(c); } catch (e) {} }
          const stats = overlayStats(a), route = (a.route && a.route.d) || (a.poly ? (routeShape(a.poly) || {}).d : null) || null;
          const spec = await aiOverlay(stats, route, look, String(p.tweak || '').slice(0, 300));
          ok = true; msg = JSON.stringify({ spec, route, stats });
          track('overlay_designed', { provider: spec.by ? aiSettings.aiProvider : 'none', tweak: !!p.tweak, stats: spec.stats.length, layout: spec.layout || '' });
        } else if (head === 'post-redraw') {
          if (!postPhotos || postPhotos.id !== a.id || !postPhotos.list.length) throw new Error('Pick a photo first.');
          if (!keyFor('openai')) msg = 'NEED_OPENAI';
          else {
            const say = (step, data) => js(`window.__photoProgress && window.__photoProgress(${JSON.stringify(step)}, ${JSON.stringify(data || {})})`);
            await say('reading'); await ownDetails(a);
            const r = await aiRedesign(a, overlayStats(a), postPhotos.list, String(p.tweak || '').slice(0, 300), say);
            if (r.needKey) msg = 'NEED_OPENAI';
            else { ok = true; msg = JSON.stringify(r); track('overlay_redrawn', { model: r.model, planned: !!r.by, tweak: !!p.tweak, stats: r.stats.length }); }
          }
        } else if (head === 'post-share') {
          const b64 = await ui.evaluateJavaScript('window.__postImg || ""');
          if (!b64) msg = 'The picture wasn\u2019t made. Try again.';
          else { await ShareSheet.present([Image.fromData(Data.fromBase64String(String(b64)))]); ok = true; track('overlay_shared'); }
        }
      } else if (head === 'post-copy') {
        Pasteboard.copy(String(p.text || '')); ok = true;
      } else if (head === 'story-ai-comic') {
        // ✨ Drawn by AI: the pages come from the image model, then the share sheet saves them all to Photos
        if (!lastStory) msg = 'Write the story first.';
        else if (!keyFor('openai')) msg = 'NEED_OPENAI';
        else {
          const r = await aiComic(lastStory, ['pop', 'cool', 'paper'].includes(p.look) ? p.look : 'pop',
            (step, data) => js(`window.__comicProgress && window.__comicProgress(${JSON.stringify(Object.assign({ step }, data || {}))})`), String(p.wishes || '').trim().slice(0, 1000));
          if (r.needKey) msg = 'NEED_OPENAI';
          else { comicReady = r.images; ok = true; msg = JSON.stringify({ pages: r.images.length, note: r.note || '' }); track('story_comic', { pages: r.pages, style: 'ai', model: r.model, provider: aiSettings.aiProvider }); }   // shared only when the user taps Share comic
        }
      } else if (head === 'story-comic-share') {   // the AI comic's pages, on the user's tap
        if (!comicReady || !comicReady.length) msg = 'Draw the comic again: its pages are gone.';
        else { const r = await ShareSheet.present(comicReady); ok = true; msg = r && r.completed ? 'SHARED' : ''; track('comic_shared', { done: !!(r && r.completed), auto: p.auto === '1' }); }
      } else if (head === 'story-image') {
        // the comic's pages, read one at a time (each is a large picture), then shared together: "Save N Images" keeps them in Photos
        const n = Math.min(12, +(await ui.evaluateJavaScript('(window.__storyImgs || []).length')) || 0), imgs = [];
        for (let i = 0; i < n; i++) {
          const b64 = await ui.evaluateJavaScript(`(window.__storyImgs || [])[${i}] || ""`);
          if (b64) imgs.push(Image.fromData(Data.fromBase64String(String(b64))));
        }
        if (!imgs.length) msg = 'The pages weren\u2019t made. Try again.';
        else { const r = await ShareSheet.present(imgs); ok = true; msg = r && r.completed ? 'SHARED' : ''; track('story_comic', { pages: imgs.length, style: p.style || settings.comicStyle, shared: !!(r && r.completed) }); }
      } else if (head === 'share') {
        await ShareSheet.present([String(p.text || '')]); ok = true;
      } else if (head === 'activity') {
        Safari.open(`strava://activities/${p.id}`);
        ok = true;
      } else if (head === 'athlete') {
        Safari.open(`strava://athletes/${p.id}`);
        ok = true;
      } else if (head === 'open') {
        Safari.open(p.url); ok = true;
      }
    } catch (e) { msg = String(e.message || e); }
    await js(`window.__done(${JSON.stringify(p.req)}, ${ok}, ${JSON.stringify(msg)})`);
  }

  // Settings › Account › Log out of Strava: sign out on strava.com, forget the account, back to the login page.
  // Kept: settings, AI keys, your instructions and learned style.
  async function logOut() {
    viewToken++; styleStop = true; viewing = false;
    await ui.loadHTML(bootScreen('Logging out of Strava'));
    let r = { loggedOut: false, tries: [] };
    try { await sv.loadURL(`${STRAVA}/robots.txt`); r = (await sx('__SD.logout()', cfg('pageWait') * 3000)) || r; }
    catch (e) { r.tries.push(String(e.message || e)); }
    startLog(`log out: ${r.loggedOut ? 'signed out' : 'still signed in'} (${(r.tries || []).join(', ')})`);
    if (r.loggedOut) sessionSave({ loginAt: 0, okAt: 0, outAt: 0, probed: 0 });   // you logged out: the next session note starts fresh
    forgetCookie();
    try { await Promise.race([sv.evaluateJavaScript(COOKIE_DROP, false), pause(3000)]); } catch (e) {}   // the one put back goes too
    // forget the account whatever Strava answered: its saved login cookie, its id, its cached activities, and the widget's names
    if (Keychain.contains(KC_ATHLETE)) Keychain.remove(KC_ATHLETE);
    if (settings.cfg && settings.cfg.athleteId) { delete settings.cfg.athleteId; saveSettings(); }
    try { const p = wPath('widget.json'); if (wfm.fileExists(p)) wfm.remove(p); } catch (e) {}
    try { await loadNotes(); notes = []; saveNotes(); } catch (e) {} bellNew = 0; bellAt = 0;
    feed = null; details.clear(); storyDay = null; lastStory = null; postPhotos = null; styleRun = null;
    track('logged_out', { signed_out: !!r.loggedOut });
    if (!r.loggedOut) {
      // Strava kept the login: let the person end it on Strava's own page; the app notices and moves on
      await ui.loadHTML(page(`<div class="center"><h1>Almost logged out</h1><p>Strava kept this phone signed in. Tap <b>Open Strava</b>, then your picture at the top right and <b>Log Out</b>.<br>The digest notices by itself.</p><br><button data-act="login">Open Strava</button></div>`));
      while (!closed && (await authInfo(sx)).loggedIn) await sleep(2500);
      if (closed) return;
    }
    await boot();   // logged out: the login page
  }

  // The app's own start-up work: the Strava session and the feed (the update check now starts from bootApp).
  async function boot() {
    try {
      const session = await startSession();
      if (!session) return;
      feed = makeFeed(sx, session.me, session.first);
      await count(feed.scan().entries);
      await showDay(false, true);
      renewCookie().catch(() => {});
    } catch (e) {
      startLog('feed failed: ' + (e.message || e));
      await ui.loadHTML(page(`<div class="center">${esc(e.message || e)}<br><br><button class="ghost" data-act="retry">Try again</button></div>`));
    }
  }

  // Safe start-up (app-blueprints · recipes/safe-startup): the boot page is on screen; read the data, hand it over,
  // then start the deferred work. Every later screen (login, digest, refresh) is a new page in the same visible window.
  async function bootApp(isClosed) {
    const t0 = Date.now();
    startLog(`Daily Digest ${VERSION}: reading data`);
    await loadData();
    startLog(`data read in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${sentComments.length} sent comments${loadIssues.length ? '; missing: ' + loadIssues.join(', ') : ''}${loadRepaired.length ? '; started fresh: ' + loadRepaired.join(', ') : ''}`);
    if (isClosed()) return;
    // Nothing is handed over in pieces (window.__parts stays empty): the digest arrives as its own page.
    await ev(`window.__boot(${JSON.stringify({ status: 'Opening your feed' })})`);
    let seen = '';
    try { seen = await ev(`document.visibilityState + ", " + innerWidth + "x" + innerHeight`, 5000); } catch (e) { seen = String(e.message || e); }
    startLog(`screen ready in ${((Date.now() - t0) / 1000).toFixed(1)} s (page: ${seen})`);
    if (loadIssues.length) icloudNote = true;   // toasted once the digest is on screen
    else if (loadRepaired.length) repairNote = true;   // damaged file(s) copied aside and started fresh: toasted the same way
    // Deferred work, once the first screen is drawn: the feed, then updates (and the AI invitation), then the widget's icon.
    // The feed loads even when a data file is missing: it comes from Strava, and write() saves nothing over unread files.
    Timer.schedule(700, false, () => {
      if (isClosed()) return;
      boot().catch(e => startLog('feed failed: ' + (e.message || e)));
    });
    Timer.schedule(3500, false, () => {
      if (isClosed() || updateChecked) return;
      updateChecked = true;
      checkForUpdate().then(u => { pendingUpdate = u; offerUpdate(); }).catch(() => {})
        .then(() => { updateSettled = true; if (onDigest) inviteIfDue(); });   // AI invitation: after the update check, never with an offer
    });
    Timer.schedule(6000, false, () => { widgetIcon(); });
  }

  // A page built before its window is on screen can stay blank on some iPhones (the page runs, nothing is drawn),
  // most often when opened from the widget. So: an empty dark window first, then the boot page built inside it.
  await ui.loadHTML('<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#0E1116"></body></html>');
  const presented = ui.present(true);
  holdLock();
  presented.then(() => { closed = true; releaseLock(); flushUsage(); });
  await pause(300);                          // let the window finish appearing
  startLog('window on screen');
  await Promise.race([ui.loadHTML(bootScreen('Opening your feed')), pause(15000)]);   // the launch screen, drawn on screen
  bootApp(() => closed).catch(e => {         // runs beside the window: closing it never waits on this
    startLog('start-up failed: ' + (e.message || e));
    let log = '';
    try { log = FileManager.local().readString(LOG_PATH).split('\n').slice(-12).join('\n'); } catch (x) {}
    if (!closed) ui.evaluateJavaScript(`window.__bootNote("Daily Digest couldn't open", ${JSON.stringify(log)})`, false).catch(() => {});
  });
  await presented;
  closed = true;
  releaseLock();
}

// ─────────────── AI configuration ───────────────
// Follows github.com/gadominas/app-blueprints · blueprints/ai-configuration.md (reference: BlogPulse.js).
// Every AI request goes through aiCall. Keys live in the iOS Keychain only; the page sees them masked.

// AI providers. Keychain names are unique per app; models are defaults until the user picks one.
const AI = {
  anthropic: { key: "STRAVA_DIGEST_ANTHROPIC_KEY", model: "claude-haiku-5-5" },
  openai:    { key: "STRAVA_DIGEST_OPENAI_KEY",    model: "gpt-5.4-mini" },
};
const PROVIDERS = { anthropic: "Claude", openai: "OpenAI" };

// AI settings and token usage live in their own small JSON files on this iPhone (never the keys).
const aiFm = FileManager.local();
const aiPath = name => aiFm.joinPath(aiFm.documentsDirectory(), "strava-digest-" + name + ".json");
function aiLoad(name, fallback) {
  try { const p = aiPath(name); if (aiFm.fileExists(p)) return JSON.parse(aiFm.readString(p)); }
  catch (e) { console.log("AI: couldn't read " + name + ": " + e); }
  return fallback;
}
function aiWrite(name, data) {
  try { aiFm.writeString(aiPath(name), JSON.stringify(data)); } catch (e) { console.log("AI: couldn't save " + name + ": " + e); }
}
const aiSettings = Object.assign({
  aiProvider: "anthropic",   // the provider marked "In use"
  ai: true,                  // background AI jobs on/off ("What AI does")
  // model:  { anthropic: "…", openai: "…" }   set when the user picks a model
  // models: { anthropic: { at, list: [{ id, name }] }, openai: … }   cached model lists
}, aiLoad("ai-settings", {}));
const saveAiSettings = () => aiWrite("ai-settings", aiSettings);

const keyFor   = p => Keychain.contains(AI[p].key) ? Keychain.get(AI[p].key) : null;
const aiKey    = () => keyFor(aiSettings.aiProvider);   // the key of the provider in use
const modelFor = p => (aiSettings.model && aiSettings.model[p]) || AI[p].model;
const maskKey  = k => k ? (k.length > 14 ? k.slice(0, 7) + "…" + k.slice(-4) : "…" + k.slice(-4)) : null;

// Run once at start: move a key an earlier version stored elsewhere, then use whichever provider has a key.
function aiMigrate(oldKeyNames, oldModel) {
  for (const old of oldKeyNames || []) {
    if (!Keychain.contains(old)) continue;
    if (!Keychain.contains(AI.openai.key)) Keychain.set(AI.openai.key, Keychain.get(old));
    Keychain.remove(old);
    if (!keyFor("anthropic")) aiSettings.aiProvider = "openai";   // use the key that now exists
  }
  if (oldModel && !(aiSettings.model && aiSettings.model.openai)) aiSettings.model = Object.assign({}, aiSettings.model, { openai: oldModel });
  if (!PROVIDERS[aiSettings.aiProvider]) aiSettings.aiProvider = "anthropic";
  if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
  saveAiSettings();
}

async function askKey(p) {
  const cur = keyFor(p);
  const al = new Alert();
  al.title = `${PROVIDERS[p]} API key`;
  al.message = cur ? `The saved key ends in …${cur.slice(-4)}. Paste a new key to replace it.`
                   : "Paste your API key. It's stored in the iOS Keychain on this device only.";
  al.addSecureTextField(p === "openai" ? "sk-…" : "sk-ant-…", "");
  al.addAction("Save key");
  al.addCancelAction("Cancel");
  if (await al.present() !== 0) return false;
  const v = al.textFieldValue(0).trim();
  if (!v) return false;
  Keychain.set(AI[p].key, v);
  if (!aiKey()) aiSettings.aiProvider = p;   // first key saved: use that provider
  return true;
}

function removeKey(p) {
  if (Keychain.contains(AI[p].key)) Keychain.remove(AI[p].key);
}

// The only way the app calls AI. feature: a short tag for the usage table.
// provider: defaults to the one in use; "Test connection" passes the card's provider.
// images: [{ label, b64 }] JPEG photos to look at, each introduced by its label.
async function aiCall(system, user, maxTokens = 2500, feature = "other", provider = aiSettings.aiProvider, images = []) {
  const key = keyFor(provider);
  if (!key) throw new Error(`No ${PROVIDERS[provider]} key saved`);
  const openai = provider === "openai", model = modelFor(provider);
  const r = new Request(openai ? "https://api.openai.com/v1/chat/completions" : "https://api.anthropic.com/v1/messages");
  r.method = "POST";
  r.timeoutInterval = images.length ? 150 : 90;
  const pics = images.filter(im => im && im.b64);
  if (openai) {
    r.headers = { "Authorization": "Bearer " + key, "Content-Type": "application/json" };
    const content = pics.length
      ? [{ type: "text", text: user }, ...pics.flatMap(im => [{ type: "text", text: im.label }, { type: "image_url", image_url: { url: "data:image/jpeg;base64," + im.b64, detail: "low" } }])]
      : user;
    r.body = JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content }] });
  } else {
    r.headers = { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" };
    const content = pics.length
      ? [{ type: "text", text: user }, ...pics.flatMap(im => [{ type: "text", text: im.label }, { type: "image", source: { type: "base64", media_type: "image/jpeg", data: im.b64 } }])]
      : user;
    r.body = JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content }] });
  }
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "AI request failed");
  const u = j.usage || {};
  recordUsage(provider, model, feature,
    openai ? (u.prompt_tokens || 0) : (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
    openai ? (u.completion_tokens || 0) : (u.output_tokens || 0));
  return openai ? ((j.choices && j.choices[0] && j.choices[0].message.content) || "")
                : (j.content || []).map(c => c.text || "").join("");
}

// Escapes raw line breaks and tabs that models sometimes leave inside JSON strings.
function repairJSON(txt) {
  let out = '', inStr = false, esc = false;
  for (const ch of String(txt)) {
    if (inStr) {
      if (esc) { esc = false; out += ch; continue; }
      if (ch === '\\') { esc = true; out += ch; continue; }
      if (ch === '"') { inStr = false; out += ch; continue; }
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') continue;
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
    } else { if (ch === '"') inStr = true; out += ch; }
  }
  return out;
}

// For prompts that ask for JSON: tolerate code fences and stray text around it.
function parseJSON(txt) {
  const s = String(txt).replace(/```json|```/g, "").trim();
  const a = s.search(/[\[{]/), b = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  return JSON.parse(s.slice(a, b + 1));
}

// Token usage, counted from what the provider reports, per provider, model, feature and local day.
let usage = aiLoad("usage", { since: Date.now(), p: {} });
const aiDayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function recordUsage(provider, model, feature, tin, tout) {
  const P = usage.p[provider] = usage.p[provider] || { calls: 0, in: 0, out: 0, models: {}, features: {}, days: {} };
  const b = (o, k) => o[k] = o[k] || { calls: 0, in: 0, out: 0 };
  for (const x of [P, b(P.models, model), b(P.features, feature), b(P.days, aiDayKey())]) {
    x.calls++; x.in += tin; x.out += tout;
  }
  const days = Object.keys(P.days).sort();
  while (days.length > 400) delete P.days[days.shift()];   // keep about 13 months of days
  aiWrite("usage", usage);   // save after every call: the app can be closed at any moment
}

function resetUsage() { usage = { since: Date.now(), p: {} }; aiWrite("usage", usage); }

// The models the user's own key can call, newest first; cached so the menu works offline.
async function fetchModels(p) {
  const key = keyFor(p);
  if (!key) throw new Error(`Add a ${PROVIDERS[p]} key first`);
  const r = new Request(p === "openai" ? "https://api.openai.com/v1/models" : "https://api.anthropic.com/v1/models?limit=100");
  r.headers = p === "openai" ? { "Authorization": "Bearer " + key } : { "x-api-key": key, "anthropic-version": "2023-06-01" };
  r.timeoutInterval = 20;
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "Couldn't load models");
  let list = (j.data || []).map(m => ({
    id: m.id, name: m.display_name || m.id,
    t: m.created_at ? Date.parse(m.created_at) : (m.created || 0) * 1000,
  }));
  // GPT Image models, newest first, for ✨ Drawn by AI comics
  if (p === "openai") { aiSettings.imageModels = list.filter(m => /^gpt-image-\d/.test(m.id) && !/mini/.test(m.id)).sort((a, b) => b.t - a.t).map(m => m.id); }
  // OpenAI lists every model the key can reach; keep only the ones that write text.
  if (p === "openai") list = list.filter(m => /^(gpt-|o\d|chatgpt-)/.test(m.id)
    && !/(audio|realtime|tts|transcribe|image|search|embedding|instruct|moderation)/.test(m.id));
  list.sort((a, b) => b.t - a.t);
  aiSettings.models = aiSettings.models || {};
  aiSettings.models[p] = { at: Date.now(), list: list.map(m => ({ id: m.id, name: m.name })) };
  saveAiSettings();
  return list.length;
}

// Bridge actions from the AI settings sheet. Returns the toast to show ("" for none).
const AI_ACTIONS = ["aistate", "aikey", "airm", "aiprov", "aimodels", "aimodel", "aitest", "usagereset", "aitoggle"];
async function aiAction(head, m) {
  const P = PROVIDERS[m.v] ? m.v : aiSettings.aiProvider;
  let msg = "";
  switch (head) {
    case "aikey":
      if (await askKey(P)) {
        aiSettings.ai = true; saveAiSettings();
        try { const n = await fetchModels(P); msg = `${PROVIDERS[P]} key saved — ${n} models available`; }
        catch (e) { msg = `Key saved, but checking it failed: ${String(e.message || e).slice(0, 70)}`; }
      }
      break;
    case "airm": removeKey(P); msg = `${PROVIDERS[P]} key removed`;
      if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
      aiInviteKeyRemoved();   // AI invitation: removing the last key invites again from the next launch
      break;
    case "aiprov": if (PROVIDERS[m.v] && keyFor(m.v)) aiSettings.aiProvider = m.v; break;
    case "aimodels":
      try { const n = await fetchModels(P); msg = `${n} ${PROVIDERS[P]} models found`; }
      catch (e) { msg = String(e.message || e).slice(0, 90); }
      break;
    case "aimodel":
      if (PROVIDERS[m.p] && m.v) { aiSettings.model = aiSettings.model || {}; aiSettings.model[m.p] = m.v; msg = `${PROVIDERS[m.p]} now uses ${m.v}`; }
      break;
    case "aitest": {
      const t0 = Date.now();
      try {
        await aiCall("Reply with the single word OK.", "Connection test.", 10, "test", P);
        msg = `${PROVIDERS[P]} works — ${modelFor(P)} answered in ${((Date.now() - t0) / 1000).toFixed(1)} s`;
      } catch (e) { msg = `${PROVIDERS[P]} test failed: ${String(e.message || e).slice(0, 80)}`; }
      break;
    }
    case "usagereset": resetUsage(); msg = "Usage counters reset"; break;
    case "aitoggle": aiSettings.ai = !aiSettings.ai; break;
  }
  saveAiSettings();
  return msg;
}

// What the page gets. Keys appear only masked.
function aiClientState() {
  return {
    provider: aiSettings.aiProvider,
    keys:  Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, maskKey(keyFor(p))])),
    model: Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, modelFor(p)])),
    models: aiSettings.models || {}, usage, today: aiDayKey(),
    ai: aiSettings.ai, hasKey: !!aiKey(),
  };
}
// One-line status for the app's Settings row: "Claude — claude-haiku-5-5 — 12.4k tokens used".
function aiStatusLine() {
  if (!aiKey()) return "";
  const P = usage.p[aiSettings.aiProvider];
  return `${PROVIDERS[aiSettings.aiProvider]} — ${modelFor(aiSettings.aiProvider)}` +
    (P && P.calls ? ` — ${aiFmtN(P.in + P.out)} tokens used` : "");
}
const aiFmtN = n => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);

// AI invitation (app-blueprints · ai-invitation): when it may appear.
// Its state lives in settings.json as settings.aiInvite (no UI of its own); saveSettings is this app's saveAll.
const INVITE_DAY = 864e5;
const INVITE_GAP = 3;          // days between invitations (about twice a week)
const INVITE_GAP_SLOW = 7;     // days between invitations after the 4th "Later"
function aiInviteDue(now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (aiKey()) return false;   // a key means AI is on: nothing to invite to
  if (s.off) return false;     // "Don't remind me again"
  return now >= (s.next || 0); // from the very first launch (right after install), then at most every 3 days
}
// Removing the last key turns AI off: invite again from the next launch (called in the "airm" action).
function aiInviteKeyRemoved() {
  if (aiKey()) return;
  const s = settings.aiInvite || (settings.aiInvite = {});
  s.next = 0; saveSettings();
}
// The page reports what happened: "shown", "open", "later" or "never".
function aiInviteNote(what, now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (what === "shown") { s.shown = (s.shown || 0) + 1; s.next = now + INVITE_GAP * INVITE_DAY; }
  else if (what === "later") { s.later = (s.later || 0) + 1; s.next = now + (s.later >= 4 ? INVITE_GAP_SLOW : INVITE_GAP) * INVITE_DAY; }
  else if (what === "never") s.off = true;
  else return;   // "open": the AI sheet takes over; "shown" already set the next date
  saveSettings();
}
// ─────────────── end of AI configuration ───────────────

// ─────────────── ✨ comment suggestions (through aiCall) ───────────────

// "Auto" in the language picker: write in the language of the title(s).
const langPhrase = (l, what = 'the activity title') => l === 'Auto' ? `the language of ${what} (Lithuanian or English; English if unclear)` : l;

// Everything the digest knows about one activity, for the AI: stats, telemetry, weather, description, comments.
// me: your athlete id, so your own earlier comments are marked.
function activityFacts(a, me = '') {
  const first = String(a.athleteName || '').split(/\s+/)[0];
  const tele = a.tele && Object.keys(a.tele).length ? a.tele : null;
  return {
    friend_first_name: first,
    activity_title: a.name,
    sport: a.type,
    date: a.ts ? new Date(a.ts).toISOString().slice(0, 10) : null,
    start_time_local: a.clock ? fmtClock(a.clock) : null,
    early_start_club: early(a) ? early(a).label : null,
    location: a.location || null,
    country: (countryOf(a) || {}).name || null,
    stats: Object.fromEntries(a.stats.map(s => [s.label, s.value])),
    heart_rate: a.hr || null,
    telemetry: tele,
    page_text_stats_approximate: !tele && a.pageStats && Object.keys(a.pageStats).length ? a.pageStats : null,
    weather: a.weather || null,
    weather_as_shown_on_strava: a.weatherText || null,
    personal_records: a.ach.prs || 0,
    achievements: a.ach.total || 0,
    achievement_details: a.ach.list.filter(x => x.name).slice(0, 5).map(x => [x.type, x.name].filter(Boolean).join(': ')),
    description: a.description ? a.description.slice(0, 1500) : null,
    description_emojis: a.description ? [...new Set(a.description.match(/\p{Extended_Pictographic}/gu) || [])].slice(0, 20) : [],
    photos: a.photos.length,
    kudos_so_far: a.kudos,
    comment_count: a.comments || 0,
    comments: (a.cmts || []).slice(-10).map(c => Object.assign({ from: String(c.name || '').split(/\s+/)[0], text: String(c.text || '').slice(0, 300) },
      me && String(c.athleteId) === String(me) ? { by_you: true } : {})),
  };
}

// What the digest can tell at a glance, as emojis for the progress screen (no AI needed).
function weatherHints(a) {
  const w = a.weather || {}, txt = [a.weatherText, ...Object.values(w).filter(v => typeof v === 'string'), a.name, a.description].filter(Boolean).join(' ').toLowerCase();
  let temp = null;
  for (const [k, v] of Object.entries(w)) if (temp == null && /temp/i.test(k) && !/feel|apparent|dew/i.test(k) && isFinite(+v)) temp = +v;
  if (temp == null) { const m = String(a.weatherText || '').match(/(-?\d+(?:[.,]\d)?)\s*(?:°|℃|℉)\s*([CF])?/); if (m) temp = +m[1].replace(',', '.') ; if (m && (m[2] === 'F' || /℉/.test(m[0]))) temp = (temp - 32) / 1.8; }
  return { temp, rain: /rain|drizzle|shower|lietu|lyja|lijo/.test(txt), snow: /snow|sniega|sninga/.test(txt), wind: /wind|gust|vėj|vej/.test(txt), fog: /fog|mist|rūk|ruk/.test(txt) };
}
function activitySignals(a) {
  const out = [], add = (e, t) => { if (out.length < 12 && !out.some(x => x.e === e)) out.push({ e, t }); };
  add(emoji(a.type), String(a.type || 'activity').toLowerCase());
  if (a.clock) { const m = a.clock.h * 60 + a.clock.m; if (m < 360) add('🦉', 'before 6 AM'); else if (m < 450) add('🌅', 'early start'); }
  const km = a.km ? (a.km.unit === 'mi' ? a.km.value * 1.609 : a.km.value) : 0, t = String(a.type || '').toLowerCase();
  if ((/run/.test(t) && km > 10) || (/ride|cycl/.test(t) && km > 60) || (/swim/.test(t) && km > 2) || (/hike/.test(t) && km > 15)) add('📏', 'long one');
  const el = parseFloat(String((a.stats.find(x => /elev/i.test(x.label)) || {}).value || (a.tele && a.tele['Elevation gain']) || '').replace(',', '.'));
  if (el > 500) add('⛰️', 'big climbing');
  const w = weatherHints(a);
  if (w.temp != null && w.temp < 5) add('🥶', 'cold'); else if (w.temp != null && w.temp > 28) add('🥵', 'hot');
  if (w.rain) add('🌧️', 'rain'); if (w.snow) add('❄️', 'snow'); if (w.wind) add('💨', 'wind'); if (w.fog) add('🌫️', 'fog');
  if (a.ach.prs) add('🏆', 'PR'); else if (a.ach.total) add('🏅', 'achievements');
  if (a.tele && /race/i.test(a.tele['Workout type'] || '')) add('🏁', 'race');
  if (a.hr) add('❤️', 'heart rate');
  if (a.tele && (a.tele['Average power'] || a.tele['Weighted average power'])) add('⚡', 'power');
  if (a.description) add('📝', 'description');
  ((a.description || '').match(/\p{Extended_Pictographic}/gu) || []).filter((x, i, l) => l.indexOf(x) === i).slice(0, 2).forEach(x => add(x, 'in the description'));
  if ((a.cmts || []).length || a.comments) add('💬', 'comments');
  if (a.photos.length) add('📷', a.photos.length + (a.photos.length === 1 ? ' photo' : ' photos'));
  return out;
}

// The app's GitHub page as a QR code (version 3, 29×29, error correction M), rows of 1s and 0s.
// Made once from the fixed link, so the image export needs no QR library and no network.
const REPO_URL = 'https://github.com/gadominas/StravaFeed';
const QR_REPO = '11111110111011100010001111111|10000010111111000101101000001|10111010101001100001101011101|10111010011111001100101011101|10111010110010111011001011101|10000010000110100100101000001|11111110101010101010101111111|00000000010111000001100000000|10011111111110111101010010111|10110000011110110111010110110|10001011011110010110000110100|11100000010110010101111101001|11100010001111110001101100001|01010001010100111110001111111|11111110100000110101111010101|01011001011101101011000110101|01000110011100010001110001000|11011000110100010111000010110|11111011010111111111000011001|11100101000001010001001001100|11001011010011010100111111110|00000000101111010000100011000|11111110101001010011101011000|10000010110011000101100010010|10111010101101010011111111001|10111010110010111110010000001|10111010010101110100110110111|10000010001010111000001101101|11111110110101011101101010000';

// ── The day's story: everyone in the digest, with or without your kudos, in one funny tale ──
// Your instructions for the day's story (Settings › The day's story): tone, length, structure, style. Editable; these are the defaults.
const DEFAULT_STORY_RULES = `You write one short, funny story about a day in the lives of my friends on Strava, for me to read and share.

TONE
Warm, witty and a bit cheeky, like a friend telling the group chat what happened today. Energy over polish.

STORY
- One connected tale (a relay, a heist, a sitcom episode, a nature documentary, whatever suits the day), never a list of who did what.
- Everyone appears at least once, by first name.
- Build the jokes on real details: sports, activity titles, times of day, early starts, places, weather, PRs, descriptions and what is in the photos.
- A few numbers are fine; a wall of them is not.
- Playfully mention who already has my kudos and who is still waiting for it.

LENGTH
About 200 to 300 words. A short, punchy title. 3 to 6 short paragraphs.`;

// One-tap tweaks: in Settings they add or remove a line in your instructions; in the story sheet they rewrite one story once.
const STORY_TWEAKS = [
  { key: 'energetic', label: '⚡ More energetic', line: 'Make it high-energy: short punchy sentences, big action verbs and a race-commentator buzz, without exclamation chains.' },
  { key: 'specific', label: '🎯 More specific', line: 'Be very specific: for every friend use their exact places, times, distances, weather and photo details; no generic filler.' },
  { key: 'funnier', label: '😂 Funnier', line: 'Push the humour: more jokes per paragraph, a running gag and playful exaggeration.' },
  { key: 'dialogue', label: '💬 More dialogue', line: 'Add a few short lines of dialogue between the friends, like speech bubbles in a comic.' },
  { key: 'shorter', label: '✂️ Shorter', line: 'Keep it short, whatever the length above says: about 120 to 180 words in 3 paragraphs.', not: 'longer' },
  { key: 'longer', label: '📖 Longer', line: 'Make it longer, whatever the length above says: about 350 to 450 words in 5 to 7 paragraphs.', not: 'shorter' },
  { key: 'gentle', label: '🫶 Gentler', line: 'Keep the teasing gentle: more admiration than roasting.' },
];

const STORY_PROMPT = (language, n, photos, rules, tweak) => [
  `You write one story in ${language} about a day in the lives of ${n} friends who follow each other on Strava, told for the reader, who is their friend.`,
  rules ? `Follow the user's instructions below. They decide tone, length, structure and style, and take priority over every default in this message.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.`
    : 'Make it short (about 200 to 300 words), warm and funny: one connected tale, built on the real details, never a list.',
  tweak ? `For this version only, on top of the instructions: ${tweak}` : '',
  'Every athlete in the data must appear at least once, by first name.',
  photos ? `${photos} photos are attached after the data, each introduced by its id, athlete and activity. Look at them closely and make them a highlight of the story: scenery, weather, food, pets, gear, signs, the odd funny detail.` : '',
  'Always, whatever the instructions: use only facts from the data and the photos, never invent results, places or events; never mock bodies, weight, age, looks or slowness; nothing offensive.',
  'Give it a short title and split it into short paragraphs (3 to 6 unless the instructions say otherwise).',
  photos ? 'For each paragraph, list the ids of the photos that belong right after it; use each photo at most once and leave out dull ones.' : '',
  'Reply with JSON only, no other text: {"title": "...", "paragraphs": [{"text": "...", "photos": ["P1"]}]}.',
].filter(Boolean).join('\n');

// Downloaded and shrunk story photos, kept while the app is open so "Another take" doesn't load them again.
const storyPhotoCache = new Map();
const storyPhoto = (url) => shrinkImage(url, 768);
async function shrinkImage(url, max) {
  const key = max + ' ' + url;
  if (storyPhotoCache.has(key)) return storyPhotoCache.get(key);
  const r = new Request(url); r.timeoutInterval = 20;
  const img = await r.loadImage();
  const w = img.size.width, h = img.size.height, k = Math.min(1, max / Math.max(w, h, 1));
  let small = img;
  if (k < 1) {
    const dc = new DrawContext();
    dc.size = new Size(Math.round(w * k), Math.round(h * k)); dc.respectScreenScale = false; dc.opaque = true;
    dc.drawImageInRect(img, new Rect(0, 0, dc.size.width, dc.size.height));
    small = dc.getImage();
  }
  const b64 = Data.fromJPEG(small).toBase64String();
  if (storyPhotoCache.size > 60) storyPhotoCache.delete(storyPhotoCache.keys().next().value);
  storyPhotoCache.set(key, b64);
  return b64;
}

// progress(step, done, total): 'people', 'photos' (one call per photo) and 'writing'
async function aiStory(people, dayStart, language, progress = async () => {}, tweak = '') {
  if (!aiKey()) return { needKey: true };
  const crew = people.slice(0, 25);
  await progress('people', crew.length, crew.length);
  // up to three photos per athlete, twelve in all, taken round-robin so more people get one
  const pools = crew.map(p => p.acts.flatMap(a => a.photos.map(u => ({ url: u, who: p.name, act: a.name || a.type, pid: p.id }))).slice(0, 3));
  const picks = [];
  for (let round = 0; round < 3 && picks.length < 12; round++) {
    for (const pool of pools) if (pool[round] && picks.length < 12) picks.push(Object.assign({ id: `P${picks.length + 1}` }, pool[round]));
  }
  const images = [];
  for (let i = 0; i < picks.length; i++) {
    await progress('photos', i, picks.length);
    try { images.push({ label: `Photo ${picks[i].id}: ${picks[i].who}, "${picks[i].act}"`, b64: await storyPhoto(picks[i].url), id: picks[i].id }); }
    catch (e) { console.warn('Story photo: ' + e.message); }
  }
  await progress('photos', picks.length, picks.length);
  const used = new Set(images.map(im => im.id));
  const cast = crew.map(p => ({
    name: p.name, first_name: String(p.name || '').split(/\s+/)[0],
    has_your_kudos: !!p.kudoed, early_club: p.early ? p.early.label : null,
    photos: picks.filter(x => x.pid === p.id && used.has(x.id)).map(x => ({ id: x.id, activity: x.act })),
    activities: p.acts.slice(0, 3).map(a => { const f = activityFacts(a); delete f.friend_first_name; delete f.comments; delete f.page_text_stats_approximate; return f; }),
  }));
  const day = dayStart ? new Date(+dayStart).toISOString().slice(0, 10) : null;
  await progress('writing', 0, 1);
  const tw = (STORY_TWEAKS.find(t => t.key === tweak) || {}).line || '';
  const rules = String(settings.storyRules || '').trim() + (language !== 'Auto' ? `\nLANGUAGE: write it in ${language}, whatever the instructions above say about language.` : '');
  const ask = (imgs) => aiCall(STORY_PROMPT(langPhrase(language, 'most of the activity titles'), cast.length, imgs.length, rules, tw), JSON.stringify({ day, athletes: cast }), 2600, 'story', aiSettings.aiProvider, imgs);
  let text, photosRead = images.length;
  try { text = await ask(images); }
  catch (e) {
    if (!images.length || !/image|vision|multimodal|content|media/i.test(e.message)) throw e;
    console.warn('Story without photos: ' + e.message);   // the chosen model can't read photos
    photosRead = 0; text = await ask([]);
  }
  let out;
  try { out = parseJSON(repairJSON(text)); }
  catch (e) { out = { title: '', paragraphs: String(text || '').replace(/```\w*|```/g, '').split(/\n\s*\n/).map(t => ({ text: t })) }; }
  let paras = Array.isArray(out.paragraphs) ? out.paragraphs : String(out.story || '').split(/\n\s*\n/).map(t => ({ text: t }));
  const byId = new Map(picks.map(x => [x.id, x.url])), placed = new Set();
  paras = paras.map(x => ({
    text: String((x && x.text) || x || '').trim(),
    photos: (Array.isArray(x && x.photos) ? x.photos : []).map(String).filter(id => photosRead && byId.has(id) && !placed.has(id) && placed.add(id)).map(id => byId.get(id)),
  })).filter(x => x.text);
  if (!paras.length) throw new Error('No story came back. Try again.');
  return {
    title: String(out.title || '').trim(), paragraphs: paras,
    cast: crew.map(p => ({ name: p.name, avatar: p.avatar || '', kudoed: !!p.kudoed })),
    by: PROVIDERS[aiSettings.aiProvider], count: cast.length, photos: picks.length, photosRead,
  };
}

// ── 💥 Comic › ✨ Drawn by AI: whole comic pages drawn by an image model, not text placed on a template ──
// The text model in use plans the pages from the story, its photos and YOUR story instructions (Settings › The day's story):
// panels, what each shows, captions and speech bubbles. OpenAI's GPT Image model then draws each page as one finished comic
// page, with the friends' profile pictures and the story's photos as references. Needs an OpenAI key (Claude can't draw).
const IMAGE_MODEL = 'gpt-image-2', IMAGE_MODEL_OLD = 'gpt-image-1', IMAGE_SIZE = '1024x1536', IMAGE_QUALITY = 'medium';
const COMIC_LOOKS = {
  pop: 'a bright classic Sunday-comic look: bold black ink outlines, flat saturated colours, Ben-Day halftone dots, sound-effect bursts',
  cool: 'a dark modern graphic-novel look: deep navy and purple, neon cyan and magenta ink, dramatic lighting',
  paper: 'a 1950s newspaper strip printed on yellowed paper: muted sepia inks, coarse halftone, vintage hand lettering',
};
// the newest GPT Image model the key can use (found by Settings › AI › models), else the default
const imageModel = () => (aiSettings.imageModels && aiSettings.imageModels[0]) || IMAGE_MODEL;

const COMIC_PLAN_PROMPT = (language, maxPages, rules, look, wishes) => [
  `You are the writer and art director of a comic book. You turn a short story about a day in the lives of friends on Strava into 2 to ${maxPages} complete comic-book pages. An image model draws each page from your page description alone, so every description must be complete and self-contained.`,
  rules ? `The user's own instructions for the story are below. Follow everything they say about format, tone, style, characters and look. If they describe a comic (panels, visuals, dialogue), draw exactly that comic.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.` : '',
  wishes ? `THE USER'S WISHES FOR THIS COMIC, on top of the story instructions: ${wishes}\nBuild the comic's plot, setting, genre and twists around these wishes; where they differ from the story instructions or the story itself, the wishes win, but keep to the real people and the real facts of the day.` : '',
  `ART STYLE, unless the user's instructions or wishes ask for another look: ${look}. Keep the same style, palette and character designs on every page.`,
  'Every page is a portrait comic page with 3 to 6 panels in a clear layout. For every panel say what is drawn (who, where, doing what, built on the real details in the story and photos) and give its exact lettering: caption boxes and speech bubbles, each bubble tied to the person who speaks.',
  `All lettering in ${language}, written out word for word, short: at most 12 words per bubble or caption and at most 3 per panel. Spell names exactly as given, with every accent. No panel numbers, no stage directions and no labels such as [Visual] in the lettering.`,
  'Page 1 opens with the story title as a big comic logo. The last panel of the last page says THE END. Everyone in the story appears at least once.',
  'Friends appear as cartoon characters. When a profile picture is attached for someone, base their cartoon on it (hair, glasses, helmet, kit colours), drawn, never pasted in as a photo. Describe each character once in "characters" and keep them the same on every page.',
  'Use only facts from the story and the photos. Never draw real logos or brand names; never mock bodies, weight, age, looks or slowness; nothing offensive.',
  'Reply with JSON only, no other text: {"characters": "one line per person: first name: look", "pages": [{"photos": ["P1"], "people": ["first name"], "description": "Panel 1: what is drawn. Caption: \\"...\\" Bubble (Name): \\"...\\" Panel 2: ..."}]}. In "photos" list the story photos the page draws from (each photo on one page at most); in "people" everyone who appears on it.',
].filter(Boolean).join('\n');

// One page from the image model: edits with reference pictures when there are any, generations otherwise.
// A model the key can't use falls back to the older GPT Image model; refused references fall back to no references.
// opts: size, quality, feature (for token usage), fidelity ('high' keeps faces and details of the input), keepRefs (never drop the input picture)
async function drawComicPage(prompt, refs, opts = {}) {
  const size = opts.size || IMAGE_SIZE, quality = opts.quality || IMAGE_QUALITY;
  let fidelity = opts.fidelity || '';
  const key = keyFor('openai');
  const go = async (model, pics) => {
    const r = new Request(`https://api.openai.com/v1/images/${pics.length ? 'edits' : 'generations'}`);
    r.method = 'POST'; r.timeoutInterval = 300;
    r.headers = { 'Authorization': 'Bearer ' + key };
    if (pics.length) {
      r.addParameterToMultipart('model', model); r.addParameterToMultipart('prompt', prompt);
      r.addParameterToMultipart('size', size); r.addParameterToMultipart('quality', quality); r.addParameterToMultipart('n', '1');
      if (fidelity) r.addParameterToMultipart('input_fidelity', fidelity);
      pics.forEach((im, i) => r.addFileDataToMultipart(Data.fromBase64String(im.b64), 'image/jpeg', 'image[]', `ref${i + 1}.jpg`));
    } else {
      r.headers['Content-Type'] = 'application/json';
      r.body = JSON.stringify({ model, prompt, size, quality, n: 1 });
    }
    const j = await r.loadJSON();
    if (j.error) { const e = new Error(j.error.message || 'The image request failed'); e.code = j.error.code || ''; throw e; }
    const u = j.usage || {};
    recordUsage('openai', model, opts.feature || 'comic', u.input_tokens || 0, u.output_tokens || 0);
    const b64 = j.data && j.data[0] && j.data[0].b64_json;
    if (!b64) throw new Error('No picture came back');
    return { b64, model };
  };
  let model = imageModel(), pics = refs.slice(0, 16);
  for (let tries = 0; ; tries++) {
    try { return await go(model, pics); }
    catch (e) {
      const m = String(e.message || e) + ' ' + e.code;
      if (tries > 3) throw e;
      if (fidelity && /input_fidelity|fidelity|unknown param|unrecognized/i.test(m)) { fidelity = ''; continue; }
      if (model !== IMAGE_MODEL_OLD && /model|does not exist|not found|not supported|access/i.test(m) && !/safety|moderation/i.test(m)) { model = IMAGE_MODEL_OLD; continue; }
      if (pics.length && !opts.keepRefs && /safety|moderation|rejected|policy|image|invalid/i.test(m)) { console.warn('Comic page without references: ' + m); pics = []; continue; }
      throw e;
    }
  }
}

// The app's line under each drawn page: page number, who wrote and drew it, and on the last page the QR code to the app.
function comicPageFooter(b64, k, n, by, model) {
  const img = Image.fromData(Data.fromBase64String(b64)), W = img.size.width, H = img.size.height, last = k === n, F = last ? 156 : 64;
  const dc = new DrawContext(); dc.size = new Size(W, H + F); dc.respectScreenScale = false; dc.opaque = true;
  dc.setFillColor(new Color('#111111')); dc.fillRect(new Rect(0, 0, W, H + F));
  dc.drawImageInRect(img, new Rect(0, 0, W, H));
  const q = last ? 132 : 0, right = W - 24 - (q ? q + 20 : 0);
  dc.setTextColor(new Color('#ffffff')); dc.setFont(Font.boldSystemFont(22));
  dc.drawTextInRect('Daily Digest for Strava', new Rect(26, H + 16, right - 140, 30));
  dc.setTextColor(new Color('#ffffff', 0.7)); dc.setFont(Font.systemFont(18));
  dc.drawTextInRect(`Story by ${by} · drawn by ${model}`, new Rect(26, H + 42, right - 140, 26));
  dc.setTextAlignedRight(); dc.setTextColor(new Color('#ffe45c')); dc.setFont(Font.heavySystemFont(24));
  dc.drawTextInRect(`${k} / ${n}`, new Rect(right - 120, H + 18, 120, 32)); dc.setTextAlignedLeft();
  if (last) {
    dc.setTextColor(new Color('#ff8a5c')); dc.setFont(Font.boldSystemFont(22));
    dc.drawTextInRect('Scan for the app →', new Rect(26, H + 82, right - 26, 30));
    dc.setTextColor(new Color('#ffffff', 0.7)); dc.setFont(Font.systemFont(18));
    dc.drawTextInRect(REPO_URL.replace('https://', ''), new Rect(26, H + 112, right - 26, 26));
    const rows = QR_REPO.split('|'), cell = Math.floor((q - 16) / rows.length), qx = W - 24 - q, qy = H + 12, off = Math.floor((q - cell * rows.length) / 2);
    dc.setFillColor(new Color('#ffffff')); dc.fillRect(new Rect(qx, qy, q, q));
    dc.setFillColor(new Color('#000000'));
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '1') dc.fillRect(new Rect(qx + off + x * cell, qy + off + y * cell, cell, cell)); });
  }
  return dc.getImage();
}

// progress(step, done, total): 'reading' (photos), 'planning', 'drawing' (pages done of total)
// The lettering in a page plan (Caption: "…", Bubble (Name): "…"), for the comic factory's storyboard
const comicLines = d => [...String(d || '').matchAll(/(?:Caption|Bubble\s*\(([^)]*)\))\s*:\s*["“„]([^"“”]+)["“”]/g)].map(m => ({ who: (m[1] || '').trim(), text: m[2].trim() }));
// A small copy of a drawn page, so the factory can show it the moment it's done
function comicThumb(b64) {
  try {
    const img = Image.fromData(Data.fromBase64String(b64)), dc = new DrawContext();
    dc.size = new Size(240, 360); dc.respectScreenScale = false; dc.opaque = true;
    dc.drawImageInRect(img, new Rect(0, 0, 240, 360));
    return 'data:image/jpeg;base64,' + Data.fromJPEG(dc.getImage()).toBase64String();
  } catch (e) { return ''; }
}

// progress(step, data): 'reading', 'planning', 'plan' { title, pages: [{ lines }] }, 'page' { i, done, total, thumb }, 'printing'
async function aiComic(story, look, progress = async () => {}, wishes = '') {
  if (!keyFor('openai')) return { needKey: true };
  if (!aiKey()) return { needKey: true };
  const language = story.lang && story.lang !== 'Auto' ? story.lang : 'the language the story is written in';
  // the story's photos (P1…) and everyone's profile picture, shrunk, numbered so the plan can point at them
  await progress('reading');
  const photoIds = new Map(), photos = [];
  for (const p of story.paragraphs) for (const u of p.photos || []) {
    if (photoIds.has(u) || photoIds.size >= 9) continue;
    const id = `P${photoIds.size + 1}`; photoIds.set(u, id);
    try { photos.push({ id, label: `Photo ${id}`, b64: await shrinkImage(u, 768) }); } catch (e) { console.warn('Comic photo: ' + e.message); }
  }
  const faces = new Map();
  for (const c of (story.cast || []).slice(0, 12)) {
    const first = String(c.name || '').split(/\s+/)[0];
    if (!c.avatar || /\/avatar\/athlete\/|default/i.test(c.avatar)) continue;   // Strava's grey placeholder: nothing to base a face on
    try { faces.set(first.toLowerCase(), { name: first, b64: await shrinkImage(c.avatar, 256) }); } catch (e) {}
  }
  await progress('planning');
  const rules = String(settings.storyRules || '').trim(), tw = (STORY_TWEAKS.find(t => t.key === story.tweak) || {}).line || '';
  const data = {
    title: story.title,
    cast: (story.cast || []).map(c => ({ name: c.name, first_name: String(c.name || '').split(/\s+/)[0], has_my_kudos: !!c.kudoed })),
    story: story.paragraphs.map(p => ({ text: p.text, photos: (p.photos || []).map(u => photoIds.get(u)).filter(Boolean) })),
  };
  const ask = (imgs) => aiCall(COMIC_PLAN_PROMPT(language, 6, rules + (tw ? '\n' + tw : ''), COMIC_LOOKS[look] || COMIC_LOOKS.pop, wishes),
    JSON.stringify(data), 5000, 'comic', aiSettings.aiProvider, imgs);
  let text;
  try { text = await ask(photos); }
  catch (e) { if (!photos.length || !/image|vision|multimodal|content|media/i.test(e.message)) throw e; text = await ask([]); }
  let plan;
  try { plan = parseJSON(repairJSON(text)); } catch (e) { throw new Error('The comic plan didn\u2019t come back right. Try again.'); }
  const pages = (Array.isArray(plan.pages) ? plan.pages : []).filter(p => p && String(p.description || '').trim()).slice(0, 6);
  if (!pages.length) throw new Error('No comic pages were planned. Try again.');
  await progress('plan', { title: story.title, pages: pages.map(pg => ({ lines: comicLines(pg.description).slice(0, 4) })) });
  const byId = new Map(photos.map(p => [p.id, p]));
  const style = `${COMIC_LOOKS[look] || COMIC_LOOKS.pop}, unless the story instructions below ask for another look`;
  const prompts = pages.map((pg, k) => {
    const refs = [], notes = [];
    for (const id of (pg.photos || []).map(String)) { const ph = byId.get(id); if (ph && refs.length < 4) { refs.push(ph); notes.push(`Image ${refs.length}: story photo ${id}; redraw its scene in the comic style for the panel that uses it, never paste the photo.`); } }
    for (const who of (pg.people || []).map(String)) { const f = faces.get(who.split(/\s+/)[0].toLowerCase()); if (f && refs.length < 10 && !refs.includes(f)) { refs.push(f); notes.push(`Image ${refs.length}: profile picture of ${f.name}; base ${f.name}'s cartoon look on it.`); } }
    const prompt = [
      `Draw page ${k + 1} of ${pages.length} of a comic book as one finished, full-bleed comic page in portrait format: panels with black borders, drawn art, caption boxes and speech bubbles with clean comic lettering.`,
      `ART STYLE: ${style}.`,
      rules ? `STORY INSTRUCTIONS (the look and format they ask for wins):\n${rules.slice(0, 3000)}` : '',
      wishes ? `THE USER'S WISHES FOR THIS COMIC (they win over the story instructions):\n${wishes}` : '',
      plan.characters ? `CHARACTERS (same design on every page):\n${String(plan.characters).slice(0, 2000)}` : '',
      `PAGE ${k + 1}:\n${String(pg.description).slice(0, 6000)}`,
      notes.length ? 'REFERENCE IMAGES:\n' + notes.join('\n') : '',
      `Letter every caption and bubble exactly as written, in ${language}, spelled correctly with all accents. No other text, no page number, no logos or brand names, no watermark.`,
    ].filter(Boolean).join('\n\n');
    return { prompt, refs };
  });
  // two pages at a time: each takes a minute or so, and image rate limits are low on new keys
  const out = new Array(prompts.length), errs = []; let done = 0, next = 0;
  const worker = async () => {
    while (next < prompts.length) {
      const i = next++;
      try { out[i] = await drawComicPage(prompts[i].prompt, prompts[i].refs); }
      catch (e) { errs.push(String(e.message || e)); console.warn(`Comic page ${i + 1}: ${e.message}`); }
      await progress('page', { i, ok: !!out[i], done: ++done, total: prompts.length, thumb: out[i] ? comicThumb(out[i].b64) : '' });
    }
  };
  await Promise.all([worker(), worker()]);
  const drawn = out.filter(Boolean);
  if (!drawn.length) throw new Error('The pages couldn\u2019t be drawn: ' + (errs[0] || 'no picture came back').slice(0, 160));
  await progress('printing');
  const by = story.by || PROVIDERS[aiSettings.aiProvider];
  return {
    images: drawn.map((d, k) => comicPageFooter(d.b64, k + 1, drawn.length, by, d.model)),
    model: drawn[0].model, pages: drawn.length,
    note: errs.length ? `${errs.length} page${errs.length > 1 ? 's' : ''} couldn\u2019t be drawn` : '',
  };
}

// ── ✍️ Posting assistant: your own activity, ready for Strava ──
// A title and a description written as you (from everything the activity page knows, Strava's own insights included),
// saved straight to Strava, and your stats placed on a photo the way your instructions say (Settings › Posting assistant).
const DEFAULT_POST_RULES = `You help me post my own activities on Strava: a title and a description, written as me.

TITLE
- Short and catchy, 2 to 7 words, specific to this activity: the place, the conditions, the time of day, the effort, a PR or something in the photos. Never generic like "Morning Run".
- Mix the styles: funny, understated, proud, a bit poetic. One emoji at most, often none.

DESCRIPTION
- 1 to 4 short lines, the way I'd write them: how it felt and what stood out, with one or two numbers at most.
- Retell Strava's own insights about the activity (Athlete Intelligence, PRs, achievements, splits) in my words when there are any.
- Weather, the route and the photos are good material. No hashtags, no "Great job", no list of every stat.`;

const OLD_OVERLAY_RULES = `Put my activity's stats on my photo like a clean sports poster.
- Distance, time and pace (speed for rides) are the heroes; add elevation, heart rate or a PR only when they are impressive.
- Place them over a calm part of the photo (sky, ground, a wall), never over faces or the main subject.
- White bold condensed text with a soft shadow and Strava orange as the accent. Draw the route line when there is one.
- 3 to 5 numbers, labels in small capitals.`;
// 1.40.0: the photo is redesigned as a whole and shows every number worth showing (OLD_OVERLAY_RULES, if untouched, moves to this)
const DEFAULT_OVERLAY_RULES = `Turn my photo into a Strava-ready poster of this activity.
- Show everything worth showing: distance, time, pace or speed, elevation, heart rate, cadence, power, calories, weather, place, start time, PRs and achievements. Lead with the most impressive number and group the rest.
- A short punchy headline from the activity, in the language of its title.
- 🎨 AI redesign: restyle the whole photo to match the mood of the activity (light, colour grade, texture, bold graphic shapes, the route line when there is one), but keep me, my face and the place real and recognisable.
- 📊 Clean stats: big condensed numbers, small capital labels, Strava orange accent.
- Never cover faces.`;

const POST_PROMPT = (language, rules, nTitles, nDesc, tweak) => [
  `You write the title and the description for the user's own Strava activity, in ${language}, as the user, in the first person.`,
  rules ? `Follow the user's instructions below. They take priority over every default in this message.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.` : '',
  tweak ? `For this round only, on top of the instructions: ${tweak}` : '',
  'The data holds everything known about the activity: stats, telemetry, splits, weather, achievements, the current title and description, Strava\'s own insights (strava_insights, such as Athlete Intelligence) and the comments so far. Photos may follow. Read all of it first.',
  'When my_writing_style is given, sound like it. Use only facts from the data and the photos; never invent results, places or people.',
  'If the current description already has text the user wrote, keep its facts and improve it rather than dropping them.',
  `Reply with JSON only, no other text: {"titles": [${nTitles} different titles], "descriptions": [${nDesc} different descriptions, from short to longer]}. Use real line breaks (\\n) between lines of a description.`,
].filter(Boolean).join('\n');

const OVERLAY_PROMPT = (rules, tweak) => [
  'You design how a sports activity\'s statistics are drawn on top of the user\'s photo, which is attached. You only choose the design; the app draws it.',
  rules ? `Follow the user's instructions below. They take priority over every default in this message.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.` : '',
  tweak ? `For this version only, on top of the instructions: ${tweak}` : '',
  'Look at the photo: put the stats where they don\'t cover faces or the main subject, and pick colours that read well there and suit the photo.',
  'Use only stats from the list, with their values exactly as given; you may shorten a label (Distance → DIST) and pick the order. Show as many as the instructions ask for; when they don\'t say, show every stat worth showing (often 6 to 10) and use the grid or hero layout for many.',
  'Reply with JSON only, no other text: {"position": "top-left|top|top-right|left|center|right|bottom-left|bottom|bottom-right", "layout": "stack|row|grid|hero", "font": "condensed|sans|rounded|serif|mono|marker|futura", "weight": "bold|black|regular", "uppercase": true, "text": "#ffffff", "label": "#ffffff", "accent": "#fc4c02", "panel": null or "rgba(0,0,0,0.35)", "shadow": true, "scale": 1.0 (0.6 to 1.6), "title": null or "short headline", "route": true, "route_color": "#fc4c02", "stats": [{"label": "DIST", "value": "8.9 km"}]}',
].filter(Boolean).join('\n');

// The stats a photo can carry, from the activity's own numbers: label and value as Strava shows them.
function overlayStats(a) {
  const out = [], seen = new Set(), add = (label, value) => {
    const v = value == null ? '' : String(value).trim(), key = String(label).toLowerCase();
    if (!v || v === '0' || seen.has(key) || out.length >= 24) return; seen.add(key); out.push({ label: String(label), value: v });
  };
  (a.stats || []).forEach(s => add(s.label, s.value));
  if (a.hr && !a.hrInStats) add('Heart rate', String(a.hr).split(',')[0]);
  for (const [k, v] of Object.entries(a.tele || {})) if (typeof v !== 'object') add(k, v);
  if (a.ach && a.ach.prs) add('PRs', a.ach.prs);
  if (a.ach && a.ach.total) add('Achievements', a.ach.total);
  try { const t = weatherHints(a).temp; if (t != null) add('Temperature', `${Math.round(t)}°C`); } catch (e) {}
  if (a.weatherText) add('Weather', String(a.weatherText).slice(0, 60));
  else if (a.weather) { const w = Object.entries(a.weather).filter(([k, v]) => typeof v !== 'object' && !/temp/i.test(k)).slice(0, 2).map(([k, v]) => `${k} ${v}`).join(', '); if (w) add('Weather', w); }
  if (a.ach && a.ach.list) a.ach.list.filter(x => x.name).slice(0, 3).forEach((x, i) => add(i ? `Achievement ${i + 1}` : 'Achievement', [x.type, x.name].filter(Boolean).join(': ')));
  if (a.ts) add('Date', new Date(a.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
  if (a.clock) add('Start', fmtClock(a.clock));
  if (a.location) add('Where', a.location);
  if (a.type) add('Sport', a.type);
  return out;
}
// Used without AI, and whenever the AI's design can't be read: three heroes bottom-left, white on a soft shadow.
function defaultOverlay(stats, route) {
  const pick = [/dist/i, /moving|elapsed|^time/i, /pace|speed/i, /elev/i].map(rx => stats.find(s => rx.test(s.label))).filter(Boolean);
  return { position: 'bottom-left', layout: pick.length > 3 ? 'grid' : 'stack', font: 'condensed', weight: 'bold', uppercase: true, text: '#ffffff', label: '#ffffff', accent: '#fc4c02', panel: null, shadow: true, scale: 1, title: null, route: !!route, route_color: '#fc4c02', stats: (pick.length ? pick : stats).slice(0, 4) };
}
const REDESIGN_PROMPT = (rules, tweak, n = 1) => [
  'You are the art director of a Strava post. An image model restyles the user\'s attached photo into a finished poster of the activity, working from your prompt alone. You write that prompt.',
  n > 1 ? `The user attached ${n} photos for ONE poster. Decide how they come together (panels, a collage, or one scene built from them) and describe it, so every photo is clearly part of the poster.` : '',
  rules ? `Follow the user's instructions below. They decide the look, the mood and what goes on the picture, and take priority over every default here.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.` : '',
  tweak ? `For this version only, on top of the instructions: ${tweak}` : '',
  'Look at the photo and read all of the activity data: sport, title, description, every stat, the telemetry, weather, place, date and start time, PRs, achievements and Strava\'s insights. Find what makes this activity special and build the whole design around it.',
  'Your prompt must: (1) say how to restyle the entire photo (light, colour grade, texture, graphic shapes, frame, effects) while the people, their faces and the place stay recognisable and real; (2) list every piece of text to letter, word for word, numbers and units exactly as in the data, and where each goes; (3) keep text off faces and the main subject; (4) ask for crisp, correctly spelled lettering and no other text, logos, brand names or watermark.',
  'Show as many stats as the instructions ask for. When they don\'t say, show 5 to 8 of the most telling ones, grouped, with one hero number.',
  'Write the prompt in English; letter the text in the language of the activity title unless the instructions say otherwise.',
  'Reply with JSON only, no other text: {"prompt": "the complete prompt for the image model", "headline": "the headline on the picture, or null", "stats": [{"label": "DIST", "value": "8.90 km"}]}. List in "stats" every stat the picture shows.',
].filter(Boolean).join('\n');

// 🎨 AI redesign: the text model art-directs from your instructions, the photo and every number of the activity;
// OpenAI's GPT Image model then repaints the photo as a finished poster. progress(step): 'directing', 'painting'
async function aiRedesign(a, stats, photos, tweak, progress = async () => {}) {
  photos = [].concat(photos || []).filter(Boolean).slice(0, 4);
  const many = photos.length > 1, photo = photos[0];
  if (!keyFor('openai')) return { needKey: true };
  const rules = String(settings.overlayRules || '').trim();
  const facts = activityFacts(a);
  delete facts.friend_first_name; delete facts.comments; delete facts.kudos_so_far; delete facts.comment_count;
  const data = Object.assign(facts, { all_stats: stats, strava_insights: (a.insights || []).slice(0, 4), has_route: !!(a.route || a.poly) });
  let plan = null;
  if (aiKey()) {
    await progress('directing');
    try {
      const text = await aiCall(REDESIGN_PROMPT(rules, tweak, photos.length), JSON.stringify(data), 1800, 'overlay', aiSettings.aiProvider,
        photos.map((x, i) => ({ label: many ? `Photo ${i + 1} of ${photos.length}` : 'The photo', b64: x.small })));
      plan = parseJSON(repairJSON(text));
      if (!plan || !String(plan.prompt || '').trim()) plan = null;
    } catch (e) { console.warn('Photo art direction: ' + e.message); plan = null; }
  }
  const shown = (plan && Array.isArray(plan.stats) && plan.stats.length ? plan.stats : stats.slice(0, 8))
    .filter(s => s && s.value != null).map(s => ({ label: String(s.label || '').slice(0, 24), value: String(s.value).slice(0, 30) }));
  if (plan) await progress('planned', { headline: String(plan.headline || '').slice(0, 80), stats: shown.slice(0, 10), style: String(plan.prompt).replace(/\s+/g, ' ').slice(0, 220) });
  const exact = 'Numbers to letter, exactly as written: ' + shown.map(s => `${s.label} ${s.value}`).join(' · ');
  const prompt = plan ? `${String(plan.prompt).slice(0, 8000)}\n\n${exact}` : [
    'Restyle this photo into a bold, finished sports poster of the activity, keeping the people, their faces and the place recognisable and real.',
    rules ? `The user's wishes for the look:\n${rules.slice(0, 3000)}` : '', tweak ? `Also: ${tweak}` : '',
    `Letter a short headline: "${a.name || a.type || 'Today'}", and these stats, grouped, with the first one as the hero number.`, exact,
    'Keep text off faces. Crisp, correctly spelled lettering, no other text, no logos or brand names, no watermark.',
  ].filter(Boolean).join('\n\n');
  const size = many ? '1024x1536' : photo.h / photo.w > 1.15 ? '1024x1536' : photo.w / photo.h > 1.15 ? '1536x1024' : '1024x1024';   // several photos: a portrait poster
  await progress('painting', { model: imageModel(), size, headline: (plan && plan.headline) || '', dist: (shown.find(s => /dist/i.test(s.label)) || {}).value || '' });
  const together = many ? `\n\n${photos.length} photos are attached (Image 1 to Image ${photos.length}). Make ONE poster from all of them: arrange them as panels or a collage, or merge them into one scene, so every photo is clearly in it and every person and place stays real.` : '';
  const out = await drawComicPage(prompt + together, photos.map((x) => ({ b64: x.big })), { size, quality: 'high', fidelity: 'high', feature: 'overlay', keepRefs: true });
  const img = Image.fromData(Data.fromBase64String(out.b64));
  return { img: 'data:image/jpeg;base64,' + Data.fromJPEG(img).toBase64String(), model: out.model, by: plan ? PROVIDERS[aiSettings.aiProvider] : '', headline: (plan && plan.headline) || '', stats: shown };
}
async function aiOverlay(stats, route, photoB64, tweak) {
  const base = defaultOverlay(stats, route);
  if (!aiKey()) return Object.assign(base, { by: '' });
  const rules = String(settings.overlayRules || '').trim();
  const ask = (imgs) => aiCall(OVERLAY_PROMPT(rules, tweak), JSON.stringify({ stats, has_route: !!route }), 900, 'overlay', aiSettings.aiProvider, imgs);
  let text;
  try { text = await ask(photoB64 ? [{ label: 'The photo', b64: photoB64 }] : []); }
  catch (e) { if (!photoB64 || !/image|vision|multimodal|content|media/i.test(e.message)) throw e; text = await ask([]); }
  let s; try { s = parseJSON(repairJSON(text)); } catch (e) { return Object.assign(base, { by: '' }); }
  const known = new Map(stats.map(x => [x.value, x]));
  const list = (Array.isArray(s.stats) ? s.stats : []).filter(x => x && x.value != null).map(x => ({ label: String(x.label || (known.get(String(x.value)) || {}).label || '').slice(0, 24), value: String(x.value).slice(0, 30) })).slice(0, 12);
  return Object.assign(base, s, { stats: list.length ? list : base.stats, route: !!route && s.route !== false, by: PROVIDERS[aiSettings.aiProvider] });
}

// An Image no larger than max on its long side
function fitImage(img, max) {
  const w = img.size.width, h = img.size.height, k = Math.min(1, max / Math.max(w, h, 1));
  if (k >= 1) return img;
  const dc = new DrawContext(); dc.size = new Size(Math.round(w * k), Math.round(h * k)); dc.respectScreenScale = false; dc.opaque = true;
  dc.drawImageInRect(img, new Rect(0, 0, dc.size.width, dc.size.height));
  return dc.getImage();
}

// The brief every comment request starts from: your instructions first, the app's defaults after.
function commentBrief(language, n) {
  const rules = String(settings.commentRules || '').trim();
  return [
    `You write comments on a friend's Strava activity. Write exactly ${n} different option${n === 1 ? '' : 's'} in ${langPhrase(language)}.`,
    rules ? `Follow the user's instructions below. They take priority over every default in this message.\nUSER INSTRUCTIONS:\n${rules}\nEND OF USER INSTRUCTIONS.` : '',
    'Defaults, where the instructions say nothing: a single short sentence each, written as a friend and teammate, built on the real details given (title, time of day, effort, PRs, distance, pace), at most one emoji, no hashtags.',
    'The data holds everything known about the activity: stats, telemetry, weather, the description and the comments already on it. Read all of it before choosing what to mention; never repeat what someone already said in the comments, and if by_you marks one, do not write the same thing again.',
    language !== 'Auto' ? `LANGUAGE: the user picked ${language} in the app for these comments. Write every comment in ${language}, even where the instructions above say to follow the title's language or to use English. This choice overrides them.` : '',
    language === 'Lithuanian' ? 'Write natural, casual spoken Lithuanian, the way friends text each other, not a translation from English.' : '',
  ].filter(Boolean).join('\n');
}
// Your learned style goes into every request; "My style" makes it the whole voice, a mood keeps your habits.
function styleBlock(mode) {
  const prof = String(settings.styleProfile || '').trim();
  const own = (sentComments || []).map(x => x && String(x.text || '').trim()).filter(Boolean).slice(0, 6);
  const ex = own.length ? `\nComments the user really posted lately (their voice; never repeat them): ${JSON.stringify(own)}` : '';
  if (mode === 'mystyle') return prof
    ? `Write in the user's own commenting style, learned from their past comments:\n${prof}${ex}\nMatch that voice closely; the user's instructions above still decide format and length.`
    : `Write the way the user would: natural, personal and specific to this activity.${ex}`;
  return prof || ex ? `The user's own commenting style, learned from their past comments:\n${prof || '(not learned yet)'}${ex}\nKeep their habits (length, punctuation, emoji use, how they address people) while using the mood below.` : '';
}
const COMMENT_SAFETY = 'Always, whatever the instructions or mood: never mock body, weight, age or looks; never invent facts that are not given; nothing offensive. Make the options clearly different from each other.';
// How many ideas one tap brings: Settings › Advanced › ✨ Comment ideas per tap, always a whole number from 1 to 5
const ideaCount = () => { const d = cfgDef('suggestions'), v = Math.round(Number(cfg('suggestions'))); return Number.isFinite(v) ? Math.max(d.min, Math.min(d.max, v)) : d.def; };
const COMMENT_JSON = (n) => `Reply with JSON only, no other text: an array of exactly ${n} comment${n === 1 ? '' : 's'}, ["...", "..."]. Return all ${n}, never fewer, even when the instructions above suggest otherwise.`;

// Looks at the photos once and names what is in them: shown as emojis while ideas are written, then used by the writer.
const SCAN_PROMPT = [
  "You look at the photos from one friend's Strava activity and list what is in them, so another writer can comment on it.",
  'Be specific: animals, people and what they are doing, food and drink, scenery, light and weather, water, snow, mud, gear, signs and text, landmarks, anything funny or unusual.',
  'Never describe or judge anyone\'s body, weight, age or looks. If you are not sure what something is, leave it out.',
  'Reply with JSON only, no other text: {"elements": [{"emoji": "🐕", "label": "dog"}], "details": ["one short concrete observation"], "conditions": "weather and light in a few words, or null"}.',
  'elements: up to 8, most interesting first, one fitting emoji each, label of one to three English words. details: up to 5.',
].join(' ');
const oneEmoji = (e) => { const m = String(e || '').match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/u); return m ? m[0] : ''; };
async function scanPhotos(a, images) {
  const text = await aiCall(SCAN_PROMPT, JSON.stringify({ title: a.name, sport: a.type, description: a.description || null }), 700, 'comments', aiSettings.aiProvider, images);
  const j = parseJSON(repairJSON(text)) || {};
  const elements = (Array.isArray(j.elements) ? j.elements : []).map(x => ({ e: oneEmoji(x && x.emoji) || '🔎', t: String((x && x.label) || '').trim().slice(0, 30) }))
    .filter(x => x.t).slice(0, 8);
  const details = (Array.isArray(j.details) ? j.details : []).map(x => String(x || '').trim().slice(0, 200)).filter(Boolean).slice(0, 5);
  const conditions = j.conditions ? String(j.conditions).slice(0, 120) : null;
  return { elements, details, conditions };
}

// Up to three of an activity's photos, shrunk, for the AI to look at.
async function activityImages(a, max = 3, progress = async () => {}) {
  const out = [], list = (a.photos || []).slice(0, max);
  for (let i = 0; i < list.length; i++) {
    await progress('photos', i, list.length, { url: list[i] });
    try { out.push({ label: `Photo ${out.length + 1} from this activity`, b64: await storyPhoto(list[i]) }); }
    catch (e) { console.warn('Comment photo: ' + e.message); }
  }
  return out;
}
const isVisionError = (e) => /image|vision|multimodal|content|media/i.test(String((e && e.message) || e));

// A quick check that ideas came back in the language you picked (most of them clearly in another one = wrong).
const LT_MARK = /[ąčęėįšųūž]|\b(tu|kaip|labai|gerai|nu|ir|bet|kad|tai|čia|jau|dar|tavo|šaunu|faina|ryto)\b/i;
const EN_MARK = /\b(the|you|your|was|were|my|than|and|on|too|of|is|for|with|this|that|what|who|it|me|meanwhile|nice)\b/i;
function wrongLanguage(list, language) {
  if (!list || !list.length || language === 'Auto') return false;
  const off = list.filter(c => language === 'Lithuanian' ? !LT_MARK.test(c) && EN_MARK.test(c) : language === 'English' ? LT_MARK.test(c) && !EN_MARK.test(c) : false);
  return off.length * 2 > list.length;
}

// The model may answer ["…"] (as the default instructions ask) or {"comments": […]}: both work.
function readComments(text) {
  let list = [];
  try { const j = parseJSON(repairJSON(text)); list = Array.isArray(j) ? j : (j.comments || j.options || j.ideas || []); }
  catch (e) { list = String(text).split(/\n+/).map(l => l.replace(/^[-*\d.)\s"]+|",?$/g, '').trim()).filter(l => l && !/^[\[\]{}]$/.test(l)); }
  return (Array.isArray(list) ? list : []).map(c => String(typeof c === 'object' && c ? (c.text || c.comment || '') : c).trim()).filter(Boolean);
}

// Exactly the number of ideas set in Settings: extra ones are dropped, and when the model sends fewer (or repeats
// itself) it is asked once for the missing ones.
// ── 😀 Emoji comments: one short emoji-only comment for each of a random share of the people waiting for your kudos ──
// The AI picks the emoji from each activity (sport, time of day, weather, distance, climbing, PRs, photos, title); you
// review and edit the queue, then send one by one or all at once. Only activities without your kudos (and without a
// comment from you) are ever in it.
const EMOJI_FIT = 'Make each one fit that one activity: the sport (🏃 🚴 🏊 🥾 🧗 🏋️ ⛷️ 🧘), the time of day (🌅 early start, 🌙 late, ☕ morning), the weather (🌧️ ❄️ 🥶 🥵 💨 ☀️), a long distance or big climbing (🏔️ ⛰️ 💪), a PR or race (🏅 🏆 ⚡), what the photos show, and the title or description.';
const EMOJI_KIND = 'Friendly only: nothing about pace, body or looks, no mocking emoji (🐌 🐢 💀 🤡), nothing rude or suggestive. A short or slow activity still gets warm credit.';
const EMOJI_PROMPT = [
  'You react to friends\' Strava activities with emoji-only comments, as the user, as if typed quickly on a phone.',
  'For every activity in the list write one comment made only of emoji: 1 to 4 emoji, no letters, no numbers, no punctuation.',
  EMOJI_FIT,
  'Vary them across the list: no two the same, not all starting with the same emoji, and 👏, 🔥 or 💪 in only a few of them.',
  EMOJI_KIND,
  'When an activity has previous_suggestion, the user wants a different idea: write a clearly different one.',
  'Reply with JSON only, no other text: an object with every id given as a key and its emoji comment as the value, {"123": "🌅🏃‍♂️💪", …}.',
].join('\n');
// Only the emoji of a text, at most max of them (skin tones, ZWJ sequences and flags kept whole)
const EMOJI_RX = /\p{Regional_Indicator}{2}|[\p{Extended_Pictographic}\u2600-\u27BF](?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D[\p{Extended_Pictographic}\u2600-\u27BF](?:\uFE0F|\p{Emoji_Modifier})?)*\u20E3?/gu;
function emojiOnly(s, max = 4) { return (String(s || '').match(EMOJI_RX) || []).slice(0, max).join(''); }
// Without an AI answer for an activity: its sport and what stands out, plus a cheer
function emojiFallback(a, i = 0) {
  const sig = activitySignals(a).map(x => x.e).filter(Boolean).slice(0, 2);
  return emojiOnly(sig.join('') + ['👏', '🙌', '💪', '🔥', '✨'][i % 5], 4) || '👏';
}
async function aiEmojis(acts, me = '', avoid = '') {
  const out = {}, provider = aiSettings.aiProvider;
  for (let i = 0; i < acts.length; i += 20) {   // 20 activities a request keeps each answer short and quick
    const part = acts.slice(i, i + 20);
    const data = part.map(a => {
      const f = activityFacts(a, me);
      delete f.comments; delete f.description_emojis;
      f.description = a.description ? a.description.slice(0, 300) : null;
      return Object.assign({ id: String(a.id) }, f, avoid && part.length === 1 ? { previous_suggestion: avoid } : {});
    });
    let map = {};
    try {
      const text = await aiCall(EMOJI_PROMPT, JSON.stringify(data), 1500, 'emoji', provider);
      const j = parseJSON(repairJSON(text));
      if (Array.isArray(j)) j.forEach((x, k) => { if (x && typeof x === 'object') map[String(x.id)] = x.emoji || x.comment || x.text; else if (part[k]) map[String(part[k].id)] = x; });
      else if (j && typeof j === 'object') map = j;
    } catch (e) { console.warn('Emoji comments: ' + e.message); if (i === 0 && acts.length <= 20) throw e; }
    part.forEach((a, k) => { const e = emojiOnly(map[String(a.id)]); out[a.id] = e ? { emoji: e, ai: true } : { emoji: emojiFallback(a, i + k), ai: false }; });
  }
  return out;
}

// 😀 In the comment sheet: several emoji-only ideas for one activity, whether or not it has your kudos
const EMOJI_IDEAS = 6;
async function aiEmojiIdeas(a, me = '', avoid = []) {
  const provider = aiSettings.aiProvider, f = activityFacts(a, me);
  delete f.comments; delete f.description_emojis;
  f.description = a.description ? a.description.slice(0, 300) : null;
  const system = [
    'You react to a friend\'s Strava activity with emoji-only comments, as the user, as if typed quickly on a phone.',
    `Write ${EMOJI_IDEAS} options for this one activity. Each is made only of emoji: 1 to 4 emoji, no letters, no numbers, no punctuation.`,
    EMOJI_FIT, EMOJI_KIND,
    'Make the options clearly different: one about the sport, one about the conditions or the time of day, one that simply cheers, one playful, and so on, each fitting this activity.',
    ...(avoid.length ? [`The user has seen these and wants others: ${avoid.join('  ')}`] : []),
    `Reply with JSON only, no other text: an array of exactly ${EMOJI_IDEAS} strings, ["🌅🏃", …].`,
  ].join('\n');
  const text = await aiCall(system, JSON.stringify(f), 600, 'emoji', provider);
  const list = readComments(text).map(x => emojiOnly(x)).filter((x, i, all) => x && all.indexOf(x) === i && !avoid.includes(x)).slice(0, EMOJI_IDEAS);
  if (!list.length) throw new Error('No emojis came back. Try again.');
  return { comments: list, by: PROVIDERS[provider] };
}

async function aiComments(a, system, images = [], extra = {}, me = '') {
  const provider = aiSettings.aiProvider, n = ideaCount();
  const user = JSON.stringify(Object.assign(activityFacts(a, me), extra));
  let text, photosRead = images.length;
  try { text = await aiCall(system, user, 900, 'comments', provider, images); }
  catch (e) {
    if (!images.length || !isVisionError(e)) throw e;
    console.warn('Comment ideas without photos: ' + e.message);   // the chosen model can't read photos
    photosRead = 0; text = await aiCall(system, user, 900, 'comments', provider);
  }
  const same = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const uniq = (list) => list.filter((c, i) => list.findIndex(d => same(d) === same(c)) === i);
  let comments = uniq(readComments(text)).slice(0, n);
  if (comments.length && comments.length < n) {
    const missing = n - comments.length;
    console.warn(`Comment ideas: ${comments.length} of ${n} came back; asking for ${missing} more`);
    try {
      const more = await aiCall(`${system}\nYou already wrote these options: ${JSON.stringify(comments)}. Write ${missing} more, clearly different from them, following everything above. Reply with JSON only: an array of exactly ${missing} comment${missing === 1 ? '' : 's'}.`,
        user, 600, 'comments', provider);
      comments = uniq(comments.concat(readComments(more))).slice(0, n);
    } catch (e) { console.warn('Comment ideas, the missing ones: ' + e.message); }
  }
  if (!comments.length) throw new Error('No suggestions came back. Try again.');
  return { comments, by: PROVIDERS[provider], photosRead };
}

// progress(step, done, total, extra): 'signals' (what the data shows), 'photos' (one per photo, with its url),
// 'seen' (what the photos show) and 'writing'.
async function aiSuggest(a, language, hint, mode, progress = async () => {}, me = '') {
  if (!aiKey()) return { needKey: true };
  const signals = activitySignals(a);
  await progress('signals', 0, 0, { items: signals });
  let images = await activityImages(a, 3, progress);
  let seen = null, photosRead = 0;
  if (images.length) {
    await progress('scanning', images.length, images.length);
    try { seen = await scanPhotos(a, images); photosRead = images.length; }
    catch (e) { console.warn('Photo scan: ' + e.message); if (isVisionError(e)) images = []; }
    if (seen) await progress('seen', 0, 0, { items: seen.elements });
  }
  await progress('writing', 0, 1);
  const n = ideaCount();
  const parts = [commentBrief(language, n)];
  if (a.description) parts.push('Read the activity description closely, including what its emojis suggest (food, weather, animals, places, mood), and use it in the comments.');
  if (seen) parts.push('photo_observations in the data were made by looking closely at the activity\'s photos: treat them as what the photos show, and prefer a specific photo detail over any statistic. Never comment on anyone\'s body, weight, age or looks.');
  else if (images.length) parts.push(`${images.length === 1 ? 'A photo' : `${images.length} photos`} from the activity ${images.length === 1 ? 'is' : 'are'} attached. Look closely: identify specific objects, places, food, animals, weather, signs and moments, and build the comments on what you see. Never comment on anyone's body, weight, age or looks.`);
  const style = styleBlock(mode);
  if (style) parts.push(style);
  if (mode !== 'mystyle') {
    const m = DIGEST.AI.MODES.find(x => x.key === mode && x.style);
    if (m) parts.push(`Mood for these options: ${m.style}. Where this mood clashes with the user's instructions about tone, use the mood; every other instruction still applies.`);
  }
  if (hint) parts.push([
    `The user has already started this comment: "${hint}".`,
    'The draft says what they want to say, so build every option on it: keep its message and intent (who it is for, what it praises or thanks for, any detail, question or joke in it) and turn it into a finished comment in the mood and language asked for.',
    'The draft may be dictated, so names and words can be misheard (a sound-alike of the friend\'s name, "Aidas" for "kudos"): correct them from the activity data. When it reads like a note to self ("I would like to give…"), say it to the friend directly instead.',
    'Make the first option the closest to the draft; the others may add a detail from the activity or the photos, but each still says what the draft says.',
  ].join(' '));
  parts.push(COMMENT_SAFETY, COMMENT_JSON(n));
  if (language !== 'Auto') parts.push(`Remember: every comment in ${language}.`);
  const extra = seen ? { photo_observations: { found: seen.elements.map(x => x.t), details: seen.details, conditions: seen.conditions } } : {};
  let r = await aiComments(a, parts.join('\n'), seen ? [] : images, extra, me);
  if (wrongLanguage(r.comments, language)) {   // the model followed a language rule over your pick: ask once more, firmly
    console.warn(`Comment ideas came back in the wrong language for ${language}; asking again`);
    try { r = await aiComments(a, parts.join('\n') + `\nYour last answer was not in ${language}. Write all of them in ${language} now.`, seen ? [] : images, extra, me); }
    catch (e) { console.warn('Language retry: ' + e.message); }
  }
  return Object.assign(r, { photosRead: seen ? photosRead : r.photosRead, seen: [...signals.slice(1), ...(seen ? seen.elements : [])].map(x => x.e).filter((x, i, l) => l.indexOf(x) === i).slice(0, 8) });
}

// "Learn my style": what the AI is asked to write from your own comments.
const STYLE_PROMPT = [
  "You study how one person writes comments on friends' Strava activities, so another writer can imitate them.",
  'From the examples, describe their style as clear instructions to that writer ("Use…", "Keep…", "Never…").',
  'Cover: typical length and sentence shape; vocabulary and favourite words or phrases (quote short ones); type of humour;',
  'how they address people (names, nicknames); punctuation, capitals, exclamation and emoji habits; the languages they use and when; things they never do.',
  'Write 8 to 12 short lines, one instruction per line, under 1,000 characters in total. Do not copy whole comments. Plain text only.',
].join(' ');

// Comments you posted through the digest: the surest examples of your style (kept on this iPhone, newest first).
async function rememberSent(text) {
  try {
    sentComments = [{ text, at: Date.now() }].concat(sentComments.filter(x => x && x.text !== text)).slice(0, 50);
    write('sent-comments', sentComments);   // skipped when loadData() couldn't read the file (safe-startup)
  } catch (e) { console.warn('Comment history: ' + e); }
}

// The emojis and a word or two from each comment found, for the Learn my style animation.
const STYLE_STOP = new Set('that this with have from your what just like they been were will when there then than very much also into more some only over about after really good nice well done great kaip labai tikrai buvo dabar kada arba nors toks tokia šitas šitą jau dar tavo mano savo visai vienas viena gerai'.split(' '));
function styleWords(list) {
  const out = [];
  for (const t of list) {
    const em = [...new Set(String(t).match(/\p{Extended_Pictographic}/gu) || [])].slice(0, 2);
    em.forEach(e => out.push({ e }));
    const words = [...new Set(String(t).toLowerCase().match(/\p{L}[\p{L}'’-]{3,}/gu) || [])].filter(w => !STYLE_STOP.has(w) && w.length <= 16)
      .sort((a, b) => b.length - a.length).slice(0, em.length ? 1 : 2);
    words.forEach(w => out.push({ w }));
  }
  return out.slice(0, 16);
}

// "Learn my style": collect your latest comments, then have the AI describe how you write.
// Is this commenter you? Same first name, and the same surname or its initial ("Gediminas S."), accents ignored.
function nameMatches(name, mine) {
  const norm = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  const a = norm(name), b = norm(mine);
  if (!a.length || !b.length) return false;
  if (a.join(' ') === b.join(' ')) return true;
  if (a.length < 2 || b.length < 2 || a[0] !== b[0]) return false;
  const lastA = a[a.length - 1], lastB = b[b.length - 1];
  return lastA === lastB || (lastA.length === 1 && lastA === lastB[0]);
}

// Opens friends' activity pages one at a time in a hidden browser (fresh every 15 pages to keep memory low).
function makePageReader() {
  let cv = null, cx = null, used = 0;
  const release = async () => { if (cv) { try { await cv.loadHTML('<html></html>'); } catch (e) {} } cv = null; cx = null; };
  return {
    read: async (id, me, name) => {
      if (!cv || used >= 15) {
        await release();
        cv = new WebView(); cv.shouldAllowRequest = req => /^(https?:|about:)/i.test((req && req.url) || '');
        cx = makeSx(cv); used = 0;
      }
      used++;
      await openStrava(cv, `/activities/${encodeURIComponent(id)}`);
      return (await cx(`__SD.myCommentsOnPage(${JSON.stringify(me)}, ${JSON.stringify(name || '')})`, 25000)) || [];
    },
    close: release,
  };
}

// "Learn my style": collect your own comments (up to the number in Settings), then have the AI describe how you write.
// Quick sources first (comments sent from the digest, the feed, Strava's comment data); then, until there are enough,
// it opens friends' activity pages one by one and reads your comments as Strava shows them. Slow on purpose.
async function learnStyle(feed, sx, progress, isClosed, readPage = null, isStopped = () => false) {
  if (!aiKey()) throw new Error('Add a Claude or OpenAI key first, in AI settings.');
  const n = cfg('styleComments'), me = String(feed.me() || '');
  let myName = feed.myName();
  if (!myName) { try { myName = ((await sx(`__SD.whoAmI(${JSON.stringify(me)})`, cfg('pageWait') * 1000)) || {}).name || ''; } catch (e) {} }
  const texts = [], seen = new Set();
  let read = 0, checked = 0, opened = 0;
  const fresh = [];   // found since the last report: their words and emojis float up in the pop-up
  const take = (t) => { t = String(t || '').trim(); const k = t.toLowerCase(); if (t && texts.length < n && !seen.has(k)) { seen.add(k); texts.push(t); fresh.push(t); } };
  const isMine = (c) => (c.athleteId && me && String(c.athleteId) === me) || nameMatches(c.name, myName);
  const stop = () => isClosed() || isStopped() || texts.length >= n;
  const say = (what) => progress({ text: what, found: texts.length, wanted: n, items: styleWords(fresh.splice(0)) });
  for (const h of await load('sent-comments', [])) take(h && h.text);
  for (const a of feed.all()) (a.cmts || []).filter(isMine).forEach(c => take(c.text));
  const apiCount = new Map(), pageDone = new Set();
  let oldest = null, fromData = 0, fromPages = 0;
  startLog(`Learn my style: looking for ${n} comments by ${myName || 'you'} (${me}); ${texts.length} already from the digest and the feed`);
  await say(texts.length ? 'Found some in the digest and your feed' : 'Looking through your feed');
  for (let round = 0; round < 8 && !stop(); round++) {
    // every friend's activity: Strava's feed doesn't always say how many comments one has
    const cands = feed.all().filter(a => a.athleteId !== me);
    cands.forEach(a => { if (a.ts && (!oldest || a.ts < oldest)) oldest = a.ts; });
    const quick = cands.filter(a => !apiCount.has(a.id));
    for (let i = 0; i < quick.length && !stop(); i += 8) {
      const ids = quick.slice(i, i + 8).map(a => a.id);
      await say(`Reading comments on ${checked + ids.length} activities`);
      let got = {};
      try { got = (await sx(`__SD.commentsMany(${JSON.stringify(ids)}, 4)`, cfg('detailsWait') * 2000)) || {}; } catch (e) { console.warn('Style: ' + e.message); }
      for (const id of ids) { const list = got[id] || []; apiCount.set(id, list.length); checked++; read += list.length; const before = texts.length; list.filter(isMine).forEach(c => take(c.text)); fromData += texts.length - before; }
    }
    if (readPage) {
      // open every page the data didn't fully cover: known comments first, then friends you gave kudos to, newest first
      const covered = (a) => (apiCount.get(a.id) || 0) > 0 && (apiCount.get(a.id) || 0) >= (a.comments || 0);
      const slow = cands.filter(a => !pageDone.has(a.id) && !covered(a))
        .sort((x, y) => ((y.comments || 0) > 0) - ((x.comments || 0) > 0) || (y.hasKudoed ? 1 : 0) - (x.hasKudoed ? 1 : 0) || (y.ts || 0) - (x.ts || 0));
      for (let i = 0; i < slow.length && !stop() && opened < 300; i++) {
        pageDone.add(slow[i].id); opened++;
        await say(`Opening activity ${i + 1} of ${slow.length}`);
        try { const got = await readPage(slow[i].id, me, myName), before = texts.length; got.forEach(take); fromPages += texts.length - before; read += got.length; }
        catch (e) { console.warn('Style page: ' + e.message); }
        if (opened % 25 === 0) startLog(`Learn my style: ${opened} pages opened, ${texts.length} of ${n} found`);
      }
    }
    if (stop()) break;
    const before = feed.scan().position || Date.now();
    await say('Reading older posts');
    await feed.readBackTo(before - 7 * 864e5, async () => {}, isClosed);
    if ((feed.scan().position || before) >= before) break;
  }
  startLog(`Learn my style: found ${texts.length} of ${n} (${fromData} from Strava's data, ${fromPages} from ${opened} pages opened, ${checked} activities checked, back to ${oldest ? new Date(oldest).toISOString().slice(0, 10) : 'today'})${isStopped() ? ', stopped' : ''}`);
  if (isClosed()) throw new Error('Stopped.');
  const who = myName ? ` (looking for ${myName})` : '';
  if (texts.length < 3) throw new Error(read || opened
    ? `Read ${read} comments and opened ${opened} activities, but found only ${texts.length} of yours${who}. Comment a few more times, then try again.`
    : `Found only ${texts.length} of your comments and couldn\u2019t read others from Strava. Comment a few more times, then try again.`);
  await progress({ text: `Studying all ${texts.length} of your comments…`, found: texts.length, wanted: n, items: styleWords(fresh.splice(0)), studying: true });
  const out = await aiCall(STYLE_PROMPT, JSON.stringify({ comments: texts }), 1200, 'style');
  const prof = String(out || '').replace(/^```\w*\n?|```$/g, '').trim().slice(0, 2000);
  if (!prof) throw new Error('The AI sent back nothing. Try again.');
  settings.styleProfile = prof;
  settings.styleMeta = { at: Date.now(), count: texts.length, wanted: n, read, scanned: checked, opened, oldest, stopped: isStopped() };
  saveSettings();
}

// Everything read from the feed so far, newest first. Older days continue from where the last read stopped.
function makeFeed(sx, me, first) {
  let st;
  const reset = () => { st = { items: new Map(), mine: new Map(), next: null, position: null, oldest: null, done: false, stop: '', pages: 0, entries: 0, seenFirst: new Set(), raws: [] }; };
  const absorb = (r) => {
    st.pages++; st.entries += r.entryCount || 0;
    if (r.raw) st.raws.push(r.raw);
    if (r.firstId != null && st.seenFirst.has(r.firstId)) { st.done = true; st.stop = 'Strava returned the same page again'; return; }
    if (r.firstId != null) st.seenFirst.add(r.firstId);
    for (const a of r.items) {
      if (!a.id || a.id === 'undefined') continue;
      if (a.athleteId === me) { derive(a); st.mine.set(a.id, a); }   // your own: for the strip on top
      if (a.athleteId === me) continue;   // never in the feed: no kudos to yourself (Strava answers 403), no comment ideas for yourself
      derive(a);
      st.items.set(a.id, a);
      if (a.ts && (st.oldest == null || a.ts < st.oldest)) st.oldest = a.ts;
    }
    if (r.next && !isNaN(+r.next.before)) { const b = +r.next.before; st.position = b > 1e12 ? b : b * 1000; }
    st.next = r.next || null;
    if (!st.next) { st.done = true; st.stop = 'Strava has no older pages'; }
  };
  reset(); absorb(first);

  return {
    covers: (dayStart) => st.done || (st.position != null && st.position < dayStart - MARGIN),
    async readBackTo(dayStart, status, cancelled, onCount) {
      const limit = st.pages + cfg('maxPages') + cfg('extraPagesPerDay') * 3;
      while (!this.covers(dayStart) && st.pages < limit) {
        if (cancelled()) return;
        await status(`Reading feed${st.position ? `, back to ${dayLabel(st.position)}` : ''}`);
        const r = await sx(`__SD.page(${JSON.stringify(me)}, ${JSON.stringify(st.next.before)}, ${JSON.stringify(st.next.cursor)}, 0, 1e15, ${DIGEST.DEBUG_DUMP})`, cfg('pageWait') * 1000);
        absorb(r);
        if (onCount) await onCount(st.entries);
      }
      if (!this.covers(dayStart)) st.stop = 'page limit reached';
      if (DIGEST.DEBUG_DUMP) dump(st.raws);
    },
    async restart(status) {
      await status('Refreshing');
      const r = await sx(`__SD.page(${JSON.stringify(me)}, null, null, 0, 1e15, ${DIGEST.DEBUG_DUMP})`, cfg('pageWait') * 1000);
      reset(); absorb(r);
    },
    day: (from, to) => [...st.items.values()].filter(a => a.ts != null && a.ts >= from && a.ts < to),
    get: (id) => st.items.get(id),
    mine: (from, to) => [...st.mine.values()].filter(a => a.ts != null && a.ts >= from && a.ts < to).sort((x, y) => y.ts - x.ts),
    mineGet: (id) => st.mine.get(id),
    all: () => [...st.items.values(), ...[...st.mine.values()].filter(a => !st.items.has(a.id))].sort((x, y) => (y.ts || 0) - (x.ts || 0)),
    me: () => me,
    myName: () => { for (const a of st.mine.values()) if (a.athleteName) return a.athleteName; return ''; },
    update: (id, fn) => { const a = st.items.get(id); if (a) fn(a); },
    scan: () => ({ pages: st.pages, entries: st.entries, position: st.position, oldest: st.oldest, stop: st.stop || 'reached the day before' }),
  };
}

// ─────────────── settings (⚙︎ in the header) ───────────────
// The CONFIG block above holds the defaults; anything changed in Settings is saved in the iOS Keychain
// and applied on top of it at start, so updates never wipe your choices.

// ---------- storage ----------
// Stability patterns (app-blueprints · stability-patterns 1.0.0): iCloud only when this script itself lives in iCloud Drive.
// On a phone that isn't signed in to iCloud, the first call on Scriptable's iCloud manager ends the script
// ("iCloud is not supported"), and a try/catch doesn't reliably stop it: so there, iCloud is never touched.
const ICLOUD_OK = (() => { try { return /\/Mobile Documents\//.test(module.filename); } catch (e) { return false; } })();
function icloudFm() {   // the iCloud manager, or null on a phone without iCloud
  if (!ICLOUD_OK) return null;
  try { const ic = FileManager.iCloud(); ic.documentsDirectory(); return ic; } catch (e) { return null; }
}
const scriptFm = (path) => (/\/Mobile Documents\//.test(path) && icloudFm()) || FileManager.local();   // where the running script lives (updates)
const fm = icloudFm() || FileManager.local();   // storage: iCloud Drive, or the phone
const DIR = fm.joinPath(fm.documentsDirectory(), APP);
if (!fm.fileExists(DIR)) fm.createDirectory(DIR, true);
const P = n => fm.joinPath(DIR, n + ".json");
// A short start-up log on the phone (local, not iCloud): Settings › Updates › Start-up log, and on screen if opening stalls.
const LOG_PATH = FileManager.local().joinPath(FileManager.local().documentsDirectory(), APP_ID + "-startup.log");
function startLog(msg) {
  try {
    const lfm = FileManager.local(), line = new Date().toISOString().slice(11, 19) + "  " + msg;
    const old = lfm.fileExists(LOG_PATH) ? lfm.readString(LOG_PATH).split("\n").slice(-60) : [];
    lfm.writeString(LOG_PATH, old.concat(line).join("\n"));
  } catch (e) {}
}
const loadIssues = [];    // files that didn't arrive (iCloud too slow, or unreadable): never written this run
// ── People: when each last got an emoji comment from you, and who is left out of emojis or of kudos too ──
// Kept on this iPhone (people.json). Emoji comments you wrote in the Strava app count as well, once the feed shows them.
const PERSON_RULES = ['', 'emoji', 'all'];
const personRule = (id) => (peopleNotes[id] || {}).rule || '';
const onlyEmoji = (t) => { t = String(t || '').trim(); return !!t && !!t.match(EMOJI_RX) && !t.replace(EMOJI_RX, '').replace(/[\p{P}\p{Z}\s\uFE0E\uFE0F\u200D]/gu, ''); };   // “🔥🔥!” counts too
function savePeople() {
  const old = Date.now() - 90 * 864e5;
  for (const k of Object.keys(peopleNotes)) { const n = peopleNotes[k]; if (!n || typeof n !== 'object' || (!n.rule && (n.at || 0) < old)) delete peopleNotes[k]; }
  return write('people', peopleNotes);
}
function noteEmoji(a, text, at) {   // true when it's newer than what was known
  const id = String(personKey(a)), n = peopleNotes[id] || {};
  if (!at || (n.at || 0) >= at) return false;
  peopleNotes[id] = Object.assign(n, { name: a.athleteName || n.name || '', at, text: emojiOnly(text, 6) });
  return true;
}
// Your own emoji comments in the feed that was read. The feed brings few comments, if any: lookForEmojis() reads the rest.
function notesFromFeed(feed, myName = '') {
  const me = String(feed.me() || ''), mine = feed.myName() || myName; let changed = false;
  for (const a of feed.all()) {
    if (String(a.athleteId || '') === me) continue;
    for (const c of a.cmts || []) if (((c.athleteId && me && String(c.athleteId) === me) || (mine && nameMatches(c.name, mine))) && onlyEmoji(c.text)) changed = noteEmoji(a, c.text, Math.min(Date.now(), c.at || a.ts || a.start || 0)) || changed;
  }
  if (changed) savePeople();
  return changed;
}
// Whole days on the calendar since a moment: yesterday evening is 1, whatever the hour
const daysSince = (at) => at ? Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5)) : null;
// The mark on a person: short for the Tiny 💬, long for the button. The page has the same two (emoMark).
function emojiMark(id) {
  const n = peopleNotes[id] || {}, d = daysSince(n.at);
  if (n.rule === 'all') return { short: '🚫', long: '🚫 Left out' };
  if (n.rule === 'emoji') return { short: '🚫', long: '😀 Off' };
  return d === null ? { short: '', long: '😀 None yet' } : { short: `😀${d}d`, long: `😀 ${d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'}` };
}
const leftOut = () => Object.keys(peopleNotes).filter(id => personRule(id)).map(id => ({ id, name: peopleNotes[id].name || 'Someone', rule: personRule(id) })).sort((x, y) => x.name.localeCompare(y.name));

// ── 🔔 Notifications: what Strava's own bell lists, kept here so the list goes further back than Strava's ──
const NOTES_KEEP = 400;
let notes = null;        // read on the first tap: [{ id, cat, parts: [{ t, b }], icon, link, at, when, unread }], newest first
let bellNew = 0, bellAt = 0;   // the number on the 🔔, and when Strava was last asked
// Strava's category and link, as the groups in the sheet
function noteKind(cat, link) {
  const c = String(cat || '').toLowerCase(), l = String(link || '');
  if (/reaction|comment[-_ ]?like|liked[-_ ]?comment/.test(c)) return 'likes';
  if (/comment|mention/.test(c)) return 'comments';
  if (/kudo/.test(c)) return 'kudos';
  if (/follow|friend/.test(c)) return 'follows';
  if (/#comments\b/.test(l)) return 'comments';
  if (/#kudos\b/.test(l)) return 'kudos';
  return /^\/athletes\/\d+\/?$/.test(l) ? 'follows' : 'other';
}
// “Today at 9:05 AM”, “Yesterday at …”, “Dec 1, 2026 at 3:08 PM”, or an ISO date; null when it reads differently (it's then shown as it came)
function noteTime(txt, now = new Date()) {
  const t = String(txt || '').trim(); if (!t) return null;
  if (/^\d{4}-\d\d-\d\dT/.test(t)) { const v = Date.parse(t); return isNaN(v) ? null : v; }
  const m = /^(.*?)\s+at\s+(\d{1,2}):(\d\d)\s*([AP]M)?$/i.exec(t); if (!m) return null;
  let h = +m[2]; if (m[4]) h = h % 12 + (/p/i.test(m[4]) ? 12 : 0);
  let d;
  if (/^today$/i.test(m[1])) d = new Date(now);
  else if (/^yesterday$/i.test(m[1])) { d = new Date(now); d.setDate(d.getDate() - 1); }
  else {
    let x = /^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2})(?:,? (\d{4}))?$/.exec(m[1]);   // Dec 30, 2026
    if (!x) { x = /^(\d{1,2}) ([A-Z][a-z]{2})[a-z]*\.?(?:,? (\d{4}))?$/.exec(m[1]); if (x) x = [x[0], x[2], x[1], x[3]]; }   // 30 December 2026
    if (!x) return null;
    const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(x[1]); if (mo < 0) return null;
    d = new Date(x[3] ? +x[3] : now.getFullYear(), mo, +x[2]);
    if (!x[3] && +d > +now + 864e5) d.setFullYear(d.getFullYear() - 1);
  }
  d.setHours(h, +m[3], 0, 0);
  return +d;
}
// Strava's list on top of what was kept. The same one keeps its first time; Strava's word on read or not wins.
function mergeNotes(kept, fresh) {
  const by = new Map(kept.map(n => [n.id, Object.assign({}, n, { unread: false })])), order = fresh.map(n => n.id);
  for (const n of fresh) { const was = by.get(n.id); by.set(n.id, Object.assign({}, n, { at: (was && was.at) || n.at })); }
  const first = order.map(id => by.get(id)), rest = [...by.values()].filter(n => !order.includes(n.id));
  // without a readable time, one keeps its place in Strava's order
  let last = Date.now(); first.forEach(n => { if (n.at) last = n.at; else n.near = last; });
  return first.concat(rest).sort((x, y) => (y.at || y.near || 0) - (x.at || x.near || 0)).slice(0, NOTES_KEEP);
}
async function loadNotes() {
  if (notes) return;
  const list = await load('notifications', []);
  notes = (Array.isArray(list) ? list : []).filter(n => n && n.id && Array.isArray(n.parts));
}
const saveNotes = () => !loadIssues.includes('notifications') && write('notifications', notes);

const loadRepaired = [];  // files that arrived damaged: kept aside as <name>.broken-<time>.json, then started fresh
async function load(n, def, waitMs = 10000) {
  const p = P(n);
  if (!fm.fileExists(p)) return def;
  let txt;
  try {
    if (fm.isFileStoredIniCloud(p) && !fm.isFileDownloaded(p)) {
      // iCloud can take a long time (or forever, offline): never let start-up hang on it
      await Promise.race([fm.downloadFileFromiCloud(p), new Promise(r => Timer.schedule(waitMs, false, r))]);
      if (!fm.isFileDownloaded(p)) { loadIssues.push(n); startLog(`iCloud didn't deliver ${n}.json in ${waitMs / 1000} s`); return def; }
    }
    txt = fm.readString(p);
  } catch (e) { loadIssues.push(n); startLog(`Couldn't read ${n}.json: ${e}`); return def; }   // not read: never saved over
  try { return JSON.parse(txt); }
  catch (e) { keepBroken(fm, p, n, txt); return def; }
}
// It arrived but is damaged: keep a copy next to it, then start this file fresh so saving can carry on (safe-startup 1.1.0).
// Without this, one damaged file stopped the app from ever saving again. The widget reads the data on every refresh
// and never saves, so a copy that's already there is not made again. The parse error isn't logged: it can quote the file.
function keepBroken(fm, p, n, txt) {
  try {
    const base = p.replace(/\.json$/, ""), dir = p.slice(0, p.lastIndexOf("/")), pre = base.slice(dir.length + 1) + ".broken-";
    let kept = false;
    try { kept = fm.listContents(dir).some(f => f.startsWith(pre) && fm.readString(fm.joinPath(dir, f)) === txt); } catch (_) {}
    if (!kept) fm.writeString(base + ".broken-" + Date.now() + ".json", txt);
    if (!loadRepaired.includes(n)) loadRepaired.push(n);
    startLog(`${n}.json was damaged (not valid JSON); ${kept ? "a copy was already kept" : "kept a copy"} and started it fresh`);
  } catch (e) { loadIssues.push(n); startLog(`${n}.json was damaged and couldn't be copied aside`); }   // no copy, no overwrite
}
// Data files are only written once they were read, so a slow start can never save an empty list over them.
// settingsOk is set by loadSettings() (settings that were never read are never saved over).
let settingsOk = false, dataLoaded = false;
const write = (n, v) => {
  if (n === "settings" ? !settingsOk : (["sent-comments", "people", "emoji-seen", "notifications"].includes(n) && !dataLoaded)) return false;
  try { fm.writeString(P(n), JSON.stringify(v)); return true; } catch (e) { console.warn("Couldn't save " + n + ": " + e); return false; }
};
// Data is read in loadData(): the app shows its first screen before reading it, because iCloud can be slow.
// The feed itself comes from Strava; the AI settings and usage are small local files (ai-configuration), read as before.
let sentComments = [];   // comments you posted through the digest, newest first: the surest examples of your style
let emojiSeen = {};      // { deep: the day the last days were looked through, ids: { activity: when its comments were read } }
let peopleNotes = {};    // by athlete: { name, at, text (your last emoji comment), rule ('' | 'emoji' | 'all': what they're left out of) }
async function loadData() {
  loadIssues.length = 0;   // loadRepaired is kept, so a damaged settings.json (read before this) still gets its toast
  sentComments = await load("sent-comments", []);
  if (!Array.isArray(sentComments)) sentComments = [];
  emojiSeen = await load("emoji-seen", {});
  if (!emojiSeen || typeof emojiSeen !== 'object' || Array.isArray(emojiSeen)) emojiSeen = {};
  peopleNotes = await load("people", {});
  if (!peopleNotes || typeof peopleNotes !== 'object' || Array.isArray(peopleNotes)) peopleNotes = {};
  dataLoaded = loadIssues.length === 0;   // anything missing: show what we have, save nothing over it
}

// Defaults first, saved choices on top (loadSettings, at the entry point, before any branch).
const settings = {
  enrich: true, widgetNames: true,
  checkUpdates: true,   // offer new versions from GitHub (asks again 2 days after "Later")
  theme: "auto", density: "comfortable", font: "sans", textSize: 1,
  aiLang: DIGEST.AI.LANGUAGES[0][1], aiMode: DIGEST.AI.MODES[0].key,   // remembered picks, also set in the composer
  comicStyle: "pop",   // 💥 Comic: ai (✨ Drawn by AI), pop, cool or paper (old paper); the last look picked
  comicWishes: "",     // ✨ Drawn by AI: your wishes for the comic's story, on top of the story instructions (the last ones written)
  storyLang: "",   // The day's story: '' follows the comment language; also picked in the story sheet
  commentRules: DEFAULT_COMMENT_RULES,   // instructions for every AI comment
  storyRules: DEFAULT_STORY_RULES,       // instructions for the day's story
  postRules: DEFAULT_POST_RULES,         // ✍️ Posting assistant: titles and descriptions for your own activities
  overlayRules: DEFAULT_OVERLAY_RULES,   // ✍️ Posting assistant: how your stats go on a photo
  styleProfile: "", styleMeta: null,     // written by "Learn my style" from your own comments
  shareUsage: false, usageAsked: false,  // anonymous usage counts: off until the person agrees
  cfg: {},
};
const saveSettings = () => write("settings", settings);

// ── Anonymous usage counts (opt-in), sent to PostHog's US cloud (app-blueprints · usage-analytics) ──
// Nothing is sent until KEY is filled in AND the person agrees. Each event carries a random install ID
// (made on this iPhone, not linked to Strava), the app version and counts: never names, athlete IDs,
// comments, photos, descriptions or anything from the feed. Events are anonymous (no person profiles).
// The key is PostHog's project key, made to sit in public apps: it can only add events.
// HOST must be the region the project lives in: PostHog's other region answers "accepted" and then drops the events.
const USAGE = { HOST: 'https://us.i.posthog.com', KEY: 'phc_yAi2PxJCRioWEKLF3uockdCf3QvyQdNABivwqpE4NCWR' };   // the shared project (blueprint Step 0)
const KC_INSTALL = 'strava-digest-install-id';
let usageQueue = [], usageTimer = null;
const usageAvailable = () => !!USAGE.KEY;
const usageOn = () => usageAvailable() && !!settings.shareUsage;
function installId() {
  if (Keychain.contains(KC_INSTALL)) return Keychain.get(KC_INSTALL);
  const id = UUID.string().toLowerCase();
  Keychain.set(KC_INSTALL, id);
  return id;
}
function track(event, props = {}) {
  if (!usageOn()) return;
  try {
    usageQueue.push({ event, timestamp: new Date().toISOString(),
      properties: Object.assign({ distinct_id: installId(), $process_person_profile: false, app: APP_ID, app_version: VERSION, $lib: APP_ID }, props) });
    if (usageQueue.length >= 25) flushUsage();
    else if (!usageTimer) usageTimer = Timer.schedule(3000, false, () => { usageTimer = null; flushUsage(); });
  } catch (e) {}
}
let usageLast = null;   // { at, events, ok, status, host, error }: shown in Settings › Privacy
async function postUsage(host, batch) {
  const r = new Request(host + '/batch/');
  r.method = 'POST'; r.timeoutInterval = 10; r.headers = { 'Content-Type': 'application/json' };
  r.body = JSON.stringify({ api_key: USAGE.KEY, batch });
  let body = '';
  try { body = await r.loadString(); } catch (e) { return { ok: false, status: 0, host, error: String(e.message || e) }; }
  const status = (r.response && r.response.statusCode) || 0;
  return { ok: status >= 200 && status < 300, status, host, error: status >= 200 && status < 300 ? '' : String(body || '').slice(0, 200) };
}
// Sends what's queued in one request. Never slows the app; if it fails, those counts are gone (and the log says why).
async function flushUsage() {
  if (!usageQueue.length) return usageLast;
  if (!usageOn()) { usageQueue = []; return usageLast; }
  const batch = usageQueue.splice(0, usageQueue.length);
  // always the project's own region (1.23.1 could remember the other one, which accepts and then drops the events)
  if (settings.usageHost) { delete settings.usageHost; saveSettings(); }
  const res = await postUsage(USAGE.HOST, batch);
  usageLast = Object.assign({ at: Date.now(), events: batch.length }, res);
  try { startLog(`usage: ${batch.length} event${batch.length === 1 ? '' : 's'} → ${res.ok ? 'sent to ' + res.host.replace('https://', '') : 'not sent: ' + (res.status ? 'HTTP ' + res.status + ' ' : '') + res.error}`); } catch (e) {}
  return usageLast;
}
function usageStatus() {
  const u = usageLast;
  if (!u) return '';
  const t = new Date(u.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return u.ok ? `Last sent ${t}: ${u.events} event${u.events === 1 ? '' : 's'}, accepted (${u.host.replace('https://', '')})`
              : `Last try ${t} failed: ${u.status ? 'HTTP ' + u.status + ' ' : ''}${u.error}`;
}
function setUsage(on) {
  settings.shareUsage = !!on; settings.usageAsked = true; saveSettings();
  if (on) track('usage_opt_in');
  else { usageQueue = []; if (Keychain.contains(KC_INSTALL)) Keychain.remove(KC_INSTALL); }   // a fresh ID if switched on again
}

// Every key the page may change, with its check and what closing Settings must then do.
const SET_KEYS = {
  enrich: ["bool", "reload"], widgetNames: ["bool", ""], checkUpdates: ["bool", ""],
  theme: [v => v === "auto" || !!PALETTES[v], ""], density: [v => ["comfortable", "compact", "tiny"].includes(v), "render"],
  font: [v => ["sans", "serif"].includes(v), ""], textSize: [v => [0.92, 1, 1.12, 1.25].includes(+v), ""],
  aiLang: [v => DIGEST.AI.LANGUAGES.some(l => l[1] === v), "render"], aiMode: [v => DIGEST.AI.MODES.some(m => m.key === v), "render"],
  commentRules: ["rules", ""], storyRules: ["rules", ""], postRules: ["rules", ""], overlayRules: ["rules", ""], shareUsage: ["bool", ""],
  storyLang: [v => v === "" || DIGEST.AI.LANGUAGES.some(l => l[1] === v), "render"],
  comicStyle: [v => ["pop", "cool", "paper", "ai"].includes(v), ""], comicWishes: ["rules", ""],
};
// The language The day's story is written in: its own pick, else the comment language.
const storyLanguage = () => settings.storyLang || settings.aiLang;
// Returns the effect ('', 'render', 'reload'), or null when the key or value isn't allowed.
function setSetting(k, v) {
  const s = SET_KEYS[k];
  if (!s) return null;
  if (s[0] === "bool") v = v === true || v === "true";
  else if (s[0] === "text") v = cleanPrompt(v);
  else if (s[0] === "rules") v = String(v == null ? "" : v).replace(/\r\n?/g, "\n").slice(0, 4000).trim();
  else if (!s[0](v)) return null;
  if (k === "textSize") v = +v;
  settings[k] = v;
  return s[1];
}

async function loadSettings() {
  const saved = await load("settings", null);
  settingsOk = !loadIssues.includes("settings");   // settings that were never read are never saved over
  if (saved) Object.assign(settings, saved);
  else if (settingsOk) {   // first run of 1.10: move the choices 1.9.x kept in the Keychain into settings.json
    try {
      if (Keychain.contains(KC_SETTINGS_OLD)) {
        const o = JSON.parse(Keychain.get(KC_SETTINGS_OLD));
        LEGACY_AI_MODEL = o.aiModel || null;
        for (const k of ["enrich", "widgetNames", "checkUpdates"]) if (k in o) settings[k] = !!o[k];
        if (/^\d+$/.test(String(o.athleteId || "").trim())) settings.cfg.athleteId = String(o.athleteId).trim();
      }
    } catch (e) {}
    for (const [k, kc] of [["aiLang", KC_AI_LANG], ["aiMode", KC_AI_MODE]]) if (Keychain.contains(kc)) settings[k] = Keychain.get(kc);
    if (saveSettings()) for (const kc of [KC_SETTINGS_OLD, KC_AI_LANG, KC_AI_MODE, KC_AI_CUSTOM]) if (Keychain.contains(kc)) Keychain.remove(kc);
  }
  // 1.26.0: untouched default instructions move to the new default, which writes in the activity title's language
  if (saved && String(settings.commentRules || '').trim() === LEGACY_COMMENT_RULES.trim()) { settings.commentRules = DEFAULT_COMMENT_RULES; settings.aiLang = 'Auto'; }
  // 1.26.1: the 1.26.0 text box still stopped at 2,000 characters, so the new default could be saved cut off: make it whole again
  { const norm = (t) => String(t || '').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();   // pasted text may differ in quotes and spaces
    const r = norm(settings.commentRules), full = norm(DEFAULT_COMMENT_RULES);
    if (saved && r.length >= 500 && r.length < full.length && full.startsWith(r)) settings.commentRules = DEFAULT_COMMENT_RULES; }
  if (saved && String(settings.overlayRules || '').trim() === OLD_OVERLAY_RULES.trim()) settings.overlayRules = DEFAULT_OVERLAY_RULES;
  // 1.44.1: untouched comment instructions move to the new default (higher climbing noticed, no made-up marathons for walks)
  if (saved && String(settings.commentRules || '').trim() === PREV_COMMENT_RULES.trim()) settings.commentRules = DEFAULT_COMMENT_RULES;
  // A stale or hand-edited file can't break the app: anything invalid falls back to its default.
  const d = { theme: "auto", density: "comfortable", font: "sans", textSize: 1, aiLang: DIGEST.AI.LANGUAGES[0][1], aiMode: DIGEST.AI.MODES[0].key, storyLang: "" };
  for (const k of Object.keys(d)) if (setSetting(k, settings[k]) === null) settings[k] = d[k];
  settings.cfg = settings.cfg && typeof settings.cfg === "object" ? settings.cfg : {};
}
const KC_SETTINGS_OLD = 'strava-digest-settings';
let LEGACY_AI_MODEL = null;   // the OpenAI model 1.8.x kept with the settings; handed to aiMigrate once

// Everything tunable lives here; the Settings screen edits these (stored in settings.cfg, defaults below).
const CONFIG = [
  ["Reading the feed", [
    { k: "maxPages", label: "Feed pages read for today", help: "About 20 posts each; more finds late posts but takes longer", unit: "pages", def: 15, min: 5, max: 40, step: 1 },
    { k: "extraPagesPerDay", label: "Extra pages per earlier day", help: "Added for each day further back", unit: "pages", def: 10, min: 0, max: 30, step: 1 },
    { k: "enrichConcurrency", label: "Activities opened at once for details", help: "Higher fills in heart rate and PRs faster but is heavier on the network", unit: "", def: 4, min: 1, max: 8, step: 1 },
    { k: "pageWait", label: "Time limit per feed page", help: "Also used for kudos and comments", unit: "s", def: 20, min: 10, max: 60, step: 5 },
    { k: "detailsWait", label: "Time limit per activity page", unit: "s", def: 30, min: 10, max: 60, step: 5 },
  ]],
  ["Digest", [
    { k: "longRun", label: "🏃 Highlight runs from", help: "The distance of a run this long or longer stands out. 0 turns it off", unit: "km", def: 10, min: 0, max: 100, step: 1 },
    { k: "daysInPicker", label: "Days in the header", help: "Today, yesterday and further back", unit: "days", def: 2, min: 1, max: 7, step: 1 },
  ]],
  ["Comments", [
    { k: "styleComments", label: "Comments read to learn your style", help: "Your latest comments on Strava", unit: "comments", def: 20, min: 5, max: 50, step: 5 },
    { k: "suggestions", label: "✨ Comment ideas per tap", unit: "", def: 3, min: 1, max: 5, step: 1 },
    { k: "emojiShare", label: "😀 Emoji comments go to", help: "A random share of the people waiting for your kudos", unit: "%", def: 50, min: 10, max: 100, step: 10 },
    { k: "emojiWait", label: "😀 Days between emoji comments", help: "The same person isn't picked again sooner. 0 is no limit. Also the 🕓 button in the emoji sheet", unit: "days", def: 2, min: 0, max: 14, step: 1 },
  ]],
  ["Widget", [
    { k: "widgetRefreshMin", label: "Ask iOS to refresh every", help: "iOS decides the exact timing", unit: "min", def: 15, min: 15, max: 120, step: 15 },
    { k: "widgetStaleMin", label: "Mark the widget as out of date after", help: "Older data shows \"Updated …\" in amber", unit: "min", def: 720, min: 60, max: 2880, step: 60 },
  ]],
  ["Account", [
    { k: "athleteId", label: "Strava athlete ID", help: "The number from strava.com/athletes/<ID>. Leave empty to detect it. Applies next time you open the digest.", type: "text", def: "", pattern: "^\\d*$", bad: "The athlete ID is the number from strava.com/athletes/<ID>." },
  ]],
];
const CFG_FLAT = CONFIG.flatMap(([, items]) => items);
const cfgDef = k => CFG_FLAT.find(x => x.k === k);
const cfg = k => { const v = settings.cfg && settings.cfg[k]; return v === undefined ? cfgDef(k).def : v; };
// Validates and stores one tunable; returns an error message only for a text value that doesn't match its pattern.
function setCfg(k, v) {
  const d = cfgDef(k);
  if (!d) return "Unknown setting";
  settings.cfg = settings.cfg || {};
  if (v === null) { delete settings.cfg[k]; return ""; }   // Reset
  if (d.type === "text") { v = String(v || "").trim(); if (d.pattern && !new RegExp(d.pattern).test(v)) return d.bad || "That value isn't valid."; if (!v) v = d.def; }
  else if (d.type === "lines") { v = String(Array.isArray(v) ? v.join("\n") : v || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, 20); if (!v.length) v = d.def; }
  else {
    v = Number(String(v).replace(",", "."));   // accept a decimal comma
    if (!isFinite(v)) v = d.def;
    v = Math.min(d.max, Math.max(d.min, v));
    v = d.step < 1 ? Math.round(v / d.step) * d.step : Math.round(v);
    v = Number(v.toFixed(2));
  }
  if (JSON.stringify(v) === JSON.stringify(d.def)) delete settings.cfg[k]; else settings.cfg[k] = v;   // store only what differs
  return "";
}
const athleteId = () => /^\d+$/.test(String(cfg("athleteId"))) ? String(cfg("athleteId")) : null;

// Six palettes on the shared colour tokens. Strava orange is the accent in all of them; hr (heart rate) is this app's own extra colour.
const PALETTES = {
  ink:      { paper: "#f2f1ee", sheet: "#ffffff", ink: "#17171a", ink2: "#3a3a40", muted: "#6d6c72", rule: "#e3e1dc", signal: "#fc4c02", signalWash: "#ffe7dc", amber: "#9a6200", amberWash: "#fdf0d2", danger: "#c42b2b", hr: "#c92a5c", scheme: "light" },
  sepia:    { paper: "#f3ead6", sheet: "#fbf5e6", ink: "#2a1f14", ink2: "#4b3b2a", muted: "#73604a", rule: "#e1d3b5", signal: "#e8470a", signalWash: "#f8dcc8", amber: "#8a5a06", amberWash: "#f6e5bf", danger: "#9f1239", hr: "#b0294f", scheme: "light" },
  mint:     { paper: "#f1f6f3", sheet: "#ffffff", ink: "#0d2318", ink2: "#2c4a3b", muted: "#556d60", rule: "#d3e2d9", signal: "#f04a06", signalWash: "#fde3d6", amber: "#9a6200", amberWash: "#fbeed8", danger: "#b91c1c", hr: "#c92a5c", scheme: "light" },
  contrast: { paper: "#ffffff", sheet: "#ffffff", ink: "#000000", ink2: "#111111", muted: "#333333", rule: "#9a9a9a", signal: "#c43c00", signalWash: "#ffe2d3", amber: "#7a4b00", amberWash: "#ffeec2", danger: "#a30000", hr: "#a3123f", scheme: "light" },
  slate:    { paper: "#1c2128", sheet: "#22272e", ink: "#e6edf3", ink2: "#c5ced8", muted: "#9aa5b1", rule: "#373e47", signal: "#fc5c1a", signalWash: "#3a2216", amber: "#e3b341", amberWash: "#3a2f12", danger: "#ff8a7a", hr: "#ff7aa2", scheme: "dark" },
  night:    { paper: "#121214", sheet: "#1c1c20", ink: "#f1f0ee", ink2: "#d4d3d0", muted: "#9b9aa2", rule: "#2c2c31", signal: "#fc4c02", signalWash: "#3a1a0c", amber: "#f3c15c", amberWash: "#3b2d0f", danger: "#ff8f7a", hr: "#ff7aa2", scheme: "dark" },
};
const PALETTE_CSS = Object.entries(PALETTES).map(([k, p]) => `[data-theme=${k}]{--paper:${p.paper};--sheet:${p.sheet};--ink:${p.ink};--ink-2:${p.ink2};--muted:${p.muted};--rule:${p.rule};--signal:${p.signal};--signal-wash:${p.signalWash};--amber:${p.amber};--amber-wash:${p.amberWash};--danger:${p.danger};--hr:${p.hr};color-scheme:${p.scheme}}`).join("\n");

// The look for the first paint, so the page never flashes the default palette (the page keeps Auto live afterwards).
function lookState() {
  return { theme: settings.theme, density: settings.density, font: settings.font, textSize: settings.textSize,
           shown: settings.theme === "auto" ? (Device.isUsingDarkAppearance() ? "night" : "ink") : settings.theme };
}

// What the Settings sheet shows. Keys never go to the page: AI settings has its own sheet.
function settingsState() {
  return {
    settings: Object.fromEntries(Object.keys(SET_KEYS).map(k => [k, settings[k]])),
    cfg: Object.fromEntries(CFG_FLAT.map(d => [d.k, cfg(d.k)])),
    cfgSchema: CONFIG.map(([title, items]) => ({ title, items })),
    palettes: PALETTES, version: VERSION, nativeShell: NATIVE_SHELL, appName: "Daily Digest",
    blueprints: BLUEPRINTS, blueprintAbout: BLUEPRINT_ABOUT,
    hasKey: !!aiKey(), aiStatus: aiStatusLine(),
    langs: DIGEST.AI.LANGUAGES, modes: DIGEST.AI.MODES.map(m => ({ key: m.key, label: m.label })),
    defaultRules: DEFAULT_COMMENT_RULES, defaultStoryRules: DEFAULT_STORY_RULES, defaultPostRules: DEFAULT_POST_RULES, defaultOverlayRules: DEFAULT_OVERLAY_RULES, storyTweaks: STORY_TWEAKS, styleProfile: settings.styleProfile || "", styleMeta: settings.styleMeta || null,
    usageAvailable: usageAvailable(), usageStatus: usageStatus(),
    loginCookie: cookieState(),
    leftOut: leftOut(),
  };
}

// ─────────────── updates ───────────────
// releases.json on GitHub is the source of truth: newest release first, each with exactly
// three "highlights" (icon, title, text) used for the update pitch, plus full change lists.

const KC_UPDATE_SNOOZE = 'strava-digest-update-snooze';

function cmpVer(a, b) {
  const pa = String(a).split('.').map(n => parseInt(n, 10) || 0), pb = String(b).split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}

function updateSnoozed() {
  try { return Keychain.contains(KC_UPDATE_SNOOZE) && Date.now() < +Keychain.get(KC_UPDATE_SNOOZE); } catch (e) { return false; }
}

async function checkForUpdate() {
  if (NATIVE_SHELL) return null;   // Step 8: updates come through the App Store
  if (!settings.checkUpdates || updateSnoozed()) return null;
  try {
    const req = new Request(`${REPO_RAW}releases.json?t=${Date.now()}`);
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (!data || !Array.isArray(data.releases)) return null;
    const newer = data.releases.filter(r => r && r.version && cmpVer(r.version, VERSION) > 0)
      .sort((x, y) => cmpVer(y.version, x.version));
    if (!newer.length) return null;
    // Pitch: the newest release's highlights first, topped up from any other versions the user skipped.
    const highlights = [];
    newer.forEach(r => (r.highlights || []).forEach(h => { if (highlights.length < 3 && h && h.title) highlights.push(h); }));
    return {
      current: VERSION, latest: newer[0].version, title: newer[0].title || '', date: newer[0].date || '',
      skipped: newer.length, highlights, script: data.script || 'Strava Daily Digest.js',
    };
  } catch (e) { console.log('Update check skipped: ' + e); return null; }
}

async function applyUpdate(info) {
  if (NATIVE_SHELL) throw new Error('This app is updated through the App Store.');   // Step 8: never download code
  const req = new Request(`${REPO_RAW}${encodeURI(info.script)}?t=${Date.now()}`);
  req.timeoutInterval = 30;
  const code = await req.loadString();
  const code200 = req.response && req.response.statusCode === 200;
  const m = code && code.match(/const VERSION = '([^']+)'/);
  if (!code200 || !code.includes(`const APP_ID = '${APP_ID}'`) || !m) throw new Error("The download didn't look right. Try again later.");
  if (cmpVer(m[1], VERSION) <= 0) throw new Error('GitHub is still serving the old version. Try again in a few minutes.');
  const path = module.filename;
  let fm = FileManager.local();
  fm = scriptFm(path);   // stability-patterns: iCloud only when the script lives there
  fm.writeString(path, code);
  return m[1];
}

// ─────────────── posting comments ───────────────
// Fast path: replay the exact request Strava's own page used last time (learned once, kept in the Keychain).
// Fallback: open the activity page in a throw-away hidden view, type into Strava's comment box, then free it.

const KC_COMMENT_TPL = 'strava-digest-comment-request';

function learnCommentRequest(req, id, text) {
  if (!req || !req.url || !req.body || text.length < 6) return;
  const forms = [['json', JSON.stringify(text).slice(1, -1)], ['plus', encodeURIComponent(text).replace(/%20/g, '+')], ['form', encodeURIComponent(text)], ['raw', text]];
  for (const [enc, v] of forms) {
    if (!req.body.includes(v)) continue;
    // Mark the security token, the comment text and the activity id; keep everything else exactly as Strava sent it.
    let body = req.body.replace(/(authenticity_token=)[^&]*/, '$1{{CSRF}}').split(v).join('{{TEXT}}');
    const sub = str => str.replace(new RegExp(`(^|[^0-9])${id}(?![0-9])`, 'g'), '$1{{ID}}');
    const tpl = { method: req.method || 'POST', enc, ct: req.ct || '', url: sub(String(req.url)), body: sub(body) };
    if (!tpl.url.includes('{{ID}}') && !tpl.body.includes('{{ID}}')) return;   // can't tell which activity it targets
    Keychain.set(KC_COMMENT_TPL, JSON.stringify(tpl));
    console.log('Learned Strava comment request: ' + tpl.method + ' ' + tpl.url);
    return;
  }
}

// ── Strava's own limit ──
// Too many comments, kudos or likes in a short time and Strava refuses more for a while (HTTP 429), on its website and in
// its app too. The app then stops: no second try, the rest of a batch isn't sent, and for a minute nothing more is asked.
const limited = {};   // kind → when, and what was said
function strainedBy(kind, r) {
  if (!r || !r.limit) return r;
  const mins = r.retry > 0 ? Math.ceil(r.retry / 60) : 0, when = mins ? `in about ${mins < 90 ? mins + (mins === 1 ? ' minute' : ' minutes') : Math.round(mins / 60) + ' hours'}` : 'in an hour or so; it can take up to a day';
  const ats = Object.values(peopleNotes).map(n => n.at || 0), since = (h) => ats.filter(t => t > Date.now() - h * 3600e3).length;
  startLog(`${kind}: Strava said too many (HTTP 429)${r.retry ? ', wait ' + r.retry + ' s' : ''}; people with an emoji comment from you: ${since(1)} in the last hour, ${since(24)} in the last day`);
  limited[kind] = { at: Date.now(), error: `Strava paused your ${kind}: too many in a short time. Try again ${when}.` };
  return { ok: false, limit: true, error: limited[kind].error };
}
async function unlessLimited(kind, ask) {
  const l = limited[kind];
  if (l && Date.now() - l.at < 60e3) return { ok: false, limit: true, error: l.error };
  const r = strainedBy(kind, await ask());
  if (r && r.ok) delete limited[kind];
  return r;
}

async function postComment(sx, id, text) {
  if (Keychain.contains(KC_COMMENT_TPL)) {
    try {
      const tpl = JSON.parse(Keychain.get(KC_COMMENT_TPL));
      const r = await sx(`__SD.commentDirect(${JSON.stringify(tpl)}, ${JSON.stringify(id)}, ${JSON.stringify(text)})`, cfg('pageWait') * 1000);
      if (r.ok || !r.definite) return r;                 // posted, or unclear: never risk a double post
      Keychain.remove(KC_COMMENT_TPL);                    // Strava changed something: relearn below
    } catch (e) { return { ok: false, error: e.message }; }
  }
  let cv = new WebView();
  cv.shouldAllowRequest = req => /^(https?:|about:)/i.test((req && req.url) || '');   // never hand off to the Strava app
  try {
    const cx = makeSx(cv);
    await openStrava(cv, `/activities/${encodeURIComponent(id)}`);
    const r = await cx(`__SD.commentViaUI(${JSON.stringify(text)})`, cfg('detailsWait') * 1000);
    if (r.ok && r.req) learnCommentRequest(r.req, id, text);
    return r;
  } finally {
    try { await cv.loadHTML('<html></html>'); } catch (e) {}  // drop Strava's heavy page right away
    cv = null;
  }
}

// ─────────────── liking a comment on your own activity ───────────────
// Same pattern as posting comments: replay the request Strava's page sent last time,
// otherwise press Strava's own like button on the activity page and learn that request.

const KC_CLIKE_TPL = 'strava-digest-comment-like-request';

function readLikeTemplates() {
  try { return Keychain.contains(KC_CLIKE_TPL) ? JSON.parse(Keychain.get(KC_CLIKE_TPL)) : {}; } catch (e) { return {}; }
}

function learnLikeRequest(req, aid, cid, on) {
  if (!req || !req.url || !cid) return;
  const sub = (x) => String(x || '')
    .replace(new RegExp(`(^|[^0-9])${cid}(?![0-9])`, 'g'), '$1{{CID}}')
    .replace(new RegExp(`(^|[^0-9])${aid}(?![0-9])`, 'g'), '$1{{ID}}');
  const url = sub(req.url), body = req.body ? sub(String(req.body).replace(/(authenticity_token=)[^&]*/, '$1{{CSRF}}')) : '';
  if (!url.includes('{{CID}}') && !body.includes('{{CID}}')) return;   // can't tell which comment it targets
  const all = readLikeTemplates();
  all[on ? 'like' : 'unlike'] = { method: req.method || 'POST', url, body, ct: req.ct || '' };
  Keychain.set(KC_CLIKE_TPL, JSON.stringify(all));
  console.log(`Learned Strava's comment ${on ? 'like' : 'unlike'} request: ${req.method} ${url}`);
}

async function likeComment(sx, aid, cid, text, on) {
  const all = readLikeTemplates(), tpl = all[on ? 'like' : 'unlike'];
  if (tpl && cid) {
    const r = await sx(`__SD.likeDirect(${JSON.stringify(tpl)}, ${JSON.stringify(aid)}, ${JSON.stringify(cid)})`, cfg('pageWait') * 1000);
    if (r.ok || !r.definite) return r;                  // done, or unclear: never risk a double toggle
    delete all[on ? 'like' : 'unlike']; Keychain.set(KC_CLIKE_TPL, JSON.stringify(all));   // Strava changed: relearn
  }
  let cv = new WebView();
  cv.shouldAllowRequest = req => /^(https?:|about:)/i.test((req && req.url) || '');
  try {
    const cx = makeSx(cv);
    await openStrava(cv, `/activities/${encodeURIComponent(aid)}`);
    const r = await cx(`__SD.likeCommentViaUI(${JSON.stringify(text)}, ${!!on})`, cfg('detailsWait') * 1000);
    if (r.ok && r.req) learnLikeRequest(r.req, aid, cid, on);
    return r;
  } finally {
    try { await cv.loadHTML('<html></html>'); } catch (e) {}   // release Strava's heavy page at once
    cv = null;
  }
}

// Strava pushes iPhone browsers to the app; a desktop user agent gets the full website.
const DESKTOP_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

async function openStrava(wv, path) {
  try {
    const req = new Request(STRAVA + path);
    req.headers = { 'User-Agent': DESKTOP_UA };
    await wv.loadRequest(req);
  } catch (e) {
    await wv.loadURL(STRAVA + path);
  }
}

async function authInfo(sx) {
  try { return await sx('__SD.auth()', cfg('pageWait') * 1000); }
  catch (e) { return { loggedIn: false, error: String(e.message || e) }; }
}

// ──────────────────────── data shaping (native) ────────────────────────

const RX = { dist: /dist|atstum/i, time: /time|laik/i, pace: /pace|tempas/i, speed: /speed|greit/i, hr: /heart|bpm|pulsas|\bhr\b/i };

function mergeDetails(a, d) {
  if (!d || d.error) return;
  const real = c => c && !(c.h === 0 && c.m === 0);
  if (!real(a.clock)) a.clock = null;
  if (real(d.clock) && (!a.clock || d.clock.src > a.clock.src)) a.clock = d.clock;
  if (!a.hr && d.hr) a.hr = `${d.hr} bpm` + (d.maxHr ? `, max ${d.maxHr}` : '');
  if (d.prs != null) a.ach.prs = Math.max(a.ach.prs || 0, d.prs);
  if (d.achievements != null) a.ach.total = Math.max(a.ach.total || 0, d.achievements);
  if (d.list && d.list.length && !a.ach.list.length) a.ach.list = d.list;
  if (!a.map && d.map) a.map = d.map;
  if (d.tele && Object.keys(d.tele).length) a.tele = Object.assign({}, a.tele || {}, d.tele);
  if (d.weather) a.weather = Object.assign({}, a.weather || {}, d.weather);
  if (d.weatherText) a.weatherText = d.weatherText;
  if (d.country && !a.country) a.country = d.country;
  if (d.tz && !a.tz) a.tz = d.tz;
  if (d.locationText && !a.location) a.location = d.locationText;
  if (d.pageStats && Object.keys(d.pageStats).length) a.pageStats = d.pageStats;
  if (d.description && d.description.length > (a.description || '').length
      && (!a.description || d.description.startsWith(a.description.replace(/(…|\.\.\.)$/, '').slice(0, 30)))) a.description = d.description;
  if (!a.route && d.poly) { a.poly = d.poly; a.route = routeShape(d.poly); }
  if (d.insights && d.insights.length) a.insights = d.insights;
  if (d.photos && d.photos.length) {
    const byKey = new Map();
    [...a.photos, ...d.photos].filter(photoAlive).forEach(u => { const k = photoKey(u); if (!byKey.has(k)) byKey.set(k, u); });
    a.photos = [...byKey.values()].slice(0, 12);
  }
}

// Google's encoded polyline → [[lat, lng], …]
function decodePolyline(str) {
  const pts = [];
  let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b;
      do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20 && i < str.length);
      const d = (result & 1) ? ~(result >> 1) : (result >> 1);
      if (which === 0) lat += d; else lng += d;
    }
    pts.push([lat / 1e5, lng / 1e5]);
  }
  return pts;
}

// ── Weather where Strava has none: Open-Meteo (free, no key) for the hour and place the activity started ──
// Only the start point rounded to about 1 km and the date leave the phone; one request per place and day.
const WMO = [[0, 'clear'], [1, 'mainly clear'], [2, 'partly cloudy'], [3, 'overcast'], [45, 'fog'], [48, 'fog'], [51, 'light drizzle'], [53, 'drizzle'], [55, 'heavy drizzle'],
  [56, 'freezing drizzle'], [57, 'freezing drizzle'], [61, 'light rain'], [63, 'rain'], [65, 'heavy rain'], [66, 'freezing rain'], [67, 'freezing rain'],
  [71, 'light snow'], [73, 'snow'], [75, 'heavy snow'], [77, 'snow grains'], [80, 'rain showers'], [81, 'rain showers'], [82, 'heavy rain showers'],
  [85, 'snow showers'], [86, 'snow showers'], [95, 'thunderstorm'], [96, 'thunderstorm with hail'], [99, 'thunderstorm with hail']];
const wxDays = new Map();   // "lat,lng,date" → Open-Meteo's hourly answer (a promise, so equal places share one request)
async function fillWeather(list) {
  if (!settings.enrich) return 0;
  let n = 0;
  await Promise.all((list || []).map(async (a) => {
    if (!a || a.weather || a.weatherText || a.wxTried || !a.start || !a.poly) return;
    a.wxTried = true;
    let pt; try { pt = decodePolyline(String(a.poly))[0]; } catch (e) { return; }
    if (!pt || !isFinite(pt[0]) || !isFinite(pt[1])) return;
    const day = new Date(a.start).toISOString().slice(0, 10), key = `${pt[0].toFixed(2)},${pt[1].toFixed(2)},${day}`;
    if (!wxDays.has(key)) wxDays.set(key, (async () => {
      const r = new Request(`https://api.open-meteo.com/v1/forecast?latitude=${pt[0].toFixed(2)}&longitude=${pt[1].toFixed(2)}`
        + `&hourly=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&start_date=${day}&end_date=${day}&timezone=GMT`);
      r.timeoutInterval = 12;
      return r.loadJSON();
    })().catch(e => { console.warn('Weather: ' + e.message); return null; }));
    const j = await wxDays.get(key), h = j && j.hourly;
    if (!h || !Array.isArray(h.time)) return;
    const at = new Date(a.start + 30 * 60000).getUTCHours();   // the hour the activity was mostly in
    const pick = (k, i) => (h[k] || [])[i];
    if (pick('temperature_2m', at) == null) return;
    const rain = Math.max(+pick('precipitation', at) || 0, +pick('precipitation', Math.min(at + 1, 23)) || 0);
    const code = +pick('weather_code', at);
    let cond = (WMO.find(([c]) => c === code) || [0, ''])[1];
    if (rain >= 0.3 && code < 50) cond = 'rain showers';   // wet, though the hour's code says cloudy
    a.weather = { condition: cond, temperature: Math.round(pick('temperature_2m', at) * 10) / 10, apparentTemperature: Math.round(pick('apparent_temperature', at) * 10) / 10,
      precipitation_mm: Math.round(rain * 10) / 10, wind_kmh: Math.round(+pick('wind_speed_10m', at) || 0), source: 'Open-Meteo, the hour it started' };
    n++;
  }));
  return n;
}

// The route as an SVG path in a 600×300 box, north up, kept to scale.
function routeShape(poly) {
  let pts;
  try { pts = decodePolyline(String(poly || '')); } catch (e) { return null; }
  pts = pts.filter(p => isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180);
  if (pts.length < 2) return null;
  if (pts.length > 400) { const step = pts.length / 400; pts = Array.from({ length: 400 }, (_, k) => pts[Math.floor(k * step)]).concat([pts[pts.length - 1]]); }
  const k = Math.cos(pts.reduce((s, p) => s + p[0], 0) / pts.length * Math.PI / 180);
  const xy = pts.map(p => [p[1] * k, -p[0]]);
  const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = 600, H = 300, pad = 26, dx = (maxX - minX) || 1e-9, dy = (maxY - minY) || 1e-9;
  const sc = Math.min((W - 2 * pad) / dx, (H - 2 * pad) / dy);
  const ox = (W - dx * sc) / 2, oy = (H - dy * sc) / 2;
  const P = xy.map(p => [+(ox + (p[0] - minX) * sc).toFixed(1), +(oy + (p[1] - minY) * sc).toFixed(1)]);
  return { d: 'M' + P.map(p => p.join(' ')).join('L'), start: P[0], end: P[P.length - 1] };
}

// The route on the card: Strava's map picture when there is one, otherwise the route drawn from its line.
// If the picture fails to load, the drawn route takes its place.
function routeHtml(a, id) {
  const r = a.route;
  const svg = r ? `<svg class="rmap" viewBox="0 0 600 300" role="img" aria-label="Route map" data-detail="${id}"${a.map ? ' hidden' : ''}><path class="rline" d="${r.d}"/><circle class="rstart" cx="${r.start[0]}" cy="${r.start[1]}" r="8"/><circle class="rend" cx="${r.end[0]}" cy="${r.end[1]}" r="8"/></svg>` : '';
  const img = a.map ? `<img class="rmap" loading="lazy" src="${esc(a.map)}" alt="Route map" data-detail="${id}" onerror="var s=this.nextElementSibling;if(s)s.removeAttribute('hidden');this.remove()">` : '';
  return img || svg ? `<div class="route">${img}${svg}</div>` : '';
}

// ── Photo links that don't open ──
// Strava's pages list picture addresses that lead nowhere. They're asked for once (headers only, in the background) and
// left out everywhere: the counts, the viewer, the story and the AI. One counts as dead only when another picture on the
// same server did open, so a bad connection never hides anyone's photos.
const deadPhotos = new Set(), photoAsked = new Map(), photoHosts = new Set();
const photoAlive = (u) => !deadPhotos.has(u);
const photoHost = (u) => (/^https?:\/\/([^\/?#]+)/.exec(String(u)) || [])[1] || '';
async function askPhoto(u) {
  const r = new Request(u); r.method = 'HEAD'; r.timeoutInterval = 8;
  try { await r.load(); } catch (e) {}   // no body to load: the answer's headers are what counts
  const res = r.response || {}, code = res.statusCode, type = String(res.mimeType || '');
  if (code === 200) return !type || /^image\/|octet-stream/i.test(type) ? { ok: true } : { ok: false, why: type };
  return [400, 403, 404, 410].includes(code) ? { ok: false, why: code } : { ok: null };
}
// Returns the ids of the activities that lost a link.
async function checkPhotos(acts) {
  const todo = [...new Set(acts.flatMap(a => a.photos))].filter(u => !photoAsked.has(u));
  for (let i = 0; i < todo.length; i += 6) {
    await Promise.all(todo.slice(i, i + 6).map(async (u) => {
      photoAsked.set(u, { ok: null });
      const r = await askPhoto(u); if (r.ok === null) photoAsked.delete(u); else photoAsked.set(u, r);
      if (r.ok) photoHosts.add(photoHost(u));
    }));
  }
  const lost = [], notes = [];
  for (const a of acts) {
    const bad = a.photos.filter(u => { const r = photoAsked.get(u); return r && r.ok === false && photoHosts.has(photoHost(u)); });
    if (!bad.length) continue;
    bad.forEach(u => { if (!deadPhotos.has(u)) notes.push(`${photoAsked.get(u).why} ${photoShape(u)}`); deadPhotos.add(u); });
    lost.push(a.id);
  }
  if (notes.length) startLog(`photos: ${notes.length} of ${todo.length} links don't open, left out: ${[...new Set(notes)].slice(0, 3).join(' | ')}`);
  return lost;
}
// A link's shape for the log, without what identifies the photo
const photoShape = (u) => String(u).replace(/(?:&quot;|["<>\s]).*$/, '…').replace(/\?.*$/, '?…').replace(/^(https?:\/\/[^\/]+)(.*)$/, (m, h, rest) => h + rest.replace(/[\w-]{12,}/g, (x) => '…' + ((/-\d+x\d+$/.exec(x) || [''])[0])));

function derive(a) {
  if (deadPhotos.size) a.photos = a.photos.filter(photoAlive);
  if (a.clock && a.clock.h === 0 && a.clock.m === 0) a.clock = null;
  const get = rx => (a.stats.find(s => rx.test(s.label)) || {}).value;
  a.km = parseDist(get(RX.dist));
  const time = get(RX.time);
  if (!get(RX.pace) && !get(RX.speed) && a.km && time) {
    const sec = parseDur(time);
    if (sec) a.stats.push(/run|walk|hike/i.test(a.type)
      ? { label: 'Pace', value: `${fmtPace(sec / a.km.value)} /${a.km.unit}` }
      : { label: 'Speed', value: `${(a.km.value / (sec / 3600)).toFixed(1)} ${a.km.unit}/h` });
  }
  if (a.hr && a.stats.some(s => RX.hr.test(s.label + ' ' + s.value))) a.hrInStats = true;
  if (a.poly && !a.route) a.route = routeShape(a.poly);
}

// Early-start badges, keyed by the hour the activity started (athlete's local time).
const EARLY = {
  4: { icon: '🦉', label: '4 AM club', cls: 'e4' },
  5: { icon: '🌙', label: '5 AM club', cls: 'e5' },
  6: { icon: '🌅', label: '6 AM club', cls: 'e6' },
};
// A long run: its distance stands out in every layout, from the number of km in Settings (what you read counts: 9.96 shows as 10.0)
function longRun(a) {
  const from = Number(cfg('longRun')) || 0;
  if (!from || !a.km || !/run/i.test(a.type || '')) return false;
  const km = /^mi/i.test(a.km.unit) ? a.km.value * 1.609344 : a.km.value;
  return Math.round(km * 10) / 10 >= from;
}
const longLabel = () => `${cfg('longRun')}K+`;
const early = a => (a.clock ? EARLY[a.clock.h] : null) || null;
const fmtClock = c => `${String(c.h).padStart(2, '0')}:${String(c.m).padStart(2, '0')}`;

const personKey = a => a.athleteId || a.athleteName || 'unknown';

function groupByAthlete(acts) {
  const map = new Map();
  for (const a of acts) {
    const k = personKey(a);
    if (!map.has(k)) map.set(k, { id: k, name: a.athleteName || 'Unknown athlete', avatar: a.avatar, acts: [] });
    const p = map.get(k); p.acts.push(a);
    if (!p.avatar && a.avatar) p.avatar = a.avatar;
  }
  const score = a => (early(a) ? 500 : 0) + (a.ach.prs || 0) * 1000 + (a.ach.total || 0) * 10 + (a.km ? a.km.value : 0) + a.photos.length * 0.5;
  const people = [...map.values()];
  for (const p of people) {
    p.acts.sort((x, y) => (x.start || 0) - (y.start || 0));
    p.primary = p.acts.find(a => a.hasKudoed) || [...p.acts].sort((x, y) => score(y) - score(x))[0];
    p.kudoed = p.acts.some(a => a.hasKudoed);
    p.rule = personRule(p.id);
    p.skip = p.rule === 'all' && !p.kudoed;   // left out of kudos: in a group of their own, not waiting
    p.early = p.acts.map(early).filter(Boolean).sort((x, y) => x.cls.localeCompare(y.cls))[0] || null;
    p.latest = Math.max(...p.acts.map(a => a.start || 0));
    const units = new Set(p.acts.filter(a => a.km).map(a => a.km.unit));
    if (units.size === 1) {
      const sum = p.acts.reduce((n, a) => n + (a.km ? a.km.value : 0), 0);
      if (sum >= 0.05) p.total = `${sum.toFixed(1)} ${[...units][0]}`;
    }
  }
  // The order, strictly, within each group (waiting for your kudos, then kudos given):
  //   1. early risers (4, 5, 6 AM clubs), earliest start first
  //   2. people with photos, newest activity first
  //   3. everyone else, newest activity first
  for (const p of people) {
    p.hasPhotos = p.acts.some(a => (a.photos || []).length > 0);
    p.rank = p.early ? 0 : p.hasPhotos ? 1 : 2;
    p.firstEarly = p.early ? Math.min(...p.acts.filter(a => early(a)).map(a => a.start || Infinity)) : null;
  }
  people.sort(personOrder);
  return people;
}
function personOrder(a, b) {
  return (a.kudoed - b.kudoed) || (a.rank - b.rank)
    || (a.rank === 0 ? (a.firstEarly - b.firstEarly) : (b.latest - a.latest))
    || String(a.id).localeCompare(String(b.id));   // never left to chance
}

function parseDist(s) {
  if (!s) return null;
  let t = String(s).replace(/(\d)[,\u00a0\u202f ](?=\d{3}\b)/g, '$1');   // thousands separators: 2,100 m / 2 100 m
  t = t.replace(/(\d),(\d)/, '$1.$2');                                     // decimal comma: 10,02 km
  const m = t.match(/([\d.]+)\s*(km|mi|m)\b/i);
  if (!m) return null;
  let v = +m[1], u = m[2].toLowerCase();
  if (u === 'm') { v /= 1000; u = 'km'; }
  return v > 0 ? { value: v, unit: u } : null;
}

function parseDur(s) {
  s = String(s || '').trim();
  const m = s.match(/^(\d+):(\d{2})(?::(\d{2}))?$/);
  if (m) return m[3] != null ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2];
  let t = 0, hit = false;
  s.replace(/(\d+)\s*(h|min|m|s)\b/gi, (_, n, u) => { hit = true; u = u.toLowerCase(); t += +n * (u === 'h' ? 3600 : u === 's' ? 1 : 60); });
  return hit ? t : null;
}

function fmtPace(sec) { sec = Math.round(sec); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }
function photoKey(u) { return String(u).replace(/-\d+x\d+(?=\.\w+)/, '').replace(/\?.*$/, ''); }

// ─────────────── home-screen widget: today's "waiting for kudos" summary ───────────────
// Widgets can't use your Strava login, so the digest saves a small snapshot every time it loads
// today (and after each kudos) with saveWidget(); the widget only reads it (app-blueprints · widgets).

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const LEGACY_SNAPSHOT = 'strava-digest-widget.json';   // 1.12.0 and earlier kept the summary here (iCloud Documents)

// Only what widgetModel() shows: counts and first names of people waiting, never tokens or the login.
function saveSnapshot(feed) {
  try {
    const { dayStart, dayEnd } = dayBounds(0);
    if (!feed.covers(+dayStart)) return;                 // today not fully read yet
    const acts = feed.day(+dayStart, +dayEnd);
    const people = groupByAthlete(acts);
    const waiting = people.filter(p => !p.kudoed && !p.skip);
    saveWidget({
      date: dayKey(dayStart),
      waiting: waiting.length, people: people.length,
      prs: acts.reduce((n, a) => n + (a.ach.prs || 0), 0),
      early: people.filter(p => p.early).length,
      list: waiting.slice(0, 6).map(p => ({
        name: String(p.name || '').split(/\s+/)[0], icon: emoji(p.primary.type),
        early: p.early ? p.early.icon : '', n: p.acts.length,
      })),
    });
    try {   // drop the old summary file once the new snapshot exists
      const ofm = icloudFm() || FileManager.local();
      const old = ofm.joinPath(ofm.documentsDirectory(), LEGACY_SNAPSHOT);
      if (ofm.fileExists(old)) ofm.remove(old);
    } catch (e) {}
  } catch (e) { console.warn('Widget summary not saved: ' + e); }
}

// Kudos at a glance: people still waiting as the big number, who they are as rows; large adds PRs and early risers.
// Reads only the snapshot: no network, no Strava login, nothing written.
async function widgetModel() {
  const snap = readWidget();
  if (!snap || snap.date !== dayKey(new Date())) {
    return {
      empty: 'Open to load today',
      footer: snap && snap.at ? 'Last checked ' + wWhen(snap.at) : '',
      accessory: { glyph: '👍', inline: '👍 Open to load today' },
    };
  }
  const n = snap.waiting || 0;
  const rows = settings.widgetNames ? (snap.list || []).map(p => ({
    icon: p.icon, text: p.name + (p.early ? ' ' + p.early : '') + (p.n > 1 ? ' ×' + p.n : ''),
  })) : [];
  if (config.widgetFamily === 'large') {   // the frame shows 6 rows at most: keep room for the totals
    const extra = [];
    if (snap.prs) extra.push({ icon: '🏆', text: snap.prs + (snap.prs > 1 ? ' PRs' : ' PR'), tone: 'soft' });
    if (snap.early) extra.push({ icon: '🌅', text: snap.early + (snap.early > 1 ? ' early risers' : ' early riser'), tone: 'soft' });
    rows.splice(6 - extra.length);
    rows.push(...extra);
  }
  return {
    kicker: '👍 Kudos',
    value: n,
    caption: n ? (n === 1 ? 'person waiting' : 'people waiting') : snap.people ? 'All caught up 🎉' : 'Nobody posted yet',
    rows,
    footer: 'of ' + snap.people + ' today, ' + wWhen(snap.at),
    at: snap.at,
    accessory: { glyph: '👍', inline: '👍 ' + n + ' waiting for kudos' },
  };
}

// ───────── Widget ─────────
// Shared widget frame (github.com/gadominas/app-blueprints › blueprints/widgets.md).
// An app changes only WIDGET and widgetModel(); everything below WB is the same in every app.
const WIDGET = {
  name: ['Daily ', 'Digest'],             // as on the launch screen: plain part, highlighted part, optional rest
  accent: '#FB7185',                      // the logo's focal colour (the launch screen's --sp-accent)
  icon: REPO_RAW + 'docs/icon-1024.png',  // the app icon, cached on the phone after the first fetch
  words: { open: 'Tap to open', nothing: 'Nothing to show yet.', updated: 'Updated', yesterday: 'yesterday' },   // in the app's language
};
// Brand colours, the same in every app and in light and dark mode: the logo tile's ground and lines.
const WB = { ground: '#0E1116', raised: '#171B22', ink: '#F6F7F9', ink2: '#C9CED6', muted: '#9AA3AE', good: '#2DD4BF', warn: '#FBBF24' };
const wfm = FileManager.local();
const wPath = (n) => wfm.joinPath(wfm.documentsDirectory(), APP_ID + '-' + n);

// What the widget shows is saved by the app and only read by the widget: fast, offline, no sign-in.
function saveWidget(data) {
  try { wfm.writeString(wPath('widget.json'), JSON.stringify(Object.assign({}, data, { at: Date.now() }))); }
  catch (e) { console.log('Widget: not saved: ' + e); }
}
function readWidget() {
  try { const p = wPath('widget.json'); return wfm.fileExists(p) ? JSON.parse(wfm.readString(p)) : null; }
  catch (e) { return null; }
}

// Tones: ink, soft, muted, accent, good, warn, or a hex colour.
const wColor = (c, a = 1) => {
  const k = c === 'soft' ? 'ink2' : c;
  return new Color(k === 'accent' ? WIDGET.accent : (WB[k] || k), a);
};
// Rounded system fonts, falling back to the plain system font on older Scriptable versions.
function wFont(weight, size) {
  const name = { bold: 'boldRoundedSystemFont', semi: 'semiboldRoundedSystemFont', med: 'mediumRoundedSystemFont' }[weight] || 'regularRoundedSystemFont';
  if (typeof Font[name] === 'function') return Font[name](size);
  return weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semi' ? Font.semiboldSystemFont(size) : weight === 'med' ? Font.mediumSystemFont(size) : Font.systemFont(size);
}
function wText(stack, s, size, weight, tone, lines = 1) {
  const t = stack.addText(String(s));
  t.font = wFont(weight, size);
  t.textColor = wColor(tone);
  t.lineLimit = lines;
  if (lines === 1) t.minimumScaleFactor = 0.75;
  return t;
}
function wWhen(ts) {
  const d = new Date(ts), now = new Date(), f = new DateFormatter();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ago = Math.round((day(now) - day(d)) / 864e5);
  if (ago === 1) return WIDGET.words.yesterday;
  f.dateFormat = ago === 0 ? 'HH:mm' : 'd MMM';
  return f.string(d);
}

// The app's logo tile, from the repository's icon, cached per app version; a monogram until then.
async function widgetIcon() {
  const p = wPath('widget-icon-' + VERSION + '.png');
  try {
    if (wfm.fileExists(p)) return wfm.readImage(p);
    const r = new Request(WIDGET.icon);
    r.timeoutInterval = 8;
    const dc = new DrawContext();
    dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
    dc.drawImageInRect(await r.loadImage(), new Rect(0, 0, 96, 96));
    const img = dc.getImage();
    const dir = wfm.documentsDirectory();
    wfm.listContents(dir).filter((f) => f.startsWith(APP_ID + '-widget-icon-')).forEach((f) => { try { wfm.remove(wfm.joinPath(dir, f)); } catch (e) {} });
    wfm.writeImage(p, img);
    return img;
  } catch (e) {
    return widgetMonogram();
  }
}
function widgetMonogram() {
  const dc = new DrawContext();
  dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
  dc.setFillColor(wColor('raised')); dc.fillRect(new Rect(0, 0, 96, 96));
  dc.setFont(wFont('bold', 54)); dc.setTextColor(wColor('accent')); dc.setTextAlignedCenter();
  dc.drawTextInRect(WIDGET.name.join('').charAt(0), new Rect(0, 14, 96, 70));
  return dc.getImage();
}

// Rows that fit: a line counts 1, a sub line 0.8; medium holds 5.5 (3 rows at most), large 12 (6 at most).
function wFit(rows, budget, max) {
  const out = [];
  let used = 0;
  for (const r of rows || []) {
    const n = (r.lines || 1) + (r.sub ? 0.8 : 0);
    if (out.length >= max || used + n > budget + 1e-9) break;   // 1e-9: 3 + 5 × 1.8 must still fit in 12
    used += n;
    out.push(r);
  }
  return out;
}
function wRows(stack, rows) {
  rows.forEach((r, i) => {
    if (i) stack.addSpacer(5);
    const row = stack.addStack();
    row.topAlignContent(); row.spacing = 6;
    if (r.url) row.url = r.url;
    if (r.icon) { const ic = row.addStack(); ic.size = new Size(15, 0); wText(ic, r.icon, 11.5, 'reg', 'ink'); }
    const tx = row.addStack();
    tx.layoutVertically();
    wText(tx, r.text, 12.5, r.lines ? 'reg' : 'med', r.tone || (r.lines ? 'soft' : 'ink'), r.lines || 1);
    if (r.sub) wText(tx, r.sub, 11, 'reg', 'muted');
  });
}

async function renderWidget(m) {
  const fam = config.widgetFamily || 'medium';
  const w = new ListWidget();
  w.url = m.url || URLScheme.forRunningScript();
  w.refreshAfterDate = new Date(Date.now() + cfg('widgetRefreshMin') * 60e3);
  if (fam.startsWith('accessory')) return renderAccessory(w, fam, m);
  const small = fam === 'small', medium = fam === 'medium', large = !small && !medium;
  const g = new LinearGradient();
  g.colors = [wColor('raised'), wColor('ground')]; g.locations = [0, 1];
  g.startPoint = new Point(0, 0); g.endPoint = new Point(0, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 14, 14, 14);

  // 1. Header: logo tile, name (highlighted part in the accent), badge
  const hd = w.addStack();
  hd.centerAlignContent();
  const icon = hd.addImage(await widgetIcon());
  const is = small ? 18 : 20;
  icon.imageSize = new Size(is, is); icon.cornerRadius = is * 0.225;
  hd.addSpacer(6);
  WIDGET.name.forEach((part, i) => {
    if (!part) return;
    const t = hd.addText(part);
    t.font = wFont('bold', small ? 13 : 14); t.textColor = wColor(i === 1 ? 'accent' : 'ink'); t.lineLimit = 1;
  });
  hd.addSpacer();
  if (m.badge && !small) {
    const b = hd.addStack();
    b.setPadding(2, 7, 2, 7); b.cornerRadius = 8;
    b.backgroundColor = wColor(m.badgeTone || 'accent', 0.16);
    wText(b, m.badge, 11.5, 'semi', m.badgeTone || 'accent');
  }
  w.addSpacer(small ? 8 : 10);

  // Empty state: what to do next, never an error
  if (m.empty) {
    wText(w, m.empty, 13, 'semi', 'soft', 3);
    w.addSpacer();
    wText(w, m.footer || WIDGET.words.open, 11, 'reg', 'muted');
    Script.setWidget(w);
    return;
  }

  // 2. Hero: kicker, then a big value with its caption, or a title with its caption
  const body = w.addStack();
  body.topAlignContent();
  const left = body.addStack();
  left.layoutVertically();
  if (medium) left.size = new Size(136, 0);
  if (m.kicker) wText(left, m.kicker, 11, 'semi', m.kickerTone || 'accent');
  if (m.value != null && m.value !== '') {
    wText(left, m.value, small ? 40 : 42, 'bold', m.valueTone || 'ink');
    if (m.caption) wText(left, m.caption, 13, 'semi', 'ink');
  } else {
    if (m.title) wText(left, m.title, small ? 16 : 18, 'bold', 'ink', 2);
    if (m.caption) { left.addSpacer(2); wText(left, m.caption, 12, 'reg', 'soft', 2); }
  }

  // 3. Rows: beside the hero on medium, under it on large, none on small
  const rows = m.rows || [];
  if (medium && wFit(rows, 5.5, 3).length) {
    body.addSpacer(12);
    const right = body.addStack();
    right.layoutVertically();
    wRows(right, wFit(rows, 5.5, 3));
  }
  body.addSpacer();
  if (large && wFit(rows, 12, 6).length) { w.addSpacer(14); wRows(w, wFit(rows, 12, 6)); }

  // 4. Footer: one muted line; amber when the data is stale. Small shows the badge here if there's no footer.
  w.addSpacer();
  const ft = small ? (m.footer || m.badge) : m.footer;
  if (ft) wText(w, (m.stale ? '⟳ ' : '') + ft, 11, 'reg', m.stale ? 'warn' : 'muted');
  Script.setWidget(w);
}

// Lock Screen: iOS tints these, so text only, no colours or logo.
function renderAccessory(w, fam, m) {
  const name = WIDGET.name.join('');
  const a = m.accessory || {};
  const hasValue = m.value != null && m.value !== '';
  const hero = m.empty || (hasValue ? (m.value + ' ' + (m.caption || '')).trim() : (m.title || ''));
  if (fam === 'accessoryInline') {
    w.addText(a.inline || (hero ? name + ': ' + hero : name));
  } else if (fam === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    const c = w.addStack();
    c.layoutVertically(); c.centerAlignContent();
    const gl = c.addText(a.glyph || name.charAt(0)); gl.font = Font.systemFont(11); gl.centerAlignText();
    const v = c.addText(String(a.value != null ? a.value : hasValue ? m.value : '–'));
    v.font = wFont('bold', 20); v.minimumScaleFactor = 0.5; v.centerAlignText();
  } else {
    const lines = [
      [[name, m.badge || m.kicker].filter(Boolean).join(' · '), 'semi', 12],
      [hero, 'bold', 15],
      [m.empty ? '' : hasValue ? (m.footer || '') : (m.caption || m.footer || ''), 'reg', 12],
    ];
    lines.forEach(([s, wt, size]) => { if (!s) return; const t = w.addText(s); t.font = wFont(wt, size); t.lineLimit = 1; t.minimumScaleFactor = 0.7; });
  }
  Script.setWidget(w);
}

// Widget runs come here and only here: no WebView, Alert or QuickLook may be built or presented.
async function runWidget() {
  const name = WIDGET.name.join('');
  let m = null;
  try { m = await widgetModel(args.widgetParameter || '', config.widgetFamily || 'medium'); }
  catch (e) { console.error('Widget model: ' + e); }
  if (!m) m = { empty: WIDGET.words.nothing };
  try {
    if (m.at && !m.empty && Date.now() - m.at > cfg('widgetStaleMin') * 60e3) {
      m.stale = true;
      m.footer = WIDGET.words.updated + ' ' + wWhen(m.at);
    }
    await renderWidget(m);
  } catch (e) {
    console.error('Widget render: ' + e);
    const w = new ListWidget();
    w.backgroundColor = wColor('ground');
    w.url = URLScheme.forRunningScript();
    wText(w, name, 14, 'bold', 'ink');
    w.addSpacer(4);
    wText(w, WIDGET.words.open, 12, 'reg', 'muted');
    Script.setWidget(w);
  }
}
// ───────── end of Widget ─────────

// Optional: run with ?refresh=1 (or the Shortcuts parameter "refresh") to update the widget
// summary without showing the digest, e.g. from a Shortcuts automation that runs Scriptable in-app.
async function refreshOnly() {
  const sv = new WebView(); const sx = makeSx(sv);
  await restoreLogin(sv, true);
  await sv.loadURL(`${STRAVA}/robots.txt`);
  const me = athleteId() || (Keychain.contains(KC_ATHLETE) ? Keychain.get(KC_ATHLETE) : null);
  if (!me) throw new Error('Open the digest once first so it can log in.');
  const first = await sx(`__SD.page(${JSON.stringify(me)}, null, null, 0, 1e15, false)`, cfg('pageWait') * 1000);
  const feed = makeFeed(sx, me, first);
  await feed.readBackTo(+dayBounds(0).dayStart, async () => {}, () => false);
  saveSnapshot(feed);
}

function dump(raws) {
  try {
    const fm = icloudFm() || FileManager.local();
    const path = fm.joinPath(fm.documentsDirectory(), 'strava-feed-debug.json');
    fm.writeString(path, JSON.stringify(raws, null, 2));
    console.log('Raw feed saved to ' + path);
  } catch (e) { console.warn('Dump failed: ' + e); }
}

// ───────────────── bridge to the strava.com session ─────────────────

function makeSx(sv) {
  let chain = Promise.resolve();
  const run = async (expr) => {
    const js = `(${stravaLib.toString()})();
(async () => {
  try { const r = await (${expr}); completion(JSON.stringify(r === undefined ? null : r)); }
  catch (e) { completion(JSON.stringify({ __error: String((e && e.message) || e) })); }
})();
'pending';`; // last value must be a plain string: WebKit can't return a Promise to Scriptable
    const raw = await sv.evaluateJavaScript(js, true);
    const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (res && res.__error) throw new Error(res.__error);
    return res;
  };
  const withTimeout = (p, ms) => !ms ? p : Promise.race([p, new Promise((_, rej) =>
    Timer.schedule(ms, false, () => rej(new Error('Strava took too long to respond. Check the activity in Strava before trying again.'))))]);
  // serialize calls so concurrent taps never share one callback
  return (expr, ms) => { const p = chain.then(() => withTimeout(run(expr), ms)); chain = p.catch(() => {}); return p; };
}

// Injected into strava.com. Must be self-contained (no outer variables).
function stravaLib() {
  if (window.__SD) return;
  const SD = {};
  const XHR = { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json, text/javascript, */*; q=0.01' };

  SD.state = () => ({ path: location.pathname, csrf: !!document.querySelector('meta[name="csrf-token"]') });

  // Pages that need a login; logged-out requests get redirected to /login.
  SD.PROBES = ['/settings/profile', '/dashboard', '/athlete/training'];

  SD.get = async (path) => {
    const r = await fetch(path, { credentials: 'include', headers: { 'Accept': 'text/html' } });
    return { url: r.url, status: r.status, html: await r.text() };
  };

  // Log out: Strava's own sign-out (DELETE /session with the page's token), then plain /logout, checked after each try.
  SD.logout = async () => {
    const tries = [];
    let token = ''; try { token = await SD.csrf(); } catch (e) {}
    SD._csrf = null;
    const attempts = [
      () => fetch('/session', { method: 'POST', credentials: 'include', redirect: 'follow',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-CSRF-Token': token, 'X-Requested-With': 'XMLHttpRequest' },
        body: '_method=delete&authenticity_token=' + encodeURIComponent(token) }),
      () => fetch('/session', { method: 'DELETE', credentials: 'include', headers: { 'X-CSRF-Token': token } }),
      () => fetch('/logout', { credentials: 'include', redirect: 'follow' }),
    ];
    for (const a of attempts) {
      try { const r = await a(); tries.push(r.status); } catch (e) { tries.push(String(e.message || e)); }
      if (!(await SD.auth()).loggedIn) return { loggedOut: true, tries };
    }
    // cookies a page may clear itself go too; Strava's own login cookie can only be ended by Strava
    document.cookie.split(';').forEach(c => { const n = c.split('=')[0].trim(); if (n) ['', '; domain=.strava.com', '; domain=www.strava.com'].forEach(d => { document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; }); });
    return { loggedOut: !(await SD.auth()).loggedIn, tries };
  };
  SD.auth = async () => {
    const info = { page: location.pathname, title: document.title.slice(0, 60), loggedIn: false, probes: [] };
    for (const p of SD.PROBES) {
      try {
        const r = await SD.get(p);
        const toLogin = /\/(login|session|register|signup)/i.test(r.url);
        info.probes.push(`${p} → ${r.status} ${r.url.replace(/^https:\/\/www\.strava\.com/, '')}`);
        if (r.status === 200 && !toLogin) {
          info.loggedIn = true;
          const id = r.html.match(/href="\/athletes\/(\d+)"/);
          if (id) info.athleteGuess = id[1];
          SD._html = r.html;
          break;
        }
      } catch (e) { info.probes.push(`${p} → ${String(e).slice(0, 80)}`); }
    }
    return info;
  };

  SD.csrfFrom = html => {
    const x = html.match(/name="csrf-token"\s+content="([^"]+)"/) || html.match(/content="([^"]+)"\s+name="csrf-token"/);
    return x ? x[1] : '';
  };

  SD.csrf = async () => {
    const m = document.querySelector('meta[name="csrf-token"]');
    if (m && m.content) return m.content;
    if (SD._csrf) return SD._csrf;
    for (const p of SD.PROBES) {
      try { const t = SD.csrfFrom((await SD.get(p)).html); if (t) return (SD._csrf = t); } catch (e) {}
    }
    return '';
  };

  SD.athleteId = async () => {
    try { if (window.currentAthlete && window.currentAthlete.id) return String(window.currentAthlete.id); } catch (e) {}
    const pages = [document.documentElement.outerHTML];
    if (SD._html) pages.push(SD._html);
    for (const p of SD.PROBES) { try { pages.push((await SD.get(p)).html); } catch (e) {} }
    for (const html of pages) {
      const m1 = html.match(/currentAthlete[\s\S]{0,300}?["']?id["']?\s*[:=]\s*["']?(\d+)/);
      if (m1) return m1[1];
      const m3 = html.match(/href="\/athletes\/(\d+)"/);
      if (m3) return m3[1];
    }
    return null;
  };

  SD.text = s => String(s == null ? '' : s)
    .replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();

  SD.walk = (o, fn, depth = 0, seen = new Set()) => {
    if (!o || typeof o !== 'object' || depth > 10 || seen.has(o)) return;
    seen.add(o);
    for (const k of Object.keys(o)) {
      const v = o[k]; fn(k, v);
      if (v && typeof v === 'object') SD.walk(v, fn, depth + 1, seen);
    }
  };

  SD.photos = (o) => {
    const best = new Map();
    SD.walk(o, (k, v) => {
      if (typeof v !== 'string' || !/^https?:\/\//.test(v)) return;
      if (!/\.(jpe?g|png|webp)(\?|$)/i.test(v)) return;
      if (/pictures\/athletes|avatar|profile|mapbox|\/maps?\/|static|badge|logo|icon|placeholder/i.test(v)) return;
      if (!/photo|cloudfront|media|image|large|thumb/i.test(k + ' ' + v)) return;
      const key = v.replace(/-\d+x\d+(?=\.\w+)/, '').replace(/\?.*$/, '');
      const m = v.match(/-(\d+)x(\d+)\./);
      const size = m ? +m[1] * +m[2] : (/large|full|orig/i.test(k) ? 1e7 : 1e5);
      const cur = best.get(key);
      if (!cur || size > cur.size) best.set(key, { url: v, size });
    });
    return [...best.values()].map(x => x.url).slice(0, 12);
  };

  // Strava's encoded route line (Google polyline), sent instead of, or as well as, a map picture.
  SD.polylineOf = (o) => {
    let best = '';
    SD.walk(o, (k, v) => {
      if (typeof v !== 'string' || !/polyline/i.test(k)) return;
      if (v.length < 12 || v.length > 200000 || /\s|^https?:/.test(v) || !/^[\x3f-\x7e]+$/.test(v)) return;
      if (v.length > best.length) best = v;
    });
    return best;
  };

  SD.mapUrl = (o) => {
    let best = null, score = -1;
    SD.walk(o, (k, v) => {
      if (typeof v !== 'string' || !/^https?:\/\//.test(v)) return;
      if (!(/map/i.test(k) || /\/maps?\/|mapbox|staticmap/i.test(v))) return;
      if (/avatar|pictures\/athletes/i.test(v)) return;
      const sc = (/retina|2x|large|dark/i.test(k) ? 2 : 0) + (/dark/i.test(v) ? 1 : 0);
      if (sc > score) { best = v; score = sc; }
    });
    return best;
  };

  SD.stats = (arr) => {
    const out = [];
    if (!Array.isArray(arr)) return out;
    const map = {};
    arr.forEach(s => { if (s && s.key) map[s.key] = s.value; });
    for (const s of arr) {
      if (!s) continue;
      if (s.subtitle !== undefined || s.label !== undefined) {
        out.push({ label: SD.text(s.subtitle !== undefined ? s.subtitle : s.label), value: SD.text(s.value) });
        continue;
      }
      if (!s.key || /_subtitle$/.test(s.key)) continue;
      out.push({ label: SD.text(map[s.key + '_subtitle']) || s.key, value: SD.text(s.value) });
    }
    return out.filter(x => x.value);
  };

  SD.dur = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}h ${m}m` : `${m}m ${x}s`; };

  SD.rawStats = (a) => {
    const out = [];
    const d = +a.distance, t = +(a.moving_time || a.movingTime || a.elapsed_time || a.elapsedTime);
    if (d > 0) out.push({ label: 'Distance', value: (d / 1000).toFixed(2) + ' km' });
    if (t > 0) out.push({ label: 'Time', value: SD.dur(t) });
    const eg = +(a.elevation_gain || a.total_elevation_gain || a.elevationGain);
    if (eg > 0) out.push({ label: 'Elevation', value: Math.round(eg) + ' m' });
    return out;
  };

  SD.achievements = (o) => {
    let prs = 0, total = 0; const list = [];
    SD.walk(o, (k, v) => {
      if (/^(pr_?count|prCount|num_?prs|personalRecordCount)$/i.test(k) && typeof v === 'number') prs = Math.max(prs, v);
      if (/achievements?_?count/i.test(k) && typeof v === 'number') total = Math.max(total, v);
      if (/achievement/i.test(k) && Array.isArray(v)) {
        for (const a of v) {
          if (!a || typeof a !== 'object') continue;
          list.push({
            type: SD.text(a.type || a.achievementType || a.kind || a.achievement_type || ''),
            name: SD.text(a.name || a.segmentName || a.segment_name || a.description || a.title || a.effort_name || ''),
            rank: a.rank || a.place || null,
          });
        }
      }
    });
    const prList = list.filter(a => /\bpr\b|personal|best/i.test(a.type)).length;
    return { prs: Math.max(prs, prList), total: Math.max(total, list.length), list: list.slice(0, 10) };
  };

  SD.hr = (o, stats) => {
    for (const s of stats) if (/heart|bpm|pulsas|\bhr\b/i.test(s.label + ' ' + s.value)) return s.value;
    let hr = null;
    SD.walk(o, (k, v) => {
      if (hr == null && /^(avg|average)_?(heart_?rate|heartrate|hr)$/i.test(k) && +v > 0) hr = Math.round(+v) + ' bpm';
    });
    return hr;
  };

  // Start time on the athlete's own clock: {h, m, src}. src: 3 = local timestamp, 2 = Strava's label, 1 = UTC shown in phone time.
  SD.to24 = (h, m, ap) => {
    h = +h; ap = String(ap || '').replace(/\./g, '').toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return { h, m: +m };
  };
  SD.clockFromText = (s, src = 2) => {
    const m = String(s || '').match(/(\d{1,2}):(\d{2})\s*([AaPp]\.?\s?[Mm]\.?)?/);
    if (!m) return null;
    const c = SD.to24(m[1], m[2], m[3]);
    return c.h < 24 && c.m < 60 ? Object.assign(c, { src }) : null;
  };
  SD.clockLocal = (o) => {
    let c = null;
    SD.walk(o, (k, v) => {
      if (c || typeof v !== 'string' || !/local/i.test(k) || !/start|date|time/i.test(k)) return;
      const m = v.match(/\d{4}-\d{2}-\d{2}[T ](\d{2}):(\d{2})/);
      if (m && !(+m[1] === 0 && +m[2] === 0)) c = { h: +m[1], m: +m[2], src: 3 };
    });
    return c;
  };
  SD.clockUtc = (s) => {
    if (!/T\d{2}:\d{2}/.test(s || '') || /T00:00(:00)?(\.0+)?(Z|[+-]00:?00)?$/.test(s)) return null;
    const d = new Date(s);
    return isNaN(d) ? null : { h: d.getHours(), m: d.getMinutes(), src: 1 };
  };
  SD.best = (...cs) => cs.filter(c => c && !(c.h === 0 && c.m === 0)).sort((x, y) => y.src - x.src)[0] || null;

  // Telemetry: every number Strava keeps for the activity that a comment could use, under a readable name.
  SD.TELE = {
    elapsedtime: ['Elapsed time', 'dur'], movingtime: ['Moving time', 'dur'], distance: ['Distance', 'm'],
    totalelevationgain: ['Elevation gain', 'm'], elevationgain: ['Elevation gain', 'm'], elevhigh: ['Highest point', 'm'], elevlow: ['Lowest point', 'm'],
    averagespeed: ['Average speed', 'mps'], avgspeed: ['Average speed', 'mps'], maxspeed: ['Max speed', 'mps'],
    averagecadence: ['Average cadence', ''], avgcadence: ['Average cadence', ''],
    averagewatts: ['Average power', 'W'], avgwatts: ['Average power', 'W'], weightedaveragewatts: ['Weighted average power', 'W'], maxwatts: ['Max power', 'W'],
    kilojoules: ['Energy', 'kJ'], calories: ['Calories', 'kcal'], sufferscore: ['Relative effort', ''], relativeeffort: ['Relative effort', ''],
    perceivedexertion: ['Perceived exertion (1-10)', ''], averagetemp: ['Device temperature', '°C'], avgtemp: ['Device temperature', '°C'],
    maxheartrate: ['Max heart rate', 'bpm'], averageheartrate: ['Average heart rate', 'bpm'], steps: ['Steps', ''], stepcount: ['Steps', ''],
    devicename: ['Device', 'str'], workouttype: ['Workout type', 'wt'], trainer: ['Indoor trainer', 'bool'], commute: ['Commute', 'bool'],
    sporttype: ['Sport type', 'str'], athletecount: ['People in the group', ''], prcount: ['PRs', ''], achievementcount: ['Achievements', ''],
  };
  SD.WT = { 1: 'race', 2: 'long run', 3: 'workout', 11: 'race', 12: 'workout' };
  // The object that is this activity inside a page's data (so other activities on the page don't mix in).
  SD.findAct = (o, id) => {
    let hit = null;
    SD.walk(o, (k, v) => {
      if (hit || !v || typeof v !== 'object' || Array.isArray(v) || String(v.id) !== String(id)) return;
      if (['distance', 'moving_time', 'movingTime', 'elapsed_time', 'elapsedTime'].some(x => x in v)) hit = v;
    });
    return hit;
  };
  SD.tele = (o) => {
    const out = {};
    const take = (k, v) => {
      const t = SD.TELE[String(k).toLowerCase().replace(/[^a-z]/g, '')];
      if (!t || out[t[0]] != null || v == null || typeof v === 'object') return;
      const [name, u] = t;
      if (u === 'bool') { if (v === true) out[name] = 'yes'; return; }
      if (u === 'str') { const x = SD.text(v); if (x && x.length <= 60) out[name] = x; return; }
      if (u === 'wt') { const x = SD.WT[+v] || (typeof v === 'string' && !/^\d+$/.test(v) ? SD.text(v) : ''); if (x) out[name] = x; return; }
      const n = +v;
      if (typeof v === 'boolean' || !isFinite(n) || n <= 0) return;
      if (u === 'dur') out[name] = SD.dur(n);
      else if (u === 'm') out[name] = name === 'Distance' && n >= 1000 ? (n / 1000).toFixed(2) + ' km' : Math.round(n) + ' m';
      else if (u === 'mps') out[name] = n < 60 ? (n * 3.6).toFixed(1) + ' km/h' : String(n);
      else out[name] = (Math.round(n * 10) / 10) + (u ? ' ' + u : '');
    };
    if (o && typeof o === 'object') Object.keys(o).forEach(k => take(k, o[k]));   // the activity's own fields win over nested ones
    SD.walk(o, take);
    return out;
  };
  // The country, where Strava's data names one (location_country and the like).
  SD.country = (o) => {
    const find = (rx) => { let c = ''; SD.walk(o, (k, v) => { if (!c && typeof v === 'string' && rx.test(k) && v.length <= 40) c = SD.text(v); }); return c; };
    return find(/^location_?country$/i) || find(/^(country|country_?name)$/i);   // the activity's own field before any other country
  };
  // The activity's time zone, like Europe/Vilnius: a country when the location names only a city and region.
  SD.tz = (o) => { let z = ''; SD.walk(o, (k, v) => { if (!z && typeof v === 'string' && /time_?zone/i.test(k)) { const m = v.match(/[A-Z][A-Za-z]+\/[A-Za-z_]+/); if (m) z = m[0]; } }); return z; };
  // Weather Strava stored with the activity (temperature, feels like, humidity, wind, condition), as found.
  SD.weather = (o) => {
    let w = null;
    SD.walk(o, (k, v) => {
      if (w || !v || typeof v !== 'object' || Array.isArray(v) || !/weather/i.test(k)) return;
      const out = {};
      for (const [kk, vv] of Object.entries(v)) {
        if (vv == null || /icon|url|id$/i.test(kk)) continue;
        if (typeof vv === 'number' || typeof vv === 'boolean') out[kk] = vv;
        else if (typeof vv === 'string' && vv.length <= 80) out[kk] = SD.text(vv);
        else if (typeof vv === 'object' && !Array.isArray(vv)) for (const [k3, v3] of Object.entries(vv)) if (typeof v3 === 'number' || (typeof v3 === 'string' && v3.length <= 60)) out[kk + '_' + k3] = v3;
      }
      if (Object.keys(out).length) w = out;
    });
    return w;
  };
  // From the page's text when its data had none: the Weather panel, and labelled stats.
  SD.weatherText = (txt) => {
    const i = txt.search(/\bWeather\b/);
    if (i < 0) return null;
    const sn = txt.slice(i, i + 240);
    return /°|℃|℉|humidity|wind|feels like/i.test(sn) ? sn : null;
  };
  SD.pageStats = (txt) => {
    const out = {}, rx = /(Elapsed Time|Calories|Avg Cadence|Average Cadence|Avg Power|Weighted Avg Power|Max Power|Total Work|Relative Effort|Max Speed|Avg Speed|Perceived Exertion|Steps)\s*:?\s*([0-9][0-9.,:]*\s*(?:kcal|spm|rpm|W|kJ|km\/h|mph|bpm)?)/g;
    let m;
    while ((m = rx.exec(txt)) && Object.keys(out).length < 14) if (!out[m[1]]) out[m[1]] = m[2].trim();
    return out;
  };

  SD.item = (a, f) => {
    const stats = Array.isArray(a.stats) ? SD.stats(a.stats) : SD.rawStats(a);
    const st = Date.parse(f.start || '');
    return {
      id: String(f.id), name: SD.text(f.name), type: String(f.type || ''),
      start: isNaN(st) ? null : st, when: SD.text(f.when || ''), location: SD.text(f.location || ''),
      clock: SD.best(SD.clockLocal(a), SD.clockFromText(SD.text(f.when || '')), SD.clockUtc(f.start)),
      athleteId: String(f.athleteId || ''), athleteName: SD.text(f.athleteName || ''), avatar: f.avatar || '',
      description: SD.text(a.description || ''),
      stats, hr: SD.hr(a, stats), ach: SD.achievements(a), photos: SD.photos(f.photoSrc || a), map: SD.mapUrl(a), poly: SD.polylineOf(a),
      kudos: f.kudos || 0, comments: f.comments || 0, hasKudoed: !!f.hasKudoed, canKudo: true,
      cmts: f.cmts || [], kudoers: f.kudoers || [],
      tele: SD.tele(a), weather: SD.weather(a), country: SD.country(a), tz: SD.tz(a),
    };
  };

  SD.normalize = (e) => {
    const out = [];
    if (e.activity && e.activity.id != null) {
      const a = e.activity, ath = a.athlete || {}, kc = a.kudosAndComments || {}, tl = a.timeAndLocation || {};
      out.push(SD.item(a, {
        id: a.id, name: a.activityName || a.name, type: a.type || a.activityType || a.sportType,
        start: a.startDate || a.start_date, when: tl.displayDateAtTime, location: tl.location,
        athleteId: ath.athleteId || ath.id, avatar: ath.avatarUrl || ath.profileUrl || ath.avatar,
        athleteName: ath.athleteName || ath.name || [ath.firstName, ath.lastName].filter(Boolean).join(' '),
        kudos: kc.kudosCount, comments: kc.commentCount != null ? kc.commentCount : (Array.isArray(kc.comments) ? kc.comments.length : 0),
        hasKudoed: kc.hasKudoed, canKudo: kc.canKudo, photoSrc: a.mapAndPhotos || a,
        cmts: SD.commentsFrom(kc), kudoers: SD.peopleFrom(kc),
      }));
    }
    const group = (e.rowData && e.rowData.activities) || e.activities || (e.groupActivity && e.groupActivity.activities);
    if (Array.isArray(group)) {
      for (const a of group) {
        if (!a || (a.activity_id == null && a.id == null)) continue;
        out.push(SD.item(a, {
          id: a.activity_id != null ? a.activity_id : a.id, name: a.name || a.activity_name, type: a.type || a.activity_type,
          start: a.start_date || a.startDate, location: a.location,
          athleteId: a.athlete_id || a.athleteId, athleteName: a.athlete_name || a.athleteName,
          avatar: a.athlete_avatar || a.avatar_url || a.profile,
          kudos: a.kudos_count != null ? a.kudos_count : a.kudosCount,
          comments: a.comments_count != null ? a.comments_count : a.commentCount,
          hasKudoed: a.has_kudoed || a.kudosed || a.hasKudoed,
        }));
      }
    }
    return out;
  };

  SD.page = async (athleteId, before, cursor, dayStart, dayEnd, keepRaw) => {
    let url = `/dashboard/feed?feed_type=following&athlete_id=${athleteId}&club_id=`;
    if (before != null) url += `&before=${before}&cursor=${cursor}`;
    const r = await fetch(url, { credentials: 'include', headers: XHR });
    const t = await r.text();
    let page;
    try { page = JSON.parse(t); }
    catch (e) { throw new Error(`Strava feed returned HTTP ${r.status} instead of data. Strava may have changed its website; turn on DEBUG_DUMP and check the log.`); }
    const entries = page.entries || page.feedEntries || page.items || [];
    const cdOf = e => e.cursorData || e.cursor_data || e.cursor || {};
    const items = []; let oldest = null, oldestStart = null, firstId = null;
    for (const e of entries) {
      const cd = cdOf(e);
      const upd = cd.updated_at != null ? +cd.updated_at : (cd.updatedAt != null ? +cd.updatedAt : null);
      if (upd != null && !isNaN(upd)) oldest = oldest == null ? upd : Math.min(oldest, upd);
      for (const a of SD.normalize(e)) {
        if (firstId == null) firstId = a.id;
        if (a.start) oldestStart = oldestStart == null ? a.start : Math.min(oldestStart, a.start);
        const ts = a.start || (upd ? upd * 1000 : null);
        a.ts = ts;
        if (ts != null && ts >= dayStart && ts < dayEnd) items.push(a);
      }
    }
    // Work out how to ask for the next (older) page.
    const last = entries[entries.length - 1];
    const lcd = last ? cdOf(last) : {};
    const pg = page.pagination || {};
    let next = null;
    const lastUpd = lcd.updated_at != null ? lcd.updated_at : lcd.updatedAt;
    if (lastUpd != null) next = { before: lastUpd, cursor: lcd.rank != null ? lcd.rank : lastUpd };
    else {
      const c = pg.cursor || pg.nextCursor || pg.next_cursor || page.cursor || page.nextCursor || page.next_cursor;
      const b = pg.before || page.before;
      if (c != null || b != null) next = { before: b != null ? b : c, cursor: c != null ? c : b };
      else if (oldestStart) { const sec = Math.floor(oldestStart / 1000); next = { before: sec, cursor: sec }; }
    }
    if (!entries.length || pg.hasMore === false || pg.has_more === false) next = null;
    const shape = {
      pageKeys: Object.keys(page).slice(0, 12),
      entryKeys: last ? Object.keys(last).slice(0, 12) : [],
      cursorKeys: Object.keys(lcd).slice(0, 8),
    };
    return { items, oldest, oldestStart, firstId, entryCount: entries.length, next, shape, raw: keepRaw ? page : null };
  };

  SD.details = async (id) => {
    const html = await (await fetch(`/activities/${id}`, { credentials: 'include' })).text();
    const res = { hr: null, maxHr: null, prs: null, achievements: null, list: [], photos: [], clock: null };
    const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (nd) {
      try {
        const j = JSON.parse(nd[1]);
        SD.walk(j, (k, v) => {
          if (res.hr == null && /^(avg|average)_?(heart_?rate|heartrate|hr)$/i.test(k) && +v > 0) res.hr = Math.round(+v);
          if (res.maxHr == null && /^max_?(heart_?rate|heartrate|hr)$/i.test(k) && +v > 0) res.maxHr = Math.round(+v);
        });
        const a = SD.achievements(j);
        if (a.total || a.prs) { res.prs = a.prs; res.achievements = a.total; res.list = a.list; }
        res.photos = SD.photos(j);
        res.clock = SD.clockLocal(j);
        res.poly = SD.polylineOf(j);
        // Strava's own words about the activity (Athlete Intelligence and similar), for the posting assistant
        const ins = [];
        SD.walk(j, (k, v) => {
          if (!/intelligence|insight|ai_?summary|aiSummary|highlights?_?text/i.test(k)) return;
          const keep = s => { s = SD.text(s); if (s.length > 25 && s.length < 3000 && /\s/.test(s) && !/^https?:/i.test(s) && !ins.includes(s)) ins.push(s); };
          if (typeof v === 'string') keep(v); else if (v && typeof v === 'object') SD.walk(v, (k2, v2) => { if (typeof v2 === 'string' && !/id$|url|key|type|icon|image/i.test(k2)) keep(v2); });
        });
        if (ins.length) res.insights = ins.slice(0, 8);
        let desc = '';
        SD.walk(j, (k, v) => { if (/^description$/i.test(k) && typeof v === 'string' && v.length > desc.length && v.length < 5000) desc = v; });
        if (desc) res.description = SD.text(desc);
        const mu = SD.mapUrl(j);
        if (mu) res.map = mu;
        const act = SD.findAct(j, id) || j;
        res.tele = SD.tele(act);
        res.weather = SD.weather(act) || SD.weather(j);
        res.country = SD.country(act); res.tz = SD.tz(act);
      } catch (e) {}
    }
    const txt = SD.text(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' '));
    if (!res.weather) res.weatherText = SD.weatherText(txt);
    { const lm = html.match(/class="[^"]*\blocation\b[^"]*"[^>]*>\s*([^<]{2,90}?)\s*</); if (lm) res.locationText = SD.text(lm[1]); }
    if (!res.tele || !Object.keys(res.tele).length) res.pageStats = SD.pageStats(txt);
    if (res.hr == null) {
      const m = txt.match(/Heart\s*Rate\s*(\d{2,3})\s*bpm(?:\s*(\d{2,3})\s*bpm)?/i);
      if (m) { res.hr = +m[1]; if (m[2]) res.maxHr = +m[2]; }
    }
    if (res.achievements == null) {
      const m = txt.match(/(\d+)\s*Achievements?\b/i) || txt.match(/Achievements?\s*(\d+)\b/i);
      if (m) res.achievements = +m[1];
    }
    if (res.prs == null) { const m = txt.match(/(\d+)\s*(?:PRs?|Personal Records?)\b/i); if (m) res.prs = +m[1]; }
    if (!res.clock) {
      const lm = html.match(/start_?date_?local[^0-9]{0,12}\d{4}-\d{2}-\d{2}[T ](\d{2}):(\d{2})/i);
      const on = txt.match(/(\d{1,2}:\d{2}\s*(?:[AaPp]\.?\s?[Mm]\.?)?)\s+on\s+[A-Z][a-z]+day/);
      const tm = html.match(/<time[^>]*>([^<]{4,80})<\/time>/i);
      res.clock = SD.best(lm && { h: +lm[1], m: +lm[2], src: 3 }, on && SD.clockFromText(on[1]), tm && SD.clockFromText(tm[1]));
    }
    const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    // the page's preview picture is a photo whenever the activity has photos: use it only when it is a map
    if (!res.map && og && /\/maps?\/|mapbox|staticmap|[_-]map\b|\bmap[_-]/i.test(og[1]) && !/logo|default|placeholder/i.test(og[1])) res.map = og[1].replace(/&amp;/g, '&');
    if (!res.photos.length) {
      // the links also sit in data written as text (&quot;large&quot;:&quot;https…): without decoding it, several run into one
      const plain = html.replace(/&(?:quot|#34|#x22);/gi, '"').replace(/&amp;/gi, '&').replace(/\\\//g, '/');
      const urls = plain.match(/https:\/\/dgtzuqphqg23d\.cloudfront\.net\/[^"'\s)\\<>&]+\.(?:jpe?g|png)/gi) || [];
      res.photos = SD.photos({ photos: urls });
    }
    return res;
  };

  // ✍️ Posting assistant › Save to Strava: a new title and description for your own activity. First the edit page's own form
  // (every other field sent back as it is), then Strava's inline edit; each counts only when the activity page shows the change.
  SD.updateActivity = async (id, name, desc) => {
    const tries = [];
    const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
    const saved = async () => {
      try {
        const html = await (await fetch(`/activities/${id}`, { credentials: 'include', cache: 'no-store' })).text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const title = norm((doc.querySelector('meta[property="og:title"]') || {}).content || doc.title || '');
        const text = norm(doc.body ? doc.body.textContent : '') + ' ' + norm(html.replace(/\\u003c|\\n/g, ' '));
        const okName = title.includes(norm(name)) || text.includes(norm(name));
        const okDesc = !desc || text.includes(norm(desc).slice(0, 40)) || html.includes(JSON.stringify(desc.slice(0, 40)).slice(1, -1));
        return okName && okDesc;
      } catch (e) { tries.push('check: ' + e.message); return false; }
    };
    let token = ''; try { token = await SD.csrf(); } catch (e) {}
    // 1. the edit page's form
    try {
      const r0 = await fetch(`/activities/${id}/edit`, { credentials: 'include' });
      const html = await r0.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const f = [...doc.querySelectorAll('form')].find(x => x.querySelector('[name="activity[name]"]'));
      if (f) {
        const fd = new URLSearchParams();
        for (const el of f.querySelectorAll('input,select,textarea')) {
          if (!el.name || el.disabled || /^(submit|button|file|image|reset)$/i.test(el.type || '')) continue;
          if (/^(checkbox|radio)$/i.test(el.type || '') && !el.checked) continue;
          if (el.tagName === 'SELECT') { [...el.options].filter(o => o.selected).forEach(o => fd.append(el.name, o.value)); continue; }
          fd.append(el.name, el.tagName === 'TEXTAREA' ? el.textContent : el.value);
        }
        fd.set('activity[name]', name); fd.set('activity[description]', desc || '');
        const t = fd.get('authenticity_token') || token; if (t) fd.set('authenticity_token', t);
        const action = new URL(f.getAttribute('action') || `/activities/${id}`, location.origin).pathname;
        const r = await fetch(action, { method: 'POST', credentials: 'include', redirect: 'follow',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-CSRF-Token': t || '' }, body: fd.toString() });
        tries.push('form ' + r.status);
        if (r.status < 400 && await saved()) return { ok: true, via: 'edit form', tries };
      } else tries.push('edit page ' + r0.status + ': no form');
    } catch (e) { tries.push('form: ' + e.message); }
    // 2. the activity page's inline edit
    const body = `activity%5Bname%5D=${encodeURIComponent(name)}&activity%5Bdescription%5D=${encodeURIComponent(desc || '')}`;
    for (const [method, extra, accept] of [['PUT', '', 'application/json'], ['POST', '_method=put&', 'text/javascript, application/json'], ['PATCH', '', 'application/json']]) {
      try {
        const r = await fetch(`/activities/${id}`, { method, credentials: 'include',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-CSRF-Token': token, 'X-Requested-With': 'XMLHttpRequest', 'Accept': accept },
          body: `${extra}authenticity_token=${encodeURIComponent(token)}&${body}` });
        tries.push(method + (extra ? '+_method' : '') + ' ' + r.status);
        if (r.status < 400 && await saved()) return { ok: true, via: 'inline edit', tries };
      } catch (e) { tries.push(method + ': ' + e.message); }
    }
    return { ok: false, tries };
  };

  SD.enrich = async (ids, conc) => {
    const out = {}; let i = 0;
    const worker = async () => {
      while (i < ids.length) {
        const id = ids[i++];
        try { out[id] = await SD.details(id); } catch (e) { out[id] = { error: String(e) }; }
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(conc, ids.length)) }, worker));
    return out;
  };

  SD.post = async (attempts) => {
    const token = await SD.csrf();
    let last = '';
    for (const [path, body] of attempts) {
      try {
        const r = await fetch(path, {
          method: 'POST', credentials: 'include',
          headers: Object.assign({}, XHR, { 'X-CSRF-Token': token, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }),
          body: `authenticity_token=${encodeURIComponent(token)}${body ? '&' + body : ''}`,
        });
        if (r.ok) return { ok: true, path };
        last = `HTTP ${r.status}`;
        if (r.status === 429) return { ok: false, error: last, limit: true, retry: +r.headers.get('Retry-After') || 0 };
      } catch (e) { last = String(e); }
    }
    return { ok: false, error: last };
  };

  SD.kudo = (id) => SD.post([[`/feed/activity/${id}/kudo`, '']]);

  SD.commentDirect = async (tpl, id, text) => {
    const enc = { json: JSON.stringify(text).slice(1, -1), form: encodeURIComponent(text), plus: encodeURIComponent(text).replace(/%20/g, '+'), raw: text }[tpl.enc];
    const token = await SD.csrf();
    let body = tpl.body.split('{{TEXT}}').join(enc).split('{{ID}}').join(id).split('{{CSRF}}').join(encodeURIComponent(token || ''));
    const headers = Object.assign({}, XHR, { 'X-CSRF-Token': token });
    if (tpl.ct) headers['Content-Type'] = tpl.ct;
    let r;
    try { r = await fetch(tpl.url.split('{{ID}}').join(id), { method: tpl.method, credentials: 'include', headers, body }); }
    catch (e) { return { ok: false, error: String(e), definite: false }; }
    const t = await r.text().catch(() => '');
    if (r.ok) {
      try { const j = JSON.parse(t); if (j && j.errors && j.errors.length) return { ok: false, error: 'Strava rejected it', definite: true }; } catch (e) {}
      return { ok: true, via: `direct ${r.status}` };
    }
    if (r.status === 429) return { ok: false, error: 'HTTP 429', limit: true, retry: +r.headers.get('Retry-After') || 0 };   // too many: the way of posting is fine, so no second try
    // any other 4xx means Strava refused it, so nothing was posted and the page-based method can be tried safely
    return { ok: false, error: `HTTP ${r.status}`, definite: r.status >= 400 && r.status < 500 };
  };

  SD.sleep = ms => new Promise(r => setTimeout(r, ms));
  SD.waitFor = async (fn, timeout) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) { const v = fn(); if (v) return v; await SD.sleep(250); }
    return null;
  };
  const visible = el => !!(el && (el.offsetParent !== null || el.getClientRects().length));
  const describe = el => [el.placeholder, el.getAttribute('aria-label'), el.getAttribute('data-testid'),
    el.getAttribute('title'), el.name, el.id, el.className, el.value, el.textContent].join(' ');
  const COMMENT_RX = /comment|komentar/i;

  // Record the page's own network calls so we can tell whether Strava accepted the comment.
  SD.bodyStr = (b) => {
    try {
      if (b == null) return null;
      if (typeof b === 'string') return b;
      if (b instanceof URLSearchParams) return b.toString();
      if (typeof FormData !== 'undefined' && b instanceof FormData)
        return new URLSearchParams([...b.entries()].filter(e => typeof e[1] === 'string')).toString();
    } catch (e) {}
    return null;
  };
  SD.ctOf = (h) => {
    try {
      if (!h) return '';
      if (typeof h.get === 'function') return h.get('content-type') || '';
      for (const k of Object.keys(h)) if (k.toLowerCase() === 'content-type') return h[k];
    } catch (e) {}
    return '';
  };

  SD.hookNet = () => {
    if (window.__SDnet) return;
    const log = window.__SDnet = [];
    const of = window.fetch;
    window.fetch = function (input, init) {
      const rec = { url: typeof input === 'string' ? input : (input && input.url), method: ((init && init.method) || (input && input.method) || 'GET').toUpperCase(),
        body: SD.bodyStr(init && init.body), ct: SD.ctOf(init && init.headers) };
      log.push(rec);
      return of.apply(this, arguments).then(r => { rec.status = r.status; return r; }, e => { rec.status = -1; throw e; });
    };
    const oo = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send;
    const oh = XMLHttpRequest.prototype.setRequestHeader;
    XMLHttpRequest.prototype.open = function (m, u) { this.__rec = { method: String(m).toUpperCase(), url: u, ct: '' }; return oo.apply(this, arguments); };
    XMLHttpRequest.prototype.setRequestHeader = function (k, v) { if (this.__rec && String(k).toLowerCase() === 'content-type') this.__rec.ct = v; return oh.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (b) {
      const rec = this.__rec || {}; rec.body = SD.bodyStr(b); log.push(rec);
      this.addEventListener('loadend', () => { rec.status = this.status || -1; });
      return os.apply(this, arguments);
    };
  };

  // ── your own activities: who gave kudos, the comments, and liking a comment ──
  SD.nameOf = (o) => {
    if (!o || typeof o !== 'object') return '';
    const n = o.athleteName || o.athlete_name || o.displayName || o.display_name || o.fullName || o.full_name || o.name
      || [o.firstName || o.firstname || o.first_name, o.lastName || o.lastname || o.last_name].filter(Boolean).join(' ');
    return SD.text(typeof n === 'string' ? n : '');
  };
  SD.avatarOf = (o) => {
    const v = o && (o.avatarUrl || o.avatar_url || o.avatar || o.profile_medium || o.profileMedium || o.profile || o.picture || o.imageUrl);
    return typeof v === 'string' && /^https?:/.test(v) ? v : '';
  };
  SD.person = (o) => {
    const a = (o && (o.athlete || o.user || o.owner)) || o;
    const name = SD.nameOf(a);
    return name ? { id: String(a.id || a.athleteId || a.athlete_id || ''), name, avatar: SD.avatarOf(a) } : null;
  };
  // The longest list of people found under a key matching rx (kudos givers, by default).
  SD.peopleFrom = (o, rx) => {
    const keyRx = rx || /kudo|athletes|people|users|givers/i;
    let best = [];
    const take = (v) => { const list = v.map(SD.person).filter(Boolean); if (list.length > best.length) best = list; };
    if (Array.isArray(o)) take(o);
    // an array counts when its own key, or any key above it, matches (kudos: { athletes: [...] })
    const walk = (v, inside, depth) => {
      if (!v || typeof v !== 'object' || depth > 12) return;
      if (Array.isArray(v)) { v.forEach(x => walk(x, inside, depth + 1)); return; }
      for (const k of Object.keys(v)) {
        const x = v[k], hit = inside || keyRx.test(k);
        if (hit && Array.isArray(x) && x.length && x[0] && typeof x[0] === 'object') take(x);
        walk(x, hit, depth + 1);
      }
    };
    walk(o, false, 0);
    const seen = new Set();
    return best.filter(x => { const key = x.id || x.name; if (seen.has(key)) return false; seen.add(key); return true; });
  };
  SD.peopleFromHtml = (html) => {
    const out = [], seen = new Set(), re = /<a[^>]+href="\/athletes\/(\d+)"[^>]*>([\s\S]{0,600}?)<\/a>/gi;
    let m;
    while ((m = re.exec(html))) {
      const inner = m[2], alt = inner.match(/\balt="([^"]+)"/i) || inner.match(/\btitle="([^"]+)"/i);
      const name = SD.text(alt ? alt[1] : inner);
      if (!name || name.length > 60 || seen.has(m[1])) continue;
      const src = inner.match(/\bsrc="(https?:[^"]+)"/i);
      seen.add(m[1]); out.push({ id: m[1], name, avatar: src ? src[1] : '' });
    }
    return out;
  };
  // Comment text in whatever shape Strava sends it: a string, or rich text as an object or a list of parts
  // ({ text }, { text: { text, mentions } }, [{ type: 'text', text }, { type: 'mention', name }], …), joined as it reads
  SD.plain = (v, d = 0) => {
    if (v == null || d > 8) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return String(v);
    if (Array.isArray(v)) return v.map((x) => SD.plain(x, d + 1)).join('');
    if (typeof v === 'object') {
      for (const k of ['text', 'plainText', 'plain_text', 'value', 'body', 'content', 'markdown', 'html', 'children', 'segments', 'parts', 'display', 'displayName', 'name']) {
        if (v[k] == null) continue;
        const s = SD.plain(v[k], d + 1); if (s) return s;
      }
      if (v.athlete || v.user) return SD.plain(v.athlete || v.user, d + 1);   // a mention with only its person
    }
    return '';
  };
  SD.commentsFrom = (o) => {
    const conv = (c) => {
      if (!c || typeof c !== 'object') return null;
      const text = SD.text(SD.plain(c.text ?? c.body ?? c.content ?? c.comment ?? c.message ?? ''));
      const nested = c.athlete || c.user || c.author || c.commenter;
      const who = SD.person(nested || c);
      if (!text || !who) return null;
      // the author's id: beside the comment (athlete_id) or inside its athlete record, never the comment's own id
      const aid = c.athlete_id ?? c.athleteId ?? c.author_id ?? c.authorId ?? c.user_id ?? c.userId
        ?? (nested && typeof nested === 'object' ? (nested.id ?? nested.athleteId ?? nested.athlete_id) : null);
      const likes = +(c.reactionCount ?? c.reaction_count ?? c.kudosCount ?? c.kudos_count ?? c.likeCount ?? c.likes ?? 0) || 0;
      const liked = !!(c.hasReacted ?? c.has_reacted ?? c.reacted ?? c.hasKudoed ?? c.kudosed ?? c.liked ?? false);
      const at = Date.parse(c.createdAt || c.created_at || c.timestamp || c.date || '');
      return { id: String(c.id ?? c.commentId ?? c.comment_id ?? ''), text, name: who.name, avatar: who.avatar, athleteId: aid != null ? String(aid) : '', likes, liked, at: isNaN(at) ? null : at };
    };
    let best = [];
    const take = (v) => { const list = v.map(conv).filter(Boolean); if (list.length > best.length) best = list; };
    if (Array.isArray(o)) take(o);
    SD.walk(o, (k, v) => { if (Array.isArray(v) && v.length && /comment/i.test(k)) take(v); });
    return best;
  };
  SD.getAny = async (path) => {
    try {
      const r = await fetch(path, { credentials: 'include', headers: XHR });
      if (!r.ok) return null;
      const t = await r.text();
      try { return JSON.parse(t); } catch (e) { return { __html: t }; }
    } catch (e) { return null; }
  };
  // 🔔 What Strava's bell shows: a list whose texts are bits of HTML (names in <strong>).
  SD.notifications = async () => {
    let r;
    try { r = await fetch('/frontend/athlete/notifications', { credentials: 'include', headers: XHR }); } catch (e) { return { ok: false, why: 'no connection' }; }
    const body = await r.text(); let j = null; try { j = JSON.parse(body); } catch (e) {}
    const arr = Array.isArray(j) ? j : j && typeof j === 'object' ? Object.values(j).find(Array.isArray) : null;
    if (!r.ok || !arr) return { ok: false, why: `HTTP ${r.status}${j ? ', keys ' + Object.keys(j).slice(0, 6).join(' ') : ', not data'}` };
    const parts = (html) => {
      const out = [], doc = new DOMParser().parseFromString(String(html == null ? '' : html), 'text/html');
      const go = (n, b) => n.childNodes.forEach(c => {
        if (c.nodeType === 3) { const t = c.nodeValue.replace(/\s+/g, ' '); if (!t) return; const p = out[out.length - 1]; if (p && p.b === b) p.t += t; else out.push({ t, b }); }
        else if (c.nodeType === 1 && !/^(script|style)$/i.test(c.tagName)) go(c, b || /^(strong|b)$/i.test(c.tagName));
      });
      go(doc.body, false);
      if (out.length) { out[0].t = out[0].t.trimStart(); out[out.length - 1].t = out[out.length - 1].t.trimEnd(); }
      return out.filter(p => p.t);
    };
    const items = [];
    for (const n of arr) {
      if (!n || typeof n !== 'object') continue;
      let ps = parts(n.text ?? n.message ?? n.body); if (!ps.length) ps = parts(n.title); if (!ps.length) continue;
      const link = String(n.actionable_link ?? n.link ?? n.url ?? '').replace(/^https:\/\/(www\.)?strava\.com(?=\/)/, '');
      const when = SD.text(n.display_date ?? n.created_at ?? n.date ?? ''), icon = String(n.icon ?? n.image ?? '');
      items.push({ id: String(n.id ?? (link + '|' + ps.map(p => p.t).join('').slice(0, 120))), cat: String(n.category ?? n.type ?? ''), parts: ps, icon: /^https:\/\//.test(icon) ? icon : '', link: /^\/(?!\/)/.test(link) ? link : '', when, unread: n.read === false || n.read === 'false' });
    }
    return items.length || !arr.length ? { ok: true, items } : { ok: false, why: 'unknown items, keys ' + Object.keys(arr[0] || {}).slice(0, 10).join(' ') };
  };
  SD.notificationCount = async () => {
    const d = await SD.getAny('/frontend/athlete/notifications/num_new_notifications');
    const n = typeof d === 'number' ? d : d && !d.__html ? Number(d.num_new_notifications ?? d.count) : NaN;
    return isNaN(n) ? null : n;
  };
  SD.notificationsRead = async () => {
    const token = await SD.csrf();
    try { const r = await fetch('/frontend/athlete/notifications/mark_all_read', { method: 'POST', credentials: 'include', headers: Object.assign({}, XHR, { 'X-CSRF-Token': token }) }); return { ok: r.ok, status: r.status }; }
    catch (e) { return { ok: false, status: 0 }; }
  };
  // The comments of one activity: Strava's comment endpoints first, then the page's own data.
  SD.commentsOf = async (id) => {
    for (const path of [`/feed/activity/${id}/comments`, `/activities/${id}/comments`]) {
      const d = await SD.getAny(path);
      if (!d || d.__html) continue;
      const list = SD.commentsFrom(d);
      if (list.length) return list;
    }
    const d = await SD.getAny(`/activities/${id}`);
    const nd = d && d.__html ? d.__html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/) : null;
    try { return nd ? SD.commentsFrom(JSON.parse(nd[1])) : []; } catch (e) { return []; }
  };
  // Your name as Strava shows it: profile settings first, then your athlete page.
  SD.whoAmI = async (id) => {
    const grab = (html, re) => { const m = html.match(re); return m ? SD.text(m[1]) : ''; };
    let d = await SD.getAny('/settings/profile');
    let html = d && d.__html ? d.__html : '';
    const first = grab(html, /name="athlete\[firstname\]"[^>]*value="([^"]*)"/i), last = grab(html, /name="athlete\[lastname\]"[^>]*value="([^"]*)"/i);
    if (first) return { name: [first, last].filter(Boolean).join(' ') };
    if (id) {
      d = await SD.getAny(`/athletes/${id}`);
      html = d && d.__html ? d.__html : '';
      const t = grab(html, /<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i) || grab(html, /<title>([^<]+)<\/title>/i);
      const name = t.split('|')[0].replace(/strava/i, '').trim();
      if (name) return { name };
    }
    return { name: '' };
  };
  // Your comments on an activity page as Strava draws it, found by the link to your own profile.
  SD.myCommentsOnPage = async (me, myName) => {
    const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim();
    const linkRx = new RegExp(`/athletes/${me}(?![0-9])`);
    const zone = '[class*="omment"],[data-testid*="omment"],[id*="omment"],[aria-label*="omment"]';
    const chrome = 'header, nav, [role="navigation"], [role="banner"], footer';
    const mine = () => {
      const all = [...document.querySelectorAll('a[href*="/athletes/"]')].filter(a => linkRx.test(a.getAttribute('href') || '') && !a.closest(chrome));
      return document.querySelector(zone) ? all.filter(a => a.closest(zone)) : all;   // inside the comments area when the page marks one
    };
    await SD.waitFor(() => document.readyState === 'complete' && document.body && document.body.innerText.length > 200, 8000);
    const more = [...document.querySelectorAll('button, a, [role="button"]')].find(b => visible(b) && /(view|show|see)\s+(all|more|\d+)[^]*comment|more comments/i.test(describe(b)));
    if (more) { try { more.click(); } catch (e) {} }
    await SD.waitFor(() => mine().length > 0, 4000);
    await new Promise(r => setTimeout(r, 300));
    const first = String(myName || '').split(/\s+/)[0].toLowerCase();
    const META = /^(\d+\s*(s|m|min|mins|h|hr|hrs|d|w|mo|y)\b.*|.*\bago|like|liked|unlike|reply|report|delete|edit|translate|see translation|\d+|·|•|and \d+ others?|gave kudos)$/i;
    const out = [], seen = new Set();
    // the words of a block, leaving out buttons (Like, Reply), profile links (names) and timestamps
    const words = (box) => {
      const parts = [], w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = w.nextNode())) {
        if (node.parentElement && node.parentElement.closest('button, [role="button"], a[href*="/athletes/"], time, script, style, svg')) continue;
        const t = norm(node.nodeValue);
        if (t && !META.test(t) && !(first && t.toLowerCase().startsWith(first) && t.split(' ').length <= 3)) parts.push(t);
      }
      return parts.join(' ');
    };
    for (const a of mine()) {
      let box = a.parentElement, text = '';
      for (let i = 0; i < 6 && box; i++, box = box.parentElement) {
        if (box.querySelectorAll('a[href*="/athletes/"]').length > 3) break;   // a list of people (kudos), not one comment
        const t = words(box);
        if (t.length >= 2) { text = t; break; }
      }
      if (text && text.length <= 600 && !seen.has(text)) { seen.add(text); out.push(text); }
    }
    return out;
  };
  // Comments for many activities, a few at a time (used by "Learn my style").
  SD.commentsMany = async (ids, conc) => {
    const out = {};
    for (let i = 0; i < ids.length; i += conc) {
      await Promise.all(ids.slice(i, i + conc).map(async (id) => { try { out[id] = await SD.commentsOf(id); } catch (e) { out[id] = []; } }));
    }
    return out;
  };
  // Who gave kudos and the comments for one activity, from whichever Strava source answers.
  SD.social = async (id) => {
    const out = { kudoers: [], comments: [], from: [] };
    for (const path of [`/feed/activity/${id}/kudos`, `/activities/${id}/kudos`]) {
      const d = await SD.getAny(path);
      if (!d) continue;
      const list = d.__html ? SD.peopleFromHtml(d.__html) : SD.peopleFrom(d);
      if (list.length) { out.kudoers = list; out.from.push(path); break; }
    }
    for (const path of [`/feed/activity/${id}/comments`, `/activities/${id}/comments`]) {
      const d = await SD.getAny(path);
      if (!d || d.__html) continue;
      const list = SD.commentsFrom(d);
      if (list.length) { out.comments = list; out.from.push(path); break; }
    }
    if (!out.kudoers.length || !out.comments.length) {
      const d = await SD.getAny(`/activities/${id}`);
      const html = d && d.__html ? d.__html : '';
      const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      let j = null;
      try { if (nd) j = JSON.parse(nd[1]); } catch (e) {}
      if (j && !out.kudoers.length) { const list = SD.peopleFrom(j, /kudo/i); if (list.length) { out.kudoers = list; out.from.push('page'); } }
      if (j && !out.comments.length) { const list = SD.commentsFrom(j); if (list.length) { out.comments = list; out.from.push('page'); } }
    }
    return out;
  };
  // Replays the like request Strava's page sent before (learned once, like comment posting).
  SD.likeDirect = async (tpl, aid, cid) => {
    const token = await SD.csrf();
    const fill = (x) => String(x || '').split('{{CID}}').join(cid).split('{{ID}}').join(aid).split('{{CSRF}}').join(encodeURIComponent(token || ''));
    const headers = Object.assign({}, XHR, { 'X-CSRF-Token': token });
    if (tpl.ct) headers['Content-Type'] = tpl.ct;
    let r;
    try { r = await fetch(fill(tpl.url), { method: tpl.method, credentials: 'include', headers, body: tpl.body ? fill(tpl.body) : undefined }); }
    catch (e) { return { ok: false, error: String(e), definite: false }; }
    if (r.ok) return { ok: true, via: `direct ${r.status}` };
    if (r.status === 429) return { ok: false, error: 'HTTP 429', limit: true, retry: +r.headers.get('Retry-After') || 0 };
    return { ok: false, error: `HTTP ${r.status}`, definite: r.status >= 400 && r.status < 500 };
  };
  // Likes (or unlikes) one comment with Strava's own button on the activity page.
  SD.likeCommentViaUI = async (text, on) => {
    SD.hookNet();
    const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim();
    const want = norm(text).slice(0, 60);
    const find = () => {
      const els = [...document.querySelectorAll('li, article, div, section')].filter(el => visible(el) && norm(el.textContent).includes(want));
      els.sort((a, b) => a.textContent.length - b.textContent.length);
      return els[0] || null;
    };
    let el = await SD.waitFor(find, 8000);
    if (!el) {
      const more = [...document.querySelectorAll('button, a, [role="button"]')].find(b => visible(b) && COMMENT_RX.test(describe(b)));
      if (more) { more.click(); el = await SD.waitFor(find, 5000); }
    }
    if (!el) return { ok: false, error: 'that comment wasn’t found on Strava’s page' };
    const LIKE_RX = /like|kudo|react|heart|patinka|patiko|gef.llt|j.aime/i;
    // climb from the comment's text to its own like button; stop when more than one is in reach,
    // so a neighbouring comment's button is never pressed by mistake
    let btn = null, box = el;
    for (let i = 0; i < 5 && box && !btn; i++, box = box.parentElement) {
      const likes = [...box.querySelectorAll('button, [role="button"]')].filter(b => visible(b) && LIKE_RX.test(describe(b)) && !/reply|share|report|delete/i.test(describe(b)));
      if (likes.length > 1) return { ok: false, error: 'couldn’t tell which like button belongs to that comment' };
      btn = likes[0] || null;
    }
    if (!btn) return { ok: false, unsupported: true, error: 'Strava shows no like button for comments here' };
    const pressed = (b) => b.getAttribute('aria-pressed') === 'true' || /\b(liked|selected|active|is-active|filled)\b/i.test(String(b.className));
    if (pressed(btn) === on) return { ok: true, via: 'already' };
    window.__SDnet.length = 0;
    btn.click();
    const req = await SD.waitFor(() => window.__SDnet.find(r => r.method !== 'GET' && r.status), 10000);
    if (req && req.status >= 200 && req.status < 300) return { ok: true, via: `${req.method} ${req.url}`, req: { method: req.method, url: String(req.url), body: req.body || null, ct: req.ct || '' } };
    return { ok: false, error: req ? `Strava answered HTTP ${req.status}` : 'Strava did not respond', limit: !!req && req.status === 429 };
  };

  SD.findCommentBox = () => [...document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]')]
    .find(el => visible(el) && COMMENT_RX.test(describe(el)));

  SD.commentViaUI = async (text) => {
    SD.hookNet();
    let box = await SD.waitFor(SD.findCommentBox, 6000);
    if (!box) {
      const opener = [...document.querySelectorAll('button, a, [role="button"]')]
        .find(b => visible(b) && COMMENT_RX.test(describe(b)) && !/kudo/i.test(describe(b)));
      if (opener) { opener.click(); box = await SD.waitFor(SD.findCommentBox, 5000); }
    }
    if (!box) return { ok: false, error: 'the comment box was not found on the activity page' };

    box.scrollIntoView({ block: 'center' });
    box.focus();
    if (box.isContentEditable) {
      document.execCommand('selectAll', false, null);
      document.execCommand('insertText', false, text);
    } else {
      const proto = box.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(box, text);
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await SD.sleep(400);

    window.__SDnet.length = 0;
    let scope = box.closest('form') || box.parentElement;
    let btn = null;
    for (let i = 0; i < 5 && scope && !btn; i++, scope = scope.parentElement) {
      btn = [...scope.querySelectorAll('button, input[type="submit"]')].find(b => visible(b) && !b.disabled &&
        (b.type === 'submit' || /post|send|publish|submit|skelbti|siųsti|komentuoti/i.test(describe(b))) && !/kudo|cancel|atšaukti/i.test(describe(b)));
    }
    if (btn) btn.click();
    else box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));

    const forms = [text, encodeURIComponent(text), encodeURIComponent(text).replace(/%20/g, '+'), JSON.stringify(text).slice(1, -1)];
    const carries = r => r.method !== 'GET' && ((r.body && forms.some(f => r.body.includes(f))) || /comment/i.test(String(r.url)));
    const req = await SD.waitFor(() => window.__SDnet.find(r => carries(r) && r.status), 12000);
    if (req && req.status >= 200 && req.status < 300)
      return { ok: true, via: `${req.method} ${req.url}`, req: { method: req.method, url: String(req.url), body: req.body || null, ct: req.ct || '' } };
    await SD.sleep(800);
    const left = box.isContentEditable ? box.textContent : box.value;
    if (!String(left || '').includes(text) && document.body.innerText.includes(text)) return { ok: true, via: 'page' };
    return { ok: false, error: req ? `Strava answered HTTP ${req.status}` : 'Strava did not send the comment', limit: !!req && req.status === 429 };
  };

  window.__SD = SD;
}

// ───────────────────────────── rendering ─────────────────────────────

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function initials(n) { return String(n || '?').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase(); }

function emoji(t) {
  t = String(t || '').toLowerCase();
  if (/trail/.test(t)) return '⛰️';
  if (/run/.test(t)) return '🏃';
  if (/ride|bike|cycl/.test(t)) return '🚴';
  if (/swim/.test(t)) return '🏊';
  if (/walk/.test(t)) return '🚶';
  if (/hike/.test(t)) return '🥾';
  if (/ski|snowboard/.test(t)) return '⛷️';
  if (/row|kayak|canoe|paddle/.test(t)) return '🚣';
  if (/yoga|pilates/.test(t)) return '🧘';
  if (/weight|workout|crossfit|hiit|strength/.test(t)) return '🏋️';
  if (/tennis|padel|squash|badminton/.test(t)) return '🎾';
  return '⚡';
}

function dayLabel(t) {
  const df = new DateFormatter(); df.dateFormat = 'EEE d MMM, HH:mm';
  return df.string(new Date(t));
}

function daysNav(current) {
  const df = new DateFormatter(); df.dateFormat = 'EEE d';
  const chips = [];
  for (let i = 0; i < cfg('daysInPicker'); i++) {
    const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i);
    const label = i === 0 ? 'Today' : i === 1 ? 'Yesterday' : df.string(d);
    chips.push(`<button class="day${i === current ? ' on' : ''}" data-day="${i}"${i === current ? ' aria-current="date"' : ''}>${esc(label)}</button>`);
  }
  return `<nav class="seg" aria-label="Choose day">${chips.join('')}</nav>`;
}

// App logo: the route digest. A route from a teal start dot to a rose finish dot, with two faint digest lines,
// on its dark tile (#0E1116). Same geometry as docs/logo.svg, docs/icon-1024.png and the launch screen.
const LOGO_PARTS = '<path d="M140 162 H196 M152 186 H196" fill="none" stroke="#F6F7F9" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round"/>'
  + '<path d="M62 184 C62 138 112 150 120 120 C128 90 176 102 176 58" fill="none" stroke="#F6F7F9" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
  + '<circle cx="176" cy="56" r="20" fill="#FB7185" stroke="#0E1116" stroke-width="8"/>'
  + '<circle cx="62" cy="184" r="12" fill="#2DD4BF"/>';
const LOGO = '<svg viewBox="0 0 240 240" aria-hidden="true">' + LOGO_PARTS + '</svg>';

// Header icons: same size, same stroke, drawn in the text colour (Feather icons, MIT licence).
const ICON_GEAR = '<svg class="hico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';   // Settings (sliders)
const ICON_BELL = '<svg class="hico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
const ICON_STORY = '<svg class="hico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
const ICON_REFRESH = '<svg class="hico" viewBox="0 0 24 24" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';

// Sticky app header: brand row, then day switcher + "kudos to all", always within reach.
function appHeader(daysBack, open, people) {
  const all = !people ? ''
    : open > 0 ? `<button class="allk" data-act="kudo-all" data-label="👍 All ${open}" aria-label="Give kudos to all ${open}, one each">👍 All ${open}</button><button class="allk emo" data-act="emoji-open" aria-label="Emoji comments for people waiting for your kudos">😀</button>`
    : `<button class="allk done" disabled aria-label="Everyone has your kudos">✓ All</button>`;
  return `<header class="hdr">
    <div class="brand"><span class="brand-mark">${LOGO}</span><span class="brand-name">Daily <span class="x">Digest</span></span>
      <button class="hbtn hbell" data-act="notes" aria-label="Notifications${bellNew ? `, ${bellNew} new` : ''}">${ICON_BELL}<i id="belln"${bellNew ? '' : ' hidden'}>${bellNew > 99 ? '99+' : bellNew}</i></button><button class="hbtn" data-act="settings" aria-label="Settings">${ICON_GEAR}</button><button class="hbtn" data-act="refresh" aria-label="Refresh">${ICON_REFRESH}</button></div>
    <div class="hrow">${people ? `<button class="hbtn hstory" data-act="story" aria-label="Tell the day’s story">${ICON_STORY}</button>` : ''}${daysNav(daysBack)}${all}</div>
    <div id="st" class="loadst" aria-live="polite"></div>
  </header>`;
}

function summaryText(people, count) {
  const prs = people.reduce((n, p) => n + p.acts.reduce((m, a) => m + (a.ach.prs || 0), 0), 0);
  const birds = people.filter(p => p.early).length;
  return `${people.length} ${people.length === 1 ? 'person' : 'people'}, ${count} ${count === 1 ? 'activity' : 'activities'}${prs ? `, ${prs} PR${prs > 1 ? 's' : ''}` : ''}${birds ? `, ${birds} early riser${birds > 1 ? 's' : ''}` : ''}`;
}

// "Today 06:42", "Yesterday 19:05"
function mineWhen(a) {
  const t = a.ts || a.start;
  if (!t) return '';
  const day = t >= +dayBounds(0).dayStart ? 'Today' : 'Yesterday';
  return a.clock ? `${day} ${fmtClock(a.clock)}` : day;
}
function mineLine(a) {
  const dist = a.km ? `${a.km.value.toFixed(1)} ${a.km.unit}` : ((a.stats || []).find(x => RX.time.test(x.label)) || {}).value;
  const pace = ((a.stats || []).find(x => RX.pace.test(x.label)) || {}).value;
  return [mineWhen(a), dist, pace].filter(Boolean).join(', ');
}
function agoLabel(t) {
  if (!t) return '';
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
}
// Your latest activities, above everyone else's. Hidden when you have none today or yesterday.
function mineHtml(list) {
  if (!list || !list.length) return '<div id="mine" hidden></div>';
  const tiles = list.map(a => {
    const name = a.name || a.type || 'Activity', when = mineWhen(a);
    const sub = list.length === 1 ? [when, a.km ? `${a.km.value.toFixed(1)} ${a.km.unit}` : ''].filter(Boolean).join(', ') : when;
    return `<div class="mtw"><button class="mt" data-mine="${esc(a.id)}" data-name="${esc(name)}" data-emoji="${esc(emoji(a.type))}" data-line="${esc(mineLine(a))}" data-kudos="${+a.kudos || 0}" data-comments="${+a.comments || 0}" aria-label="${esc(name)}, ${+a.kudos || 0} kudos, ${+a.comments || 0} comments">
      <span class="mic" aria-hidden="true">${emoji(a.type)}</span>
      <span class="mtx"><b>${esc(name)}</b><small>${esc(sub)}</small></span>
      <span class="mcn"><span>👍 <b>${+a.kudos || 0}</b></span><span>💬 <b>${+a.comments || 0}</b></span></span></button><button class="mph" data-act="mine-photo" aria-label="AI photo with your stats: ${esc(name)}"><span aria-hidden="true">📸</span></button></div>`;
  }).join('');
  return `<section id="mine" class="${list.length > 3 ? 'many' : `n${list.length}`}" aria-label="Your activities"><div class="mineh"><span>Your activities</span><small>Today &amp; yesterday</small></div><div class="minet">${tiles}</div></section>`;
}

// Before this hour, an empty "today" opens yesterday instead.
const NIGHT_UNTIL = 6;

function renderDigest({ dayStart, daysBack, scan, people, count, mine, night }) {
  const df = new DateFormatter(); df.dateFormat = 'EEEE, d MMMM';
  const summary = summaryText(people, count);
  const open = people.filter(p => !p.kudoed && !p.skip && p.primary.canKudo).length;
  const waiting = people.filter(p => !p.kudoed && !p.skip), skipped = people.filter(p => p.skip), given = people.filter(p => p.kudoed);
  const section = (title, list, cls) => list.length
    ? `<h2 class="sec ${cls}">${title}<span>${list.length}</span></h2>${list.map(personHtml).join('')}` : '';
  const body = people.length
    ? section('Waiting for your kudos', waiting, 'todo') + section('Kudos given', given, 'given') + section('Left out', skipped, 'skip')
    : `<div class="center"><svg class="idleMark" viewBox="0 0 240 240" role="img" aria-label="Daily Digest logo">${LOGO_PARTS}</svg>Nobody you follow has posted ${daysBack ? 'on that day' : 'yet today'}.<br><br><button class="ghost" data-act="refresh">Check again</button>${scanNote(scan)}</div>`;
  return page(`
    ${appHeader(daysBack, open, people.length)}
    <div class="top"><div><h1>${esc(df.string(dayStart))}</h1><div class="sub">${esc(summary)}</div></div></div>
    ${night ? `<section id="nightnote" role="status"><span aria-hidden="true">🌙</span><p>It’s just after midnight and nobody has posted today yet, so here’s yesterday.</p><button class="ghost small" data-day="0">Show today</button></section>` : ''}
    ${usageAvailable() && !settings.usageAsked && !settings.shareUsage ? `<section id="usageask" aria-label="Anonymous usage"><b>Help improve Daily Digest?</b><p>Share anonymous counts, like app opens, kudos given and AI features used. Never names, comments, photos or your Strava account. You can change this in Settings.</p><div class="uabtns"><button data-act="usage-yes">Yes, share</button><button class="ghost" data-act="usage-no">No thanks</button></div></section>` : ''}
    ${mineHtml(mine || [])}
    ${body}
    <p class="ver">Daily Digest v${VERSION}</p>`);
}

function scanNote(scan) {
  if (!scan) return '';
  const at = t => (t ? dayLabel(t) : 'unknown');
  return `<p class="scan">Read ${scan.pages} feed page${scan.pages === 1 ? '' : 's'} (${scan.entries} posts), feed reached ${esc(at(scan.position))}, oldest activity ${esc(at(scan.oldest))}. Stopped because ${esc(scan.stop)}.</p>`;
}

// What's inside an activity, as small chips: distance (or time), achievements, photos.
function actIndicators(a) {
  const out = [];
  if (a.km) out.push(`<span class="ic${longRun(a) ? ' long' : ''}">📏 ${esc(a.km.value.toFixed(1))} ${esc(a.km.unit)}</span>`);
  else { const t = (a.stats || []).find(x => RX.time.test(x.label)); if (t) out.push(`<span class="ic">⏱ ${esc(t.value)}</span>`); }
  const pace = (a.stats || []).find(x => RX.pace.test(x.label));
  if (pace) out.push(`<span class="ic">👟 ${esc(pace.value)}</span>`);
  const ach = Math.max(a.ach.total || 0, a.ach.prs || 0);
  if (ach) out.push(`<span class="ic${a.ach.prs ? ' gold' : ''}">🏆 ${ach}</span>`);
  if (a.photos.length) out.push(`<span class="ic">📷 ${a.photos.length}</span>`);
  return out.join('');
}

// The same, totalled for one athlete's day (Tiny layout).
function personIndicators(p) {
  const out = [], ach = p.acts.reduce((n, a) => n + Math.max(a.ach.total || 0, a.ach.prs || 0), 0);
  const prs = p.acts.some(a => a.ach.prs);   // photos have their own preview button (tinyPhotos)
  if (p.total) out.push(`<span class="ic${p.acts.some(longRun) ? ' long' : ''}">📏 ${esc(p.total)}</span>`);
  else { const t = (p.primary.stats || []).find(x => RX.time.test(x.label)); if (t) out.push(`<span class="ic">⏱ ${esc(t.value)}</span>`); }
  const pace = (p.primary.stats || []).find(x => RX.pace.test(x.label));
  if (pace) out.push(`<span class="ic" title="${esc(pace.value)}">👟 ${esc(String(pace.value).replace(/\s*\/\s*\w+$/, ''))}</span>`);   // Tiny is tight: 4:38 rather than 4:38 /km
  if (ach) out.push(`<span class="ic${prs ? ' gold' : ''}">🏆 ${ach}</span>`);
  return out.join('');
}

// The activity's country only (no city), with its flag: from Strava's country field, else the last part of the location.
let COUNTRY_CODES = null;
function countryCodes() {
  if (COUNTRY_CODES) return COUNTRY_CODES;
  COUNTRY_CODES = { usa: 'US', 'u.s.': 'US', uk: 'GB', 'great britain': 'GB', england: 'GB', scotland: 'GB', wales: 'GB', 'czech republic': 'CZ', holland: 'NL', 'the netherlands': 'NL',
    lithuania: 'LT', lietuva: 'LT', latvia: 'LV', latvija: 'LV', estonia: 'EE', eesti: 'EE', poland: 'PL', lenkija: 'PL', germany: 'DE', vokietija: 'DE' };   // also without Intl
  try {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const names = ['en', 'lt'].map(l => new Intl.DisplayNames([l], { type: 'region' }));
    for (const x of A) for (const y of A) {
      const code = x + y;
      if (/^(FX|EU|EZ|UN|QO|XA|XB|ZZ)$/.test(code)) continue;   // not countries with a flag of their own (FX "Metropolitan France" would show as F X)
      for (const dn of names) { const n = dn.of(code), k = n && n.toLowerCase(); if (n && n !== code && !COUNTRY_CODES[k]) COUNTRY_CODES[k] = code; }
    }
  } catch (e) { console.warn('Country names: ' + e.message); }
  return COUNTRY_CODES;
}
// Strava often writes only "City, Region": the region's word or the time zone still tell the country.
const REGION_WORDS = [[/apskritis|savivaldyb/i, 'LT'], [/novads/i, 'LV'], [/maakond/i, 'EE'], [/województwo|voivodeship/i, 'PL']];
const TZ_COUNTRY = {
  'Europe/Vilnius': 'LT', 'Europe/Riga': 'LV', 'Europe/Tallinn': 'EE', 'Europe/Warsaw': 'PL', 'Europe/Berlin': 'DE', 'Europe/London': 'GB', 'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Luxembourg': 'LU',
  'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Prague': 'CZ', 'Europe/Bratislava': 'SK', 'Europe/Budapest': 'HU', 'Europe/Ljubljana': 'SI', 'Europe/Zagreb': 'HR',
  'Europe/Belgrade': 'RS', 'Europe/Bucharest': 'RO', 'Europe/Sofia': 'BG', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR', 'Europe/Kyiv': 'UA', 'Europe/Kiev': 'UA',
  'Europe/Minsk': 'BY', 'Europe/Helsinki': 'FI', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Atlantic/Reykjavik': 'IS', 'Asia/Tbilisi': 'GE',
  'Asia/Dubai': 'AE', 'Asia/Tokyo': 'JP', 'Asia/Singapore': 'SG', 'Asia/Bangkok': 'TH', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Pacific/Auckland': 'NZ',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
};
function countryOf(a) {
  const codes = countryCodes(), parts = String((a && a.location) || '').split(',').map(x => x.trim()).filter(Boolean);
  let raw = String((a && a.country) || '').trim();
  if (!raw && parts.length) { const last = parts[parts.length - 1]; if (codes[last.toLowerCase()] || parts.length >= 3) raw = last; }
  if (!raw && parts.length) { const hit = REGION_WORDS.find(([rx]) => parts.some(p => rx.test(p))); if (hit) raw = hit[1]; }
  if (!raw && a && a.tz && TZ_COUNTRY[a.tz]) raw = TZ_COUNTRY[a.tz];
  if (!raw) return null;
  const code = codes[raw.toLowerCase()] || (/^[A-Z]{2}$/.test(raw) ? raw : '');
  let name = raw;
  if (code) try { name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || raw; } catch (e) {}
  const flag = code ? String.fromCodePoint(...[...code].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '📍';
  return { name, flag, code };
}

const tinyCountry = (a) => { const c = countryOf(a); return c ? `<span class="tcty" title="${esc(c.name)}" aria-label="${esc(c.name)}">${c.flag}<span class="tcn"> ${esc(c.name)}</span></span>` : ''; };
// Tiny rows: the weather (when Strava has it) above a 💬 that opens the comment sheet straight away.
function tinySide(a) {
  const w = weatherChip(a), first = esc(String(a.athleteName || '').split(/\s+/)[0] || 'them'), pid = String(personKey(a)), mark = emojiMark(pid).short;
  return `<span class="tside">${w ? `<span class="twx" role="img" aria-label="${esc(w.label)}" title="${esc(w.label)}">${w.e}${w.t ? `<i>${esc(w.t)}</i>` : ''}</span>` : ''}`
    + `<button class="tcm" data-tcomment="${esc(a.id)}" aria-label="Comment on ${first}’s ${esc(a.name || a.type || 'activity')}">💬<i class="tlast" data-tlast="${esc(pid)}"${mark ? '' : ' hidden'}>${esc(mark)}</i></button></span>`;
}
// Tiny rows: the day's photos as a small preview above the ⌄; a tap opens them all full screen.
function tinyPhotos(p) {
  const pics = p.acts.reduce((l, a) => l.concat(a.photos), []); if (!pics.length) return '';
  const first = esc(String(p.name || '').split(/\s+/)[0] || 'them');
  return `<button class="tph" data-tphotos="${esc(p.id)}" aria-label="See ${pics.length === 1 ? 'the photo' : pics.length + ' photos'} from ${first}"><img src="${esc(pics[0])}" alt="" loading="lazy" onerror="this.remove()">${pics.length > 1 ? `<i>${pics.length}</i>` : ''}</button>`;
}
// The weather Strava stored, as an emoji and a temperature for the Tiny rows (null when there is none).
function weatherChip(a) {
  if (!a || (!a.weather && !a.weatherText)) return null;
  const w = a.weather || {};
  const said = [a.weatherText, ...Object.entries(w).filter(([k, v]) => typeof v === 'string' && !/time|date|zone|unit/i.test(k)).map(([, v]) => v)].join(' ').toLowerCase();
  let temp = null, feels = null;
  for (const [k, v] of Object.entries(w)) {
    if (!isFinite(+v) || typeof v === 'boolean') continue;
    if (/feel|apparent/i.test(k)) { if (feels == null) feels = +v; }
    else if (/temp/i.test(k) && !/dew|min|max/i.test(k) && temp == null) temp = +v;
  }
  if (temp == null) { const m = String(a.weatherText || '').match(/(-?\d+(?:[.,]\d)?)\s*(?:°|℃)/); if (m) temp = +m[1].replace(',', '.'); }
  if (feels == null) { const m = String(a.weatherText || '').match(/feels like\s*(-?\d+(?:[.,]\d)?)/i); if (m) feels = +m[1].replace(',', '.'); }
  const has = (rx) => rx.test(said);
  const [e, word] = has(/thunder|storm|perkūn/) ? ['⛈️', 'storm'] : has(/snow|sleet|snieg|šlapdrib/) ? ['❄️', 'snow'] : has(/rain|drizzle|shower|lietu|lyja/) ? ['🌧️', 'rain']
    : has(/fog|mist|haze|rūk/) ? ['🌫️', 'fog'] : has(/partly|few clouds|scattered|mostly sunny|dalinai/) ? ['⛅', 'partly cloudy'] : has(/overcast|cloud|debes/) ? ['☁️', 'cloudy']
    : has(/clear|sunny|sun\b|giedr|saul/) ? ['☀️', 'clear'] : has(/wind|breez|vėj/) ? ['💨', 'windy'] : ['🌡️', ''];
  if (e === '🌡️' && temp == null) return null;
  const t = temp != null ? Math.round(temp) + '°' : '';
  const label = ['Weather', word, t, feels != null && Math.round(feels) !== Math.round(temp) ? `feels like ${Math.round(feels)}°` : ''].filter(Boolean).join(', ');
  return { e, t, label };
}

function personHtml(p) {
  const pid = esc(p.id);
  const profile = /^\d+$/.test(p.id) ? ` data-athlete="${pid}"` : '';
  const avatar = p.avatar && !/avatar\/athlete/.test(p.avatar)
    ? `<img class="av" src="${esc(p.avatar)}"${profile}>`
    : `<div class="av ph"${profile}>${esc(initials(p.name))}</div>`;
  // every layout: an early riser's club (4, 5 or 6 AM) sits as a tag on the photo's lower edge
  const face = p.early
    ? `<span class="avw">${avatar}<span class="avtag ${p.early.cls}" role="img" aria-label="${esc(p.early.label)}" title="${esc(p.early.icon + ' ' + p.early.label)}">${esc(p.early.label.replace(/ club$/, ''))}</span></span>`
    : avatar;
  const sub = `${p.acts.length} ${p.acts.length > 1 ? 'activities' : 'activity'}${p.total ? `, ${esc(p.total)}` : ''}`;
  const mark = emojiMark(p.id), first = esc(String(p.name || '').split(/\s+/)[0] || 'them');
  const chip = (long) => `<button class="echip${long ? ' long' : ''}" data-act="person" data-epid="${pid}" data-first="${first}" aria-label="Emoji comments for ${first}: ${esc(mark.long)}">${esc(long ? mark.long : mark.short || '😀')}</button>`;
  const btn = p.primary.canKudo
    ? `<button class="kudo person-k${p.kudoed ? ' done' : ''}" data-kudo="${esc(p.primary.id)}" data-pid="${pid}"${p.kudoed ? ' disabled' : ''}>${p.kudoed ? '✓ Kudos given' : '👍 Kudos'}</button>`
    : '';
  if (settings.density === 'tiny') {   // one line per athlete; the full activities stay in the DOM for the details sheet and comments
    const a = p.primary;
    return `<section class="person tiny" data-pid="${pid}" data-rule="${p.rule || ''}" data-rank="${p.rank}" data-t="${p.rank === 0 ? p.firstEarly : p.latest}"${p.kudoed ? ' data-counted="1"' : ''}>
    <header>${face}<div class="pn" data-expandp="${pid}" role="button" aria-expanded="false"><b>${esc(p.name)}</b><span class="tline"><span class="ttx">${emoji(a.type)} ${esc(a.name || a.type || '')}${p.acts.length > 1 ? ` <span class="more">+${p.acts.length - 1} more</span>` : ''}</span>${tinyCountry(a)}</span><span class="ind">${personIndicators(p)}</span></div>${tinySide(a)}<span class="tmore">${tinyPhotos(p)}<span class="chev" data-expandp="${pid}" aria-hidden="true">⌄</span></span>${btn}</header>
    <div class="tacts" hidden>${p.acts.map(x => actHtml(x, p)).join('')}<div class="pline"><small>Last emoji comment</small>${chip(true)}</div></div>
  </section>`;
  }
  return `<section class="person" data-pid="${pid}" data-rule="${p.rule || ''}" data-rank="${p.rank}" data-t="${p.rank === 0 ? p.firstEarly : p.latest}"${p.kudoed ? ' data-counted="1"' : ''}>
    <header>${face}<div class="pn"><b>${esc(p.name)}</b><span class="psub"><span>${sub}</span>${chip(false)}</span></div>${btn}</header>
    ${p.acts.map(a => actHtml(a, p)).join('')}
  </section>`;
}

function actHtml(a, p) {
  const id = esc(a.id);
  const fallback = String(a.when || '').replace(/^(today|šiandien)\s*(at|)\s*/i, '');
  const df = new DateFormatter(); df.dateFormat = 'MMM d';
  const date = a.ts ? df.string(new Date(a.ts)) : '';
  const when = date
    ? `<span class="clk">${esc(date)}${a.clock ? `, ${fmtClock(a.clock)}` : ''}</span>`
    : (a.clock ? `<span class="clk">${fmtClock(a.clock)}</span>` : esc(fallback));
  const meta = [when, esc(a.location)].filter(Boolean).join(', ');
  const e = early(a);
  const long = longRun(a);
  const stats = a.stats.map(s => `<div class="st${long && RX.dist.test(s.label) ? ' long' : ''}"><b>${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('')
    + (a.hr && !a.hrInStats ? `<div class="st hr"><b>${esc(a.hr)}</b><small>Heart rate</small></div>` : '');
  const badges = [];
  if (e) badges.push(`<span class="early ${e.cls}">${e.icon} ${e.label}</span>`);
  if (long) badges.push(`<span class="early lr">🏃 ${esc(longLabel())}</span>`);
  { const w = weatherChip(a); if (w) badges.push(`<span class="early wx" title="${esc(w.label)}">${w.e} ${esc(w.label.replace(/^Weather, /, ''))}</span>`); }
  if (a.ach.prs) badges.push(`<span class="pr">🏆 ${a.ach.prs} PR${a.ach.prs > 1 ? 's' : ''}</span>`);
  if (a.ach.total > (a.ach.prs || 0)) badges.push(`<span class="pr soft">${a.ach.total} achievement${a.ach.total > 1 ? 's' : ''}</span>`);
  const achList = a.ach.list.filter(x => x.name).slice(0, 5)
    .map(x => `<li>${esc([x.type, x.name].filter(Boolean).join(': '))}${x.rank ? ` (#${esc(x.rank)})` : ''}</li>`).join('');
  const photos = a.photos.length
    ? `<div class="photos">${a.photos.map(u => `<img loading="lazy" src="${esc(u)}" data-photo="1" alt="Activity photo" onerror="this.remove()">`).join('')}</div>` : '';
  const main = p.acts.length > 1 && p.primary.id === a.id ? `<span class="main">gets the kudos</span>` : '';
  const fold = settings.density === 'compact';
  return `<article class="act${fold ? ' fold' : ''}" data-id="${id}" data-who="${esc(String(p.name || '').split(/\s+/)[0])}" data-map="${esc(a.map || '')}">
    <div class="ah"${fold ? ` data-expand="${id}" role="button" aria-expanded="false"` : ''}><span class="emo">${emoji(a.type)}</span><div class="at"><b class="ttl"${fold ? '' : ` data-detail="${id}"`}>${esc(a.name || a.type || 'Activity')}</b>${main}<small>${meta}</small></div>${fold ? '<span class="chev" aria-hidden="true">⌄</span>' : ''}</div>
    ${fold ? `<div class="ind" data-expand="${id}">${actIndicators(a)}</div>` : ''}
    ${stats ? `<div class="stats">${stats}</div>` : ''}
    ${badges.length ? `<div class="badges">${badges.join('')}</div>` : ''}
    ${achList ? `<ul class="alist">${achList}</ul>` : ''}
    ${a.description ? `<p class="desc">${esc(a.description)}</p>` : ''}
    ${routeHtml(a, id)}
    ${photos}
    <div class="bar">
      <span class="counts">👍 <i class="kc">${a.kudos}</i>&nbsp;&nbsp;💬 <i class="cc">${a.comments}</i></span>
      ${a.canKudo ? `<button class="small kudo${a.hasKudoed ? ' done' : ''}" data-kudo="${id}" data-pid="${esc(p.id)}"${a.hasKudoed ? ' disabled' : ''}>${a.hasKudoed ? '✓' : '👍'}</button>` : ''}
      <button class="small" data-act="toggle-comment" aria-label="Comment">💬</button>
      <button class="small" data-detail="${id}" aria-label="Activity details">↗</button>
    </div>
    <div class="cbox" hidden>
      <div class="crow"><textarea rows="3" placeholder="${aiKey() ? 'Write a comment, or tap Suggest' : 'Write a comment'}"></textarea><button data-comment="${id}">Post</button></div>
      <div class="aiz">
        <div class="sgrow"><button class="sgo" data-suggest="${id}">✨ Suggest comments</button><button class="sgo sgem" data-act="emoji-ideas" data-eideas="${id}" aria-label="Emoji-only comment ideas">😀 Emoji</button></div>
        <div class="sugs"></div>
        <div class="tune">
          <div class="modes" role="group" aria-label="Tone">${DIGEST.AI.MODES.map(m => { const [ic, ...w] = m.label.split(' ');
            return `<button class="mode${m.key === settings.aiMode ? ' on' : ''}" data-mode="${esc(m.key)}" aria-label="${esc(w.join(' '))}" aria-pressed="${m.key === settings.aiMode}"><i>${esc(ic)}</i><span>${esc(w.join(' '))}</span></button>`; }).join('')}</div>
          <div class="lngs" role="group" aria-label="Language">${DIGEST.AI.LANGUAGES.map(([code, name]) =>
            `<button class="lng${name === settings.aiLang ? ' on' : ''}" data-lang="${esc(name)}" aria-label="${name === 'Auto' ? 'Same language as the title' : esc(name)}">${esc(code)}</button>`).join('')}</div>
          <button class="again" data-suggest="${id}" aria-label="New ideas">↻</button>
        </div>
        <p class="thint">Set the tone and language here, or just tap Suggest.</p>
      </div>
    </div>
  </article>`;
}

// ── 🏃 The night street: a runner (real proportions, a full stride), a dog that won't give up, a pigeon that does, a moon
// in a sweatband and neighbours handing out kudos from their windows. Drawn on the launch screen and the loading screen.
// Everything here is decoration: aria-hidden, and still under Reduce Motion.
function runnerSVG() {
  const leg = (side) => `<g transform="translate(50 74)"><g class="rsThigh rs${side}">
      <line x1="0" y1="0" x2="0" y2="30" class="rsSkin" stroke-width="11"/>
      <path class="rsShorts" d="M-7 -3 L7 -3 L6.5 13 L-6.5 13 Z"/>
      <g transform="translate(0 30)"><g class="rsKnee rs${side}">
        <line x1="0" y1="0" x2="0" y2="27" class="rsSkin" stroke-width="8.5"/>
        <line x1="0" y1="23" x2="0" y2="28" class="rsSock" stroke-width="8"/>
        <g transform="translate(0 29)"><g class="rsAnkle rs${side}">
          <path class="rsShoe" d="M-4.5 -3.5 L5 -3.5 Q12.5 -2.5 14 1.5 L14 3.5 L-5.5 3.5 Q-6.5 -0.5 -4.5 -3.5 Z"/>
          <path class="rsSole" d="M-5.5 3 L14.5 3 L14 5.5 L-5.5 5.5 Z"/>
        </g></g>
      </g></g>
    </g></g>`;
  const arm = (side, extra) => `<g transform="translate(51 44)"><g class="rsUArm rs${side}">
      <line x1="0" y1="0" x2="0" y2="17" class="rsSkin" stroke-width="7.5"/>
      <g transform="translate(0 17)"><g class="rsElbow rs${side}">
        <line x1="0" y1="0" x2="0" y2="14" class="rsSkin" stroke-width="6.5"/>
        <circle cx="0" cy="16" r="3.8" class="rsHand"/>${extra || ''}
      </g></g>
    </g></g>`;
  // the near hand carries a coffee: lid and sleeve (recovery starts early)
  const cup = '<g class="rsCup" transform="translate(0 16) rotate(80)"><path d="M-3.5 -9 L3.5 -9 L2.6 1 L-2.6 1 Z" fill="#F6F1E7"/><rect x="-3.2" y="-6" width="6.4" height="3.2" fill="#B5763C"/><rect x="-4" y="-10.5" width="8" height="2" rx="1" fill="#E8E1D3"/></g>';
  return `<svg class="rsRunner" viewBox="0 0 100 140" aria-hidden="true"><g class="rsBody">
    <g class="rsBack">${arm('B')}${leg('B')}</g>
    <g transform="rotate(9 50 74)">
      <path class="rsTop" d="M42 45 Q43.5 39 50.5 38 Q57.5 39 59 45 L58 63 L42 63 Z"/>
      <path d="M44.5 41 Q50.5 44 56.5 41" class="rsTrim" fill="none" stroke-width="1.6"/>
      <path class="rsShorts" d="M41.5 62 L58.5 62 L58.5 71 Q50 75.5 41.5 71 Z"/>
      <rect x="47.8" y="31" width="5.4" height="9" rx="2" class="rsSkin2"/>
      <circle cx="51.5" cy="24" r="9.2" class="rsSkinF"/>
      <path class="rsHair" d="M42.3 25.5 Q41 13 51.5 12.6 Q60.2 13 60.6 20 Q55.5 17.4 50.2 18.6 Q46.4 19.6 46 27.4 Z"/>
      <path class="rsBand" d="M42.6 19.6 Q51.2 15.2 60 17.6 L60.4 20.8 Q51.2 18.6 43.2 22.8 Z"/>
      <circle cx="47.6" cy="25.2" r="2.3" class="rsEar"/>
      <circle cx="56.8" cy="22.6" r="1.05" class="rsEye"/>
      <path d="M54.6 20.2 L58.4 19.6" stroke-width="1" class="rsBrow"/>
      <path d="M60.2 23.6 L62.4 26.6 L59.9 27.1" class="rsNose"/>
      <path d="M57.2 29.6 Q59 30.6 60.4 29.4" fill="none" stroke-width="1" class="rsMouth"/>
      <path class="rsSweat" d="M44 14 q-1.6 2.6 0 3.6 q1.6 -1 0 -3.6 Z"/>
    </g>
    ${leg('F')}
    <g transform="rotate(9 50 74)">${arm('F', cup)}</g>
  </g></svg>`;
}
function dogSVG() {
  return `<svg class="rsDog" viewBox="0 0 64 40" aria-hidden="true"><g class="rsDogBody">
    <path class="rsDogTail" d="M11 16 Q3 10 5 3" fill="none" stroke="#C98A4B" stroke-width="3.2" stroke-linecap="round"/>
    <g transform="translate(16 24)"><line class="rsDogLeg rsDogB1" x1="0" y1="0" x2="0" y2="12" stroke="#B07438" stroke-width="3.6" stroke-linecap="round"/></g>
    <g transform="translate(40 24)"><line class="rsDogLeg rsDogF1" x1="0" y1="0" x2="0" y2="12" stroke="#B07438" stroke-width="3.6" stroke-linecap="round"/></g>
    <ellipse cx="28" cy="20" rx="18" ry="8.5" fill="#C98A4B"/>
    <path d="M18 23 Q28 28 38 23" fill="none" stroke="#F1D2A8" stroke-width="3" opacity=".8"/>
    <g transform="translate(20 25)"><line class="rsDogLeg rsDogB2" x1="0" y1="0" x2="0" y2="12" stroke="#C98A4B" stroke-width="3.6" stroke-linecap="round"/></g>
    <g transform="translate(37 25)"><line class="rsDogLeg rsDogF2" x1="0" y1="0" x2="0" y2="12" stroke="#C98A4B" stroke-width="3.6" stroke-linecap="round"/></g>
    <circle cx="47" cy="12" r="8" fill="#C98A4B"/>
    <path d="M51 12 Q58 11 59 15 Q57 19 51 17 Z" fill="#D9A56E"/>
    <circle cx="58.6" cy="14" r="1.7" fill="#2B1A10"/>
    <circle cx="49.5" cy="9.5" r="1.2" fill="#2B1A10"/>
    <path class="rsDogEar" d="M42 6 Q38 4 39 13 Q42 12 44 8 Z" fill="#8E5A2A"/>
    <path class="rsDogTongue" d="M54 17.5 Q55 23 52.5 23.5 Q51 21 52 17.8 Z" fill="#F27D9B"/>
    <path d="M40 17 Q44 20 49 18" fill="none" stroke="#E5383B" stroke-width="2.2"/>
  </g></svg>`;
}
function runScene(kind) {
  const boot = kind === 'boot';
  // the skyline: two rows of buildings with windows; a few windows switch on and off, some hand out kudos
  const town = (seed, n, hmin, hmax, cls) => {
    let x = 0, out = '', s = seed;
    const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) {
      const w = 26 + Math.round(r() * 26), h = hmin + Math.round(r() * (hmax - hmin));
      out += `<rect x="${x}" y="${120 - h}" width="${w}" height="${h}" rx="1.5" class="${cls}"/>`;
      for (let wy = 124 - h; wy < 112; wy += 11) for (let wx = x + 5; wx < x + w - 6; wx += 9)
        if (r() < 0.32) out += `<rect x="${wx}" y="${wy}" width="4" height="5" class="rsWin${r() < 0.12 ? ' rsBlink' : ''}" style="animation-delay:${(r() * 4).toFixed(2)}s"/>`;
      x += w + 2;
    }
    return { svg: out, w: x };
  };
  const far = town(7, 12, 40, 92, 'rsFar'), near = town(21, 10, 22, 64, 'rsNear');
  const strip = (t, cls) => `<svg class="${cls}" viewBox="0 0 ${t.w * 2} 120" preserveAspectRatio="none" style="width:${t.w * 2}px" aria-hidden="true">${t.svg}<g transform="translate(${t.w} 0)">${t.svg}</g></svg>`;
  return `<div class="rsScene rs-${kind}${boot ? ' scene' : ''}" aria-hidden="true">
    <div class="rsMoon"><i></i></div>
    <div class="rsSky">${strip(far, 'rsFarRow')}${strip(near, 'rsNearRow')}</div>
    ${boot ? '<span class="rsKudo" style="--x:22%;--d:0s">👍</span><span class="rsKudo" style="--x:58%;--d:1.6s">👍</span><span class="rsKudo" style="--x:83%;--d:3.1s">🔥</span>' : ''}
    <div class="rsLamp"><i class="rsLight"></i><span class="rsPigeon"><b class="rsWing"></b></span></div>
    <div class="rsRoad"></div>
    ${dogSVG()}
    ${runnerSVG()}
    ${boot ? '<div class="pile"></div>' : ''}
  </div>`;
}

function bootScreen(msg) {
  return page(`<div class="boot" role="status" aria-live="polite">
    ${runScene('boot')}
    <div class="cnt"><b id="cnt">0</b><span>posts loaded</span></div>
    <div class="quip" id="quip">Lacing up your feed</div>
    <div id="st" class="bootst">${esc(msg)}</div>
  </div>`);
}

function shell(msg, isError) {
  return page(`<div class="center">${isError ? '' : '<div class="loadspin"></div>'}<div id="st">${msg}</div>
    ${isError ? '<br><button class="ghost" data-act="refresh">Try again</button>' : ''}</div>`);
}

// Launch screen (app-blueprints · launch-screen 1.0.0). The digest loads a new page for every screen
// (boot, login, digest, refresh), so only the first page of a run carries it.
let launchDue = true;
function launchScreen() {
  if (!launchDue) return '';
  launchDue = false;
  return `<div class="splash" id="splash" role="img" aria-label="Daily Digest. Catch up. Cheer. Move on.">
  <div class="spIcon"><svg viewBox="0 0 240 240" aria-hidden="true">
    <path class="spFrame" d="M140 162 H196 M152 186 H196"></path>
    <path class="spDraw" pathLength="100" d="M62 184 C62 138 112 150 120 120 C128 90 176 102 176 58"></path>
    <circle class="spPop" cx="176" cy="56" r="20"></circle>
    <circle class="spDetail spStart" cx="62" cy="184" r="12"></circle>
  </svg></div>
  <div class="spWord">Daily <span>Digest</span></div>
  <div class="spTag">Catch up. Cheer. Move on.</div>
  ${runScene('splash')}
</div>
`;
}

function page(content) {
  const splash = launchScreen();   // only the run's first page (the boot page) carries it, and only that page waits for __boot
  const look = lookState();
  return `<!doctype html><html data-theme="${look.shown}" data-font="${look.font}" style="--ts:${look.textSize}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<style>
:root{
  --ts:1; --serif: ui-serif, "New York", Georgia, serif; --sans: -apple-system, system-ui, "SF Pro Text", sans-serif; --display: var(--sans);
  --pad:14px; --gap:12px; --av:44px; --ph:132px;
}
html[data-font=serif]{--display:var(--serif)}
${PALETTE_CSS}
:root{--bg:var(--paper);--card:var(--sheet);--fg:var(--ink);--mut:var(--muted);--line:var(--rule);--accent:var(--signal);--gold:var(--amber);--goldbg:var(--amber-wash);--soft:color-mix(in srgb,var(--ink) 7%,var(--sheet))}
body.d-compact{--pad:10px;--gap:8px;--av:36px;--ph:96px}
body.d-tiny{--pad:9px;--gap:6px;--av:32px;--ph:96px}
*{box-sizing:border-box}
html,body{touch-action:pan-x pan-y;-webkit-text-size-adjust:100%}
button,img{touch-action:manipulation}
textarea,input{font-size:16px!important}
body{margin:0;background:var(--bg);color:var(--fg);font:calc(15px * var(--ts))/1.4 var(--sans);padding:max(14px,env(safe-area-inset-top)) 12px 70px;-webkit-text-size-adjust:100%}
.top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 4px 14px}
h1{font-family:var(--display);font-size:calc(24px * var(--ts));line-height:1.15;margin:0;letter-spacing:-.01em}
.sub{color:var(--mut);font-size:calc(13px * var(--ts));margin-top:2px}
button{font:inherit;border:0;border-radius:999px;padding:8px 14px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer}
button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.ghost{background:var(--soft);color:var(--fg)}
button.round{width:40px;height:40px;padding:0;font-size:calc(18px * var(--ts));flex:none}
button.small{background:var(--soft);color:var(--fg);padding:6px 12px}
button.done,button:disabled{background:var(--soft);color:var(--mut)}
button.all{width:100%;margin:0 0 14px;padding:12px}
.person{background:var(--card);border-radius:18px;padding:var(--pad);margin-bottom:var(--gap)}
.person header{display:flex;align-items:center;gap:10px}
.av{width:var(--av);height:var(--av);border-radius:50%;object-fit:cover;flex:none;background:var(--soft)}
.av.ph{display:grid;place-items:center;font-weight:700;color:var(--mut)}
.pn{flex:1;min-width:0}.pn b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--display);font-size:calc(16px * var(--ts))}.pn span{color:var(--mut);font-size:calc(13px * var(--ts))}
.act{border-top:1px solid var(--line);margin-top:var(--pad);padding-top:var(--pad)}
.ah{display:flex;gap:10px;align-items:flex-start}.emo{font-size:calc(22px * var(--ts));line-height:1.1}
.at b{font-family:var(--display);font-size:calc(16px * var(--ts))}.at small{display:block;color:var(--mut);font-size:calc(12px * var(--ts))}
.main{font-size:calc(11px * var(--ts));color:var(--accent);font-weight:700;margin-left:6px}
.stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(88px * var(--ts)),1fr));gap:12px 10px;margin-top:12px}
.st b{display:block;font-size:calc(19px * var(--ts));font-weight:650;letter-spacing:-.01em;font-variant-numeric:tabular-nums;line-height:1.15}
.st small{color:var(--mut);font-size:calc(12px * var(--ts))}
.st.hr b{color:var(--hr)}
.badges{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
.pr{background:var(--goldbg);color:var(--gold);border-radius:999px;padding:3px 10px;font-weight:700;font-size:calc(13px * var(--ts))}
.pr.soft{font-weight:600}
.alist{margin:6px 0 0;padding-left:18px;color:var(--mut);font-size:calc(13px * var(--ts))}
.desc{margin:10px 0 0;font-size:calc(14px * var(--ts));white-space:pre-wrap}
.photos{display:flex;gap:6px;overflow-x:auto;margin:var(--gap) calc(-1 * var(--pad)) 0;padding:0 var(--pad);scroll-snap-type:x mandatory}
.hdr{position:sticky;top:0;z-index:20;margin:calc(-1 * max(14px, env(safe-area-inset-top))) -12px 14px;padding:max(4px, env(safe-area-inset-top)) 12px 8px;background:var(--bg);border-bottom:1px solid var(--line);transition:box-shadow .2s}
.hdr.stuck{box-shadow:0 8px 18px -12px rgba(0,0,0,.6)}
.brand{display:flex;align-items:center;gap:8px;min-height:44px}
.brand-mark{display:block;width:30px;height:30px;border-radius:8px;background:#0E1116;flex:none;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(246,247,249,.14)}
.brand-mark svg{display:block;width:100%;height:100%}
.brand-name{font-family:var(--display);font-weight:800;font-size:calc(19px * var(--ts));line-height:1;letter-spacing:-.01em;margin-right:auto}
.brand-name .x{color:#E11D48}
[data-theme=slate] .brand-name .x,[data-theme=night] .brand-name .x{color:#FB7185}
.hbtn{background:var(--card);border:1px solid var(--line);color:var(--fg);width:40px;height:40px;border-radius:20px;padding:0;display:grid;place-items:center}
.hbtn .hico{width:20px;height:20px}
.hbell{position:relative}
.hbell i{position:absolute;top:-5px;right:-5px;min-width:19px;height:19px;padding:0 5px;border-radius:999px;background:#d92d20;color:#fff;font-style:normal;font-size:11px;font-weight:800;line-height:19px;text-align:center;box-shadow:0 0 0 2px var(--bg)}
.hbell i[hidden]{display:none}
#nsheet{position:fixed;inset:0;z-index:44;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#nsheet[hidden]{display:none}
#nsheet .msp{height:88vh}
#nsheet .msb{gap:0;padding-top:0;overscroll-behavior:contain}
.nfil{display:flex;gap:7px;overflow-x:auto;margin:0 -16px;padding:10px 16px;position:sticky;top:0;z-index:1;background:var(--bg);scrollbar-width:none;flex:none}
.nfil::-webkit-scrollbar{display:none}
.nfil button{flex:none;padding:8px 13px;background:var(--soft);color:var(--fg);font-size:14px;font-weight:600;white-space:nowrap}
.nfil button.on{background:var(--accent);color:#fff}
.nday{margin:16px 0 2px;font-size:13px;font-weight:700;color:var(--mut)}
.nrow{display:flex;align-items:flex-start;gap:14px;width:100%;padding:12px 0;border-radius:0;background:none;color:var(--fg);text-align:left;font-weight:400;min-height:66px}
.nrow+.nrow{border-top:1px solid var(--line)}
.nrow .nav{position:relative;flex:none}
.nrow .nav>i{position:absolute;right:-6px;bottom:-5px;width:21px;height:21px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font-style:normal;font-size:12px}
.nrow .ntx{flex:1;min-width:0;align-self:center;font-size:calc(15px * var(--ts));line-height:1.35;overflow-wrap:anywhere}
.nrow .ntm{flex:none;max-width:32%;display:flex;flex-direction:column;align-items:flex-end;gap:7px;color:var(--mut);font-size:calc(12.5px * var(--ts));line-height:calc(20px * var(--ts));font-variant-numeric:tabular-nums;text-align:right;overflow-wrap:anywhere}
.nrow .ndot{flex:none;width:9px;height:9px;border-radius:50%;background:var(--accent)}
.hico{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}
.hrow{display:flex;align-items:center;gap:8px}
.seg{flex:1;min-width:0;display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--card);overflow-x:auto;scrollbar-width:none}
.seg::-webkit-scrollbar{display:none}
.day{flex:1 0 auto;background:transparent;color:var(--mut);padding:6px 10px;font-size:calc(13px * var(--ts));font-weight:600;white-space:nowrap}
.day.on{background:var(--fg);color:var(--bg)}
.allk{flex:none;padding:8px 13px;font-size:calc(13px * var(--ts));white-space:nowrap;font-variant-numeric:tabular-nums}
.allk.done{background:var(--card);color:var(--mut)}
.allk.armed{background:var(--fg);color:var(--bg)}
/* 😀 Emoji comments */
.allk.emo{background:var(--card);color:var(--fg);border:1px solid var(--line)}
#esheet{position:fixed;inset:0;z-index:47;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#esheet[hidden]{display:none}
#esheet .msb{gap:12px}
.emctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.emctl .emshare{flex:1 0 100%}
.emwait{flex:1;min-width:0;white-space:nowrap;background:var(--soft);color:var(--fg);font-size:14px}
.emwait.on{box-shadow:inset 0 0 0 1.5px var(--accent)}
.emav:empty{display:none}
.emwho{flex:1;min-width:0;display:flex;align-items:center;gap:7px;padding:0;border-radius:10px;background:none;color:inherit;text-align:left;font-weight:400}
.emtx .emlast{font-size:12px}
.echip{padding:3px 9px;background:var(--soft);color:var(--mut);font-size:calc(12px * var(--ts));font-weight:600;white-space:nowrap;position:relative;flex:none}
.echip::after{content:'';position:absolute;inset:-9px -4px}
.pn .psub{display:flex;align-items:center;gap:8px;min-width:0}
.pn .psub>span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pline{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 2px 4px}
.pline small{color:var(--mut)}
#psheet{position:fixed;inset:0;z-index:52;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#psheet[hidden]{display:none}
#psheet .msb{gap:10px;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}
.prule{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border-radius:14px;background:var(--card);color:var(--fg);text-align:left;font-weight:400}
.prule .pe{flex:none;width:52px;white-space:nowrap;text-align:center;font-size:19px}
.prule .pt{flex:1;min-width:0}
.prule b{display:block;font-size:15.5px}
.prule small{display:block;color:var(--mut);font-size:13px;line-height:1.35}
.prule.on{box-shadow:inset 0 0 0 2px var(--accent)}
.prule:disabled{opacity:.6}
.psent{width:100%;padding:12px}
.emctl .emshare button{padding:8px 4px;font-size:13px}
.emnew{flex:none;white-space:nowrap}
.emlist{display:flex;flex-direction:column}
.emrow{display:flex;align-items:center;gap:7px;padding:10px 0;border-bottom:1px solid var(--line)}
.emav{flex:none;width:36px;height:36px}
.emav .av{width:36px;height:36px;border-radius:50%;object-fit:cover;display:grid;place-items:center;font-size:13px;margin:0}
.emtx{flex:1;min-width:0}
.emtx b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.emtx small{display:block;color:var(--mut);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.emin{flex:none;width:80px;padding:7px 4px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);font-size:19px;text-align:center;letter-spacing:0}
.emin:focus{border-color:var(--accent);outline:none}
.emic{flex:none;width:30px;height:30px;padding:0;border-radius:50%;background:var(--soft);color:var(--fg);font-size:14px}
.emgo{flex:none;width:38px;height:38px;padding:0;border-radius:50%;font-size:16px}
.emload{flex:none;width:80px;text-align:center;color:var(--mut);font-size:22px;animation:papulse 1.2s ease-in-out infinite}
.emok{flex:none;width:40px;height:40px;border-radius:50%;background:#2fbf71;color:#fff;display:grid;place-items:center;font-weight:800}
.emlimit{margin:0;padding:11px 13px;border-radius:12px;background:var(--soft);color:var(--fg);font-size:calc(14px * var(--ts));line-height:1.45}
.emrow.sent{opacity:.7}
.emrow.fail .emin{border-color:#e5484d}
.emrow.fail .emgo{background:#e5484d}
.emall.armed{background:var(--fg);color:var(--bg)}
.scan{margin:28px auto 0;max-width:34em;font-size:calc(12px * var(--ts));line-height:1.5;color:var(--mut);word-break:break-word}
.sec{display:flex;align-items:center;gap:8px;font-size:calc(13px * var(--ts));font-weight:700;color:var(--mut);margin:18px 6px 10px}
.sec:first-of-type{margin-top:4px}
.sec span{background:var(--soft);color:var(--fg);border-radius:999px;padding:1px 9px;font-size:calc(12px * var(--ts));font-variant-numeric:tabular-nums}
.sec.todo span{background:var(--accent);color:#fff}
.boot{min-height:80vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px 0}
.pile{position:absolute;right:14px;bottom:38px;width:46px;display:flex;flex-direction:column-reverse;gap:2px}
.pile i{display:block;height:5px;border-radius:2px;background:var(--fg);opacity:.85;box-shadow:inset 6px 0 0 var(--accent)}
.pile i:nth-child(odd){transform:translateX(-2px) rotate(-2deg)}
.pile i:nth-child(even){transform:translateX(2px) rotate(2deg)}
.pile.bump{animation:bump .25s ease-out}
@keyframes bump{50%{transform:scaleY(.9) translateY(2px)}}
.post{position:absolute;left:0;top:0;width:28px;height:20px;border-radius:5px;background:var(--fg);box-shadow:0 2px 6px rgba(0,0,0,.3);animation:deliver 1.3s cubic-bezier(.45,.05,.55,.95) forwards}
.post::before{content:'';position:absolute;left:4px;top:4px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.post::after{content:'';position:absolute;left:4px;right:4px;top:12px;height:3px;border-radius:2px;background:var(--mut);box-shadow:0 -5px 0 -0px transparent}
@keyframes deliver{
  0%{transform:translate(-34px,var(--y)) rotate(-25deg);opacity:0}
  12%{opacity:1}
  50%{transform:translate(140px,14px) rotate(12deg) scale(1.1)}
  85%{opacity:1}
  100%{transform:translate(268px,136px) rotate(0) scale(.6);opacity:0}}
.cnt b{display:block;font-size:calc(56px * var(--ts));line-height:1;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin-top:6px}
.cnt span{color:var(--mut);font-size:calc(13px * var(--ts))}
.cnt.tick b{animation:tick .3s ease-out}
@keyframes tick{40%{transform:scale(1.12);color:var(--accent)}}
.quip{font-size:calc(16px * var(--ts));font-weight:600;margin-top:16px;min-height:1.4em;transition:opacity .25s}
.bootst{color:var(--mut);font-size:calc(13px * var(--ts));margin-top:4px}
@media (prefers-reduced-motion:reduce){.post,.cnt.tick b{animation:none}.post{display:none}}
#ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);transform:translate(-50%,-60px);opacity:0;z-index:30;display:flex;align-items:center;gap:8px;background:var(--card);color:var(--fg);padding:9px 15px;border-radius:999px;font-size:calc(13px * var(--ts));font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.28);pointer-events:none;transition:opacity .15s}
#ptr .ptri{display:inline-block;font-size:calc(16px * var(--ts));line-height:1}
#ptr.ready{color:var(--accent)}
#ptr.busy{transition:transform .2s,opacity .15s}
#ptr.busy .ptri{animation:s .8s linear infinite}
.loadst{display:none;color:var(--mut);font-size:calc(12px * var(--ts));margin:6px 4px 0}
body.loading .loadst{display:block}
.clk{font-weight:700;color:var(--fg);font-variant-numeric:tabular-nums}
.nb{font-size:calc(15px * var(--ts))}
.early{border-radius:999px;padding:3px 11px;font-weight:700;font-size:calc(13px * var(--ts));color:#fff}
.early.e4{background:linear-gradient(135deg,#070b1f,#2a1d5e);box-shadow:inset 0 0 0 1px #6c5ce7}
.early.e5{background:linear-gradient(135deg,#1c2a6e,#8a3f8f)}
.early.e6{background:linear-gradient(135deg,#f9a826,#f2541b)}
.early.lr,.st.long b{background:linear-gradient(135deg,#0b6e55,#0f8a68);color:#fff}
.st.long b{width:fit-content;white-space:nowrap;border-radius:999px;padding:1px 8px;margin:0 -6px 0 -2px;font-size:calc(15.5px * var(--ts));line-height:calc(19.85px * var(--ts))}   /* one line, as tall as the numbers beside it */
.early.wx{background:var(--soft);color:var(--fg);font-weight:600}
#lb{position:fixed;inset:0;z-index:50;background:#000;display:flex;flex-direction:column}
#lb[hidden]{display:none}
#upd{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}
.updp{width:100%;background:var(--card);border-radius:22px 22px 0 0;padding:20px 18px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;animation:up .25s ease-out}
.updtag{align-self:flex-start;background:var(--accent);color:#fff;font-size:calc(12px * var(--ts));font-weight:800;padding:4px 10px;border-radius:999px;letter-spacing:.02em}
.updt{margin:6px 0 0;font-family:var(--display);font-size:calc(22px * var(--ts));line-height:1.2;letter-spacing:-.01em}
.upds{color:var(--mut);font-size:calc(14px * var(--ts))}
.updl{display:flex;flex-direction:column;gap:10px;margin:8px 0 6px}
.updi{display:flex;gap:12px;align-items:flex-start;background:var(--soft);border-radius:14px;padding:12px}
.updic{font-size:calc(24px * var(--ts));line-height:1.1;flex:none}
.updi b{display:block;font-size:calc(15px * var(--ts))}
.updi span{display:block;color:var(--mut);font-size:calc(13px * var(--ts));line-height:1.35;margin-top:2px}
.updmsg{font-size:calc(14px * var(--ts));min-height:0}
.updmsg:empty{display:none}
.updgo{padding:13px;font-size:calc(16px * var(--ts))}
.updlater{padding:11px}
.ver{text-align:center;color:var(--mut);font-size:calc(12px * var(--ts));margin:24px 0 0;opacity:.7}
#kov{position:fixed;inset:0;z-index:66;background:rgba(0,0,0,.86);display:grid;place-items:center;touch-action:none}
#kov[hidden]{display:none}
.kwrap{text-align:center;padding:20px}
.kst{position:relative;margin:0 auto}
.kpc{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-size:calc(44px * var(--ts));animation:kpulse 1.1s ease-out infinite;z-index:2}
@keyframes kpulse{0%{box-shadow:0 0 0 0 rgba(252,76,2,.6)}100%{box-shadow:0 0 0 28px rgba(252,76,2,0)}}
#kov.fin .kpc{animation:kdone .6s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes kdone{40%{transform:scale(1.25) rotate(-12deg)}100%{transform:scale(1.05)}}
.kaw{position:absolute;width:var(--A);height:var(--A);margin:calc(var(--A) / -2) 0 0 calc(var(--A) / -2);animation:kin .4s ease-out both}
@keyframes kin{from{transform:scale(.3);opacity:0}}
.ka{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#2a2a30;color:#bbb;display:grid;place-items:center;font-weight:700;font-size:calc(13px * var(--ts));box-shadow:0 0 0 2px rgba(255,255,255,.18);transition:box-shadow .25s}
.ka img{width:100%;height:100%;object-fit:cover}
.ka.hit{animation:khit .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes khit{40%{transform:scale(1.28)}}
.ka.ok{box-shadow:0 0 0 3px #2fb344}
.ka.bad{box-shadow:0 0 0 3px #e5484d}
.kk{position:absolute;right:-4px;bottom:-4px;width:18px;height:18px;border-radius:50%;font-size:calc(11px * var(--ts));font-weight:800;color:#fff;display:grid;place-items:center;transform:scale(0);transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.kk.ok{background:#2fb344;transform:scale(1)}
.kk.bad{background:#e5484d;transform:scale(1)}
.fly{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;font-size:calc(26px * var(--ts));line-height:30px;text-align:center;z-index:3;pointer-events:none;transition:transform .7s cubic-bezier(.25,.7,.35,1),opacity .25s}
.ktitle{color:#fff;font-size:calc(19px * var(--ts));font-weight:700;margin-top:22px}
.ksub{color:rgba(255,255,255,.7);font-size:calc(14px * var(--ts));margin-top:4px;min-height:1.3em}
@media (prefers-reduced-motion:reduce){.kpc,.kaw,.ka.hit{animation:none}}
#nightnote{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin:0 0 14px}
#nightnote span{font-size:20px;flex:none}
#nightnote p{flex:1;margin:0;font-size:14px;line-height:1.35;color:var(--mut)}
#nightnote button{flex:none;white-space:nowrap}
#usageask{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin:0 0 14px}
#usageask b{font-size:calc(16px * var(--ts))}
#usageask p{margin:6px 0 12px;color:var(--mut);font-size:calc(14px * var(--ts));line-height:1.4}
.uabtns{display:flex;gap:10px}
.uabtns button{flex:1}
#stylepop{position:fixed;inset:0;z-index:58;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
#stylepop[hidden]{display:none}
.spp{position:relative;width:100%;max-width:560px;max-height:94vh;overflow-y:auto;background:var(--bg);color:var(--fg);border-radius:22px 22px 0 0;animation:up .22s ease-out;padding-bottom:env(safe-area-inset-bottom,0px)}
.spsky{position:relative;height:min(250px,32vh);overflow:hidden;border-radius:22px 22px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;
  background:radial-gradient(120% 90% at 50% 110%,#ffcf7a 0%,#f08a5d 30%,#7a4fa0 62%,#2a2457 100%)}
.spsky::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(255,255,255,.07) 0 1px,transparent 1px 26px);pointer-events:none}
.sprise{position:absolute;inset:0;overflow:hidden;pointer-events:none;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;gap:6px;padding:12px}
.spw,.spe{position:absolute;bottom:-44px;white-space:nowrap;animation:sprise linear forwards;will-change:transform,opacity}
.spw{font-weight:700;font-size:calc(15px * var(--ts));padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);text-shadow:0 1px 3px rgba(0,0,0,.3)}
.spe{font-size:34px;filter:drop-shadow(0 2px 5px rgba(0,0,0,.3))}
@keyframes sprise{0%{transform:translate(0,0) rotate(0) scale(.7);opacity:0}12%{opacity:1;transform:translate(0,-40px) rotate(var(--r)) scale(1)}85%{opacity:.9}100%{transform:translate(var(--dx),-330px) rotate(calc(var(--r) * -1));opacity:0}}
.spcount{position:relative;z-index:1;display:flex;align-items:baseline;gap:8px;text-shadow:0 2px 12px rgba(0,0,0,.35)}
.spn{font-size:64px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.spof{font-size:20px;font-weight:700;opacity:.85}
.spcap{position:relative;z-index:1;margin-top:4px;font-size:13px;font-weight:600;opacity:.85}
.spbody{padding:16px 18px 18px}
.spbody h3{margin:0 0 10px;font-size:calc(19px * var(--ts))}
.spbar{height:8px;border-radius:999px;background:var(--soft);overflow:hidden}
.spbar i{display:block;height:100%;width:0;border-radius:999px;background:var(--accent);transition:width .5s ease-out}
.spstat{margin:10px 0 0;color:var(--mut);font-size:calc(14px * var(--ts));line-height:1.4;min-height:1.4em}
.spnote{display:flex;gap:10px;align-items:flex-start;margin-top:14px;padding:11px 12px;border-radius:14px;background:color-mix(in srgb,var(--accent) 10%,var(--bg));border:1px solid color-mix(in srgb,var(--accent) 28%,transparent)}
.spnote span{font-size:20px;line-height:1.2}
.spnote p{margin:0;font-size:calc(13.5px * var(--ts));line-height:1.4}
.spp.fin .spnote{display:none}
.spbtns{display:flex;gap:8px;margin-top:16px}
.spbtns button{flex:1;padding:12px 10px}
#stylepill{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:57;display:flex;align-items:center;gap:7px;padding:9px 14px;font-size:calc(13px * var(--ts));font-weight:700;background:var(--fg);color:var(--bg);box-shadow:0 6px 18px rgba(0,0,0,.3);animation:up .25s ease-out}
#stylepill b{font-variant-numeric:tabular-nums}
.spdot{width:8px;height:8px;border-radius:50%;background:var(--accent);animation:spdot 1.2s ease-in-out infinite}
@keyframes spdot{50%{transform:scale(.55);opacity:.5}}
@media (prefers-reduced-motion: reduce){.spdot,.spw,.spe{animation:none}.spw,.spe{opacity:1}}
#csheet{position:fixed;inset:0;z-index:47;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#csheet[hidden]{display:none}
#ideaov{--sun:clamp(76px,14vh,112px);position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:14px;padding:24px;text-align:center;overflow-x:hidden;overflow-y:auto;color:#fff;border-radius:20px 20px 0 0;
  background:linear-gradient(180deg,#0e3a78 0%,#2f74c8 52%,#7fb6e8 78%,#ffd59a 100%);animation:ifade .2s ease-out}
#ideaov.done{opacity:0;transition:opacity .3s}
#ideaov::before,#ideaov::after{content:'';flex:1 1 0;min-height:0}
.csp.ideas{min-height:min(620px,94vh)}
@keyframes ifade{from{opacity:0}to{opacity:1}}
.isun{position:relative;width:var(--sun);height:var(--sun);margin:calc(var(--sun) * .46) 0;flex:none}
#ideaov > *{flex:none}
.isun::before{content:'';position:absolute;inset:calc(var(--sun) * -.41);border-radius:50%;
  background:repeating-conic-gradient(rgba(255,214,102,.9) 0deg 7deg,rgba(255,214,102,0) 7deg 22.5deg);
  -webkit-mask:radial-gradient(circle,transparent calc(var(--sun) * .554),#000 calc(var(--sun) * .571),#000 calc(var(--sun) * .875),transparent calc(var(--sun) * .911));mask:radial-gradient(circle,transparent calc(var(--sun) * .554),#000 calc(var(--sun) * .571),#000 calc(var(--sun) * .875),transparent calc(var(--sun) * .911));
  animation:isunspin 16s linear infinite}
.isun::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:0 0 34px 14px rgba(255,205,90,.85),0 0 90px 40px rgba(255,190,70,.35);animation:isunglow 2.2s ease-in-out infinite alternate}
.isun img,.isunini{position:relative;z-index:1;display:grid;place-items:center;width:var(--sun);height:var(--sun);border-radius:50%;object-fit:cover;border:4px solid #ffd166;box-sizing:border-box;background:#ffb703;color:#7a3e00;font-size:calc(var(--sun) * .3);font-weight:800}
@keyframes isunspin{to{transform:rotate(360deg)}}
@keyframes isunglow{from{opacity:.65}to{opacity:1}}
.icloud{position:absolute;z-index:0;height:26px;border-radius:999px;background:rgba(255,255,255,.85);filter:blur(.3px);animation:idrift linear infinite}
.icloud::before,.icloud::after{content:'';position:absolute;bottom:8px;border-radius:50%;background:inherit}
.icloud::before{width:34px;height:34px;left:16px}
.icloud::after{width:24px;height:24px;left:44px}
.icloud.c1{width:96px;top:9%;animation-duration:22s}
.icloud.c2{width:70px;top:21%;opacity:.7;animation-duration:30s;animation-delay:-12s}
.icloud.c3{width:84px;top:33%;opacity:.5;animation-duration:26s;animation-delay:-6s}
.isun{z-index:1}
.iquote,.ibar,.isub,.icancel,.itally{position:relative;z-index:2}
.irise{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.ibub{position:absolute;bottom:-40px;font-size:24px;opacity:0;animation:irise linear forwards;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}
.ibub.big{font-size:34px}
@keyframes irise{0%{transform:translate(0,0) scale(.6);opacity:0}12%{opacity:1;transform:translate(0,-12vh) scale(1)}80%{opacity:.95}100%{transform:translate(var(--dx),-104vh) scale(1.05);opacity:0}}
.itally{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;min-height:30px;max-width:290px;font-size:22px;line-height:1.3}
.itally span{animation:ipop .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes ipop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
.iphoto{position:absolute;inset:0;z-index:2;border-radius:50%;overflow:hidden;opacity:0;transition:opacity .35s;border:4px solid #ffd166;box-sizing:border-box}
.iphoto img{width:100%;height:100%;object-fit:cover;display:block}
.iphoto::after{content:'';position:absolute;left:0;right:0;height:34%;top:-34%;background:linear-gradient(180deg,rgba(255,232,150,0),rgba(255,232,150,.75) 70%,rgba(255,255,255,.95));animation:iscan 1.3s ease-in-out infinite}
.isun.scan .iphoto{opacity:1}
@keyframes iscan{to{top:100%}}
@keyframes idrift{from{transform:translateX(-160px)}to{transform:translateX(520px)}}
.iquote{font-size:calc(19px * var(--ts));font-weight:800;min-height:1.4em;text-shadow:0 1px 6px rgba(0,0,0,.35);transition:opacity .25s,transform .25s}
.iquote.out{opacity:0;transform:translateY(6px)}
.ibar{width:min(260px,80%);height:8px;border-radius:999px;background:rgba(255,255,255,.3);overflow:hidden}
.ibar i{display:block;height:100%;width:0;background:#ffd166;border-radius:999px;transition:width .35s ease-out}
.isub{font-size:13px;opacity:.92;text-shadow:0 1px 4px rgba(0,0,0,.35)}
.icancel{margin-top:4px;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.35);padding:8px 18px;border-radius:999px;font-weight:600}
@media (prefers-reduced-motion: reduce){.isun::before,.isun::after,.icloud,.iphoto::after,.itally span{animation:none}.iquote{transition:none}}
.csp{position:relative;width:100%;max-height:94vh;background:var(--bg);border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:up .22s ease-out}
.csh{display:flex;align-items:center;gap:10px;padding:8px 16px 12px;border-bottom:1px solid var(--line)}
.csh .cpost{flex:none;padding:9px 18px;font-weight:700}
.csh .cpost:disabled{opacity:.4}
.incs .crow textarea{flex:1;width:100%}
.csb{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px))}
.incs{margin-top:0}
.incs textarea{font-size:16px;min-height:100px;line-height:1.4}
.cslab{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin:18px 0 0}
#cfgsheet textarea.rules{display:block;width:100%;box-sizing:border-box;min-height:200px;margin-top:8px;font-size:15px;line-height:1.45}
#cfgsheet .rcount{display:block;margin-top:4px;text-align:right}
.stylebtns{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.styleprof{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--soft)}
.styleprof p{margin:6px 0 0;white-space:pre-wrap;font-size:13px;line-height:1.45}
#mine{background:var(--card);border-radius:18px;padding:12px;margin:0 0 14px}
#mine[hidden]{display:none}
.mineh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 2px 10px}
.mineh span{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.mineh small{font-size:12px;color:var(--mut)}
.minet{display:grid;gap:8px}
#mine.n1 .minet{grid-template-columns:minmax(0,1fr)}
#mine.n2 .minet{grid-template-columns:repeat(2,minmax(0,1fr))}
#mine.n3 .minet{grid-template-columns:repeat(3,minmax(0,1fr))}
/* four or more: three across and a bit of the next, swipe left for the rest */
#mine.many .minet{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -12px;padding:0 12px;scroll-padding:0 12px}
#mine.many .minet::-webkit-scrollbar{display:none}
#mine.many .mtw{flex:0 0 calc((100% - 16px) / 3.25);scroll-snap-align:start}
/* one activity: its tile, and 📸 straight to Photo with your stats (a sibling: a button can't hold a button) */
.mtw{position:relative;min-width:0;display:flex}
.mph{position:absolute;top:3px;right:3px;width:44px;height:44px;padding:0;background:none;display:grid;place-items:center}
.mph span{width:32px;height:32px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-size:16px}
.mt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:10px 12px;border-radius:14px;background:var(--soft);color:var(--fg);text-align:left;font-weight:400}
.mt .mic{width:30px;height:30px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font-size:16px;flex:none}
.mtx{display:flex;flex-direction:column;gap:2px;min-width:0;width:100%}
.mtx b{font-size:calc(13px * var(--ts));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mtx small{font-size:calc(12px * var(--ts));color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mcn{display:flex;gap:10px;font-size:calc(13px * var(--ts));font-variant-numeric:tabular-nums;white-space:nowrap}
#mine.n1 .mt{flex-direction:row;align-items:center;gap:12px;padding-right:60px}
#mine.n1 .mph{top:50%;right:8px;margin-top:-22px}
#mine.n1 .mph span{width:38px;height:38px;font-size:18px}
#mine.n1 .mt .mic{width:40px;height:40px;font-size:20px}
#mine.n1 .mtx{flex:1;width:auto}
#mine.n1 .mtx b{font-size:calc(15px * var(--ts))}
#mine.n1 .mcn{font-size:calc(15px * var(--ts))}
#mine.n3 .mt{padding:10px}
#mine.n3 .mtx b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.25}
#mine.n3 .mtx small{white-space:normal;line-height:1.25}
#mine.n3 .mcn{gap:8px;flex-wrap:wrap;margin-top:auto}
#msheet{position:fixed;inset:0;z-index:46;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#msheet[hidden]{display:none}
.msp{width:100%;max-height:92vh;background:var(--bg);border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:up .22s ease-out}
.msgrab{width:40px;height:5px;border-radius:999px;background:var(--line);margin:8px auto 0;flex:none}
.msh{display:flex;align-items:center;gap:12px;padding:10px 16px 14px;border-bottom:1px solid var(--line)}
.msh .mic{width:42px;height:42px;border-radius:50%;background:var(--soft);display:grid;place-items:center;font-size:22px;flex:none}
.mtt{flex:1;min-width:0}
.mtt b{display:block;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mtt small{display:block;color:var(--mut);font-size:13px}
.mbtn{width:40px;height:40px;border-radius:50%;padding:0;background:var(--soft);color:var(--fg);font-size:18px;flex:none}
.msb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px 16px;display:flex;flex-direction:column;gap:18px}
.msb>*{flex-shrink:0}   /* a long list scrolls; it never squeezes its rows into each other */
.msect{font-size:16px;margin-bottom:8px}
.mbox{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border-radius:14px;background:var(--card);color:var(--fg);text-align:left;font-weight:400;font-size:14px;line-height:1.35}
.mbox.muted{color:var(--mut)}
.mstack{display:flex;flex:none}
.mstack .mavw{margin-left:-6px;box-shadow:0 0 0 2px var(--card);font-size:11px}
.mstack .mavw:first-child{margin-left:0}
.mkt{flex:1;min-width:0}
.mall{color:var(--accent);font-weight:700;font-size:13px;white-space:nowrap}
.mavw{position:relative;border-radius:50%;background:var(--soft);color:var(--mut);display:grid;place-items:center;font-weight:700;font-size:12px;flex:none;overflow:hidden}
.mavw img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mcom{display:flex;gap:10px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}
.mctx{flex:1;min-width:0}
.mctx b{font-size:14px}
.mctx small{color:var(--mut);font-size:12px;margin-left:4px}
.mctx p{margin:3px 0 0;font-size:15px;line-height:1.35;word-break:break-word}
.mheart{flex:none;min-width:52px;height:44px;border-radius:12px;background:transparent;color:var(--mut);display:flex;align-items:center;justify-content:center;gap:5px;padding:0 6px;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.mheart svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.mheart.on{color:var(--accent)}
.mheart.on svg{fill:currentColor}
.mheart:disabled{background:transparent;opacity:.55}
.mrow{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}
.mname{flex:1;min-width:0;font-weight:600;font-size:15px}
.mtag{font-size:12px;color:var(--mut);font-weight:600;white-space:nowrap}
.msf{padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);flex:none}
.msf button{width:100%;padding:12px}
.mnote{color:var(--mut);font-size:13px;margin:0}
.pabtns{display:flex;flex-direction:column;gap:10px}
.pabtn{position:relative;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;column-gap:12px;align-items:center;width:100%;padding:12px 14px;border-radius:16px;background:var(--card);color:var(--fg);text-align:left;border:1.5px solid color-mix(in srgb,var(--accent) 35%,transparent);box-shadow:0 3px 0 color-mix(in srgb,var(--accent) 45%,transparent);transition:transform .08s,box-shadow .08s}
.pabtn:active{transform:translateY(3px);box-shadow:0 0 0 transparent}
.pabtn .paic{grid-row:1/3;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:color-mix(in srgb,var(--accent) 16%,var(--bg));font-size:21px}
.pabtn b{font-size:15px}
.pabtn small{grid-column:2;color:var(--mut);font-size:12.5px;font-weight:500}
.pabtn i{grid-column:3;grid-row:1/3;font-style:normal;font-size:24px;color:var(--accent);font-weight:700}
.pasrc{display:flex;gap:10px}
.pasrc .pabtn{grid-template-columns:auto 1fr;grid-template-rows:auto}
.pasrc .pabtn .paic{grid-row:1}
.paths{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.paths button{flex:none;width:84px;height:84px;padding:0;border-radius:12px;overflow:hidden;background:var(--soft)}
.paths img{width:100%;height:100%;object-fit:cover;display:block}
.paload{display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;background:var(--card)}
.paload b{display:block;font-size:14px}.paload small{color:var(--mut);font-size:12.5px}
.paspin{flex:none;width:26px;height:26px;border-radius:50%;border:3px solid color-mix(in srgb,var(--accent) 25%,transparent);border-top-color:var(--accent);animation:paspin .8s linear infinite}
@keyframes paspin{to{transform:rotate(360deg)}}
.painsight{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--accent) 10%,var(--card));border-left:4px solid var(--accent)}
.painsight small{display:block;color:var(--accent);font-weight:700;font-size:12px;margin-bottom:4px}
.painsight p{margin:0;font-size:13.5px;line-height:1.4}
.pain{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit;font-size:15px}
textarea.pain{resize:vertical;line-height:1.4}
.pachips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.padopt{display:block;width:100%;margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--soft);color:var(--fg);text-align:left;font-weight:500;font-size:13.5px;line-height:1.4;white-space:pre-line;border:1.5px solid transparent}
.padopt.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--bg))}
.patw{display:flex;gap:8px;align-items:center}
.patw .pain{flex:1;font-size:14px}
.patw .sm{flex:none;white-space:nowrap}
.pawarn{justify-content:space-between}
.pafoot{display:flex;gap:10px}
.pafoot button{flex:1}
.paprev{position:relative;border-radius:14px;overflow:hidden;background:var(--soft);min-height:180px}
.paprev img{display:block;width:100%;height:auto}
.pabusy{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:0 24px;text-align:center;background:rgba(0,0,0,.5);color:#fff;font-size:14px}
.pabusy small{opacity:.75;font-size:12px}
.paprev.working img{filter:saturate(.6) blur(1px);animation:pabreath 2.4s ease-in-out infinite}
@keyframes pabreath{50%{filter:saturate(1.2) blur(0)}}
.pamode{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--soft)}
.pamode button{flex:1;padding:9px 8px;border-radius:999px;background:transparent;color:var(--mut);font-size:14px}
.pamode button.on{background:var(--accent);color:#fff}
.pamode button[disabled]{opacity:.45}
@media (prefers-reduced-motion:reduce){.paspin{animation-duration:2.4s}}
.paview{display:block;width:100%;padding:0;border:0;border-radius:0;background:none}
.paexp{position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-size:15px;pointer-events:none}
.pacmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
.pacell{position:relative;display:flex;flex-direction:column;gap:6px;padding:0;border:0;background:none;color:var(--fg);text-align:center}
.pabox{display:block;width:100%;max-height:46vh;border-radius:12px;overflow:hidden;background:#000;border:2px solid var(--line)}
.pacell.res .pabox{border-color:var(--accent);box-shadow:0 6px 18px color-mix(in srgb,var(--accent) 30%,transparent)}
.pabox img{display:block;width:100%;height:100%;object-fit:contain}
.pacell b{font-size:13px}
.pacell.res b{color:var(--accent)}
.pacell i{position:absolute;right:8px;top:8px;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-style:normal;font-size:14px}
.pahint{text-align:center}
#paview{position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;background:#000;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 12px)}
#paview[hidden]{display:none}
.pvtop{display:flex;align-items:center;gap:12px;color:#fff}
.pvtop .pamode{flex:1;max-width:320px;margin:0 auto}
.pvtop b{flex:1;text-align:center}
.pvsp{width:36px;flex:none}
.pvimg{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;margin:10px 0;padding:0;border:0;border-radius:0;background:none}
.pvimg img{max-width:100%;max-height:100%;object-fit:contain;animation:pvin .25s ease-out}
@keyframes pvin{from{opacity:.4;transform:scale(.98)}}
.pvbot{display:flex;align-items:center;justify-content:space-between;gap:12px;color:rgba(255,255,255,.6);font-size:13px}
.palist{display:flex;flex-direction:column;gap:6px}
.pathumbs{display:flex;gap:8px;overflow-x:auto;padding:2px 0 4px}
.path{position:relative;flex:none;width:72px;height:72px;border-radius:12px;overflow:hidden;border:2px solid var(--accent)}
.path img{width:100%;height:100%;object-fit:cover;display:block}
.parm{position:absolute;top:3px;right:3px;width:22px;height:22px;padding:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:12px;line-height:22px}
.paadd{position:relative;flex:none;width:72px;height:72px;padding:0;border-radius:12px;border:2px dashed var(--line);background:var(--soft);color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.paadd b{font-size:22px;line-height:1}
.paadd small{font-size:11px;color:var(--mut)}
.paadd.pact{overflow:hidden;border-style:solid}
.paadd.pact img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75}
.paadd.pact i{position:relative;font-style:normal;font-size:22px;font-weight:800;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.paorig{position:absolute;left:10px;top:10px;padding:4px 9px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;font-weight:700}
.paask{display:flex;flex-direction:column;gap:8px}
.paask textarea.pain{font-size:15px}
.pago{margin:6px 0 4px}
.pastudio{display:flex;flex-direction:column;gap:12px}
.pafxwrap{position:relative;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 10px 26px rgba(0,0,0,.35)}
.pafxwrap{height:min(38vh,380px)}
.paprev.small img{max-height:34vh;width:100%;object-fit:contain;background:#000}
.pafxwrap img{display:block;width:100%;height:100%;object-fit:cover;transition:filter 1.2s ease;transform-origin:50% 45%}
.pafxwrap i{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1s ease}
.pafxtag{position:absolute;left:10px;top:10px;padding:5px 10px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;font-weight:800;letter-spacing:.3px}
.pafxwrap::after{content:"";position:absolute;top:0;bottom:0;width:38%;left:-45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-18deg);animation:pasweep 2.6s ease-in-out infinite}
@keyframes pasweep{to{left:120%}}
.pastudio[data-fx="sketch"] img{filter:grayscale(1) contrast(1.9) brightness(1.15)}
.pastudio[data-fx="sketch"] .pafx1{opacity:.35;background:repeating-linear-gradient(115deg,transparent 0 6px,rgba(0,0,0,.35) 6px 7px)}
.pastudio[data-fx="sepia"] img{filter:sepia(1) contrast(1.15) brightness(.95)}
.pastudio[data-fx="sepia"] .pafx1{opacity:1;background:radial-gradient(ellipse at center,transparent 45%,rgba(40,20,0,.65) 100%)}
.pastudio[data-fx="pop"] img{filter:saturate(3) contrast(1.4) hue-rotate(20deg)}
.pastudio[data-fx="pop"] .pafx1{opacity:.45;background:radial-gradient(circle,rgba(255,40,90,.9) 1.5px,transparent 2px) 0 0/10px 10px;mix-blend-mode:multiply}
.pastudio[data-fx="scan"] img{filter:brightness(1.1) saturate(.6)}
.pastudio[data-fx="scan"] .pafx1{opacity:.5;background:repeating-linear-gradient(0deg,rgba(0,0,0,.45) 0 2px,transparent 2px 5px)}
.pastudio[data-fx="scan"] .pafx2{opacity:1;background:linear-gradient(180deg,transparent,rgba(0,255,200,.35),transparent) 0 0/100% 22% no-repeat;animation:pascan 2s linear infinite}
@keyframes pascan{from{background-position:0 -30%}to{background-position:0 130%}}
.pastudio[data-fx="glitch"] img{animation:paglitch .9s steps(2) infinite;filter:saturate(1.4) contrast(1.2)}
.pastudio[data-fx="glitch"] .pafx1{opacity:.55;background:linear-gradient(90deg,rgba(255,0,80,.45),transparent 30%,transparent 70%,rgba(0,220,255,.45));mix-blend-mode:screen}
@keyframes paglitch{0%{transform:translate(0)}20%{transform:translate(-6px,2px)}40%{transform:translate(5px,-2px) skewX(2deg)}60%{transform:translate(-3px,0)}80%{transform:translate(4px,3px)}100%{transform:translate(0)}}
.pastudio[data-fx="halftone"] img{filter:grayscale(1) contrast(2.2)}
.pastudio[data-fx="halftone"] .pafx1{opacity:.7;background:radial-gradient(circle,#000 1.6px,transparent 2.2px) 0 0/7px 7px;mix-blend-mode:screen}
.pastudio[data-fx="halftone"] .pafx2{opacity:.35;background:#ffe45c;mix-blend-mode:multiply}
.pastudio[data-fx="neon"] img{filter:invert(1) hue-rotate(180deg) saturate(3) contrast(1.3)}
.pastudio[data-fx="neon"] .pafx1{opacity:.5;background:linear-gradient(160deg,rgba(255,0,200,.5),rgba(0,200,255,.4));mix-blend-mode:overlay}
.pastudio[data-fx="zoom"] img{animation:pazoom 4.2s ease-in-out both;filter:saturate(1.2)}
@keyframes pazoom{from{transform:scale(1)}to{transform:scale(1.35) translate(-3%,2%)}}
.pacard{padding:14px;border-radius:16px;background:var(--card);display:flex;flex-direction:column;gap:9px}
.pasteps{display:flex;gap:6px;flex-wrap:wrap}
.pasteps span{padding:5px 9px;border-radius:999px;background:var(--soft);color:var(--mut);font-size:12px;font-weight:700}
.pasteps span.done{color:#2fbf71}
.pasteps span.on{background:var(--accent);color:#fff;animation:papulse 1.2s ease-in-out infinite}
@keyframes papulse{50%{opacity:.75}}
.paline{font-size:15px;line-height:1.35;min-height:2.7em}
.paline.in{animation:paline .45s ease-out}
@keyframes paline{from{opacity:0;transform:translateY(6px)}}
.pabar{height:8px;border-radius:99px;background:var(--soft);overflow:hidden}
.pabar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ff6b3d,#ffd36b,#a53dff) 0 0/200% 100%;transition:width .25s linear;animation:pabarflow 2s linear infinite}
@keyframes pabarflow{to{background-position:-200% 0}}
.pameta{color:var(--mut);font-size:12px}
.paplan{padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent) 9%,var(--bg));border-left:3px solid var(--accent);animation:paline .5s ease-out}
.paplan small{display:block;color:var(--accent);font-weight:800;font-size:11px;letter-spacing:.5px;text-transform:uppercase}
.paplan>b{display:block;margin:3px 0 6px;font-size:15px}
.paplst{display:flex;flex-wrap:wrap;gap:5px}
.paplst span{padding:3px 8px;border-radius:8px;background:var(--soft);font-size:11.5px;color:var(--mut)}
.paplst span b{color:var(--fg)}
.paplan p{margin:7px 0 0;font-size:12.5px;color:var(--mut);line-height:1.4}
@media (prefers-reduced-motion:reduce){.pafxwrap::after,.pastudio img,.pafx2,.pasteps span.on,.pabar i{animation:none!important}}
#det{position:fixed;inset:0;z-index:45;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#det[hidden]{display:none}
.detp{width:100%;max-height:92vh;background:var(--bg);border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:up .22s ease-out}
@keyframes up{from{transform:translateY(40px);opacity:.4}}
.deth{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--card)}
.detwho{flex:1;display:flex;align-items:center;gap:10px;min-width:0}
.detwho .av{width:36px;height:36px}
.detwho b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.deth .lbx{background:var(--soft);color:var(--fg)}
.detb{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px}
.route{margin:var(--gap) 0 0;border-radius:14px;overflow:hidden;background:var(--soft)}
section.person .route{display:none}
#det .route{display:block}
.hbtn.hstory{border-radius:12px;flex:none}
#storysheet{position:fixed;inset:0;z-index:46;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}
#storysheet[hidden]{display:none}
.stb{gap:12px}
.stwait{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:34px 10px}
.stquill{font-size:40px;animation:quill 1.1s ease-in-out infinite alternate}
@keyframes quill{from{transform:translateX(-10px) rotate(-8deg)}to{transform:translateX(10px) rotate(8deg)}}
.stline{color:var(--mut);font-size:13px}
.sttitle{margin:0;font-size:calc(22px * var(--ts));line-height:1.2}
.stb .badge-ai{align-self:flex-start}
.stbar{width:min(280px,80%);height:8px;border-radius:999px;background:var(--soft);overflow:hidden;margin-top:6px}
.stbar i{display:block;height:100%;width:0;background:var(--accent);border-radius:999px;transition:width .35s ease-out}
.ststeps{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;text-align:left;font-size:14px;color:var(--mut)}
.ststeps li{display:flex;gap:8px;align-items:center}
.ststeps li.now{color:var(--fg);font-weight:600}
.ststeps li.done{color:var(--fg)}
.ststeps li.done .sti{color:#2fbf71}
.sti{width:16px;text-align:center;flex:none}
.stb > *{flex:none}
.stcast{display:flex;gap:12px;overflow-x:auto;margin:0 -16px;padding:4px 16px 4px;scrollbar-width:none}
.stcast::-webkit-scrollbar{display:none}
.stc{display:flex;flex-direction:column;align-items:center;gap:4px;flex:none;width:52px}
.stc small{font-size:11px;color:var(--mut);max-width:52px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stc .mavw{font-size:14px}
.stc .mavw.got{box-shadow:0 0 0 2px #2fbf71}
.stc .mavw.wait{box-shadow:0 0 0 2px var(--accent)}
.stph{display:grid;gap:6px}
.stph.n2{grid-template-columns:1fr 1fr}
.stph.n3{grid-template-columns:1fr 1fr 1fr}
.stph img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;background:var(--soft);cursor:zoom-in}
.stph.n1 img{aspect-ratio:16/10}
.stp{margin:0;font-size:calc(16px * var(--ts));line-height:1.5}
.stf{display:flex;gap:10px}
#storysheet .shrow{padding:10px 16px 0;border-top:1px solid var(--line)}
#storysheet .shrow button{width:100%;padding:13px 16px;font-size:calc(16px * var(--ts))}
#storysheet .shnote{margin:6px 0 0;text-align:center;color:var(--mut);font-size:calc(12.5px * var(--ts))}
.sttw{margin:18px 0 12px}
.sttw small{display:block;margin-bottom:7px;color:var(--mut);font-size:calc(12px * var(--ts));font-weight:700}
.sttwr,.stchips{display:flex;flex-wrap:wrap;gap:6px}
.stchips{margin-top:8px}
.stchip{background:var(--soft);color:var(--fg);border:1px solid transparent;padding:7px 11px;font-size:calc(13px * var(--ts));font-weight:600}
.stchip.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--bg))}
#cfgsheet .stchip{background:var(--soft);border:1px solid transparent;border-radius:999px;padding:7px 11px;font-size:calc(13px * var(--ts));font-weight:600}
#cfgsheet .stchip.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--bg))}
#storysheet .mic{display:none}   /* room for the title next to the language pills */
.sthint{display:block;margin-top:12px}
#cpick{padding:12px 16px 4px;border-top:1px solid var(--line)}
#cpick p{margin:0 0 8px;font-size:calc(13px * var(--ts));color:var(--mut);font-weight:600}
#cpick .cwh{display:flex;flex-direction:column;gap:3px;margin-bottom:8px}
#cpick .cwh b{font-size:calc(16px * var(--ts))}
#cpick .cwh small{color:var(--mut);font-size:calc(12.5px * var(--ts))}
#cpick textarea{margin-bottom:8px}
#cpick .pachips{margin:0 0 10px}
#cpick .cwback{display:block;margin:2px auto 8px;font-size:calc(13px * var(--ts))}
#storysheet [data-act="story-comic-share"]{position:relative;overflow:hidden;background:var(--accent);color:#fff}
#storysheet [data-act="story-comic-share"].pulse{animation:shpulse 1.6s ease-in-out infinite}
#storysheet [data-act="story-comic-share"].pulse::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:cpshine 2.4s ease-in-out infinite}
#storysheet [data-act="story-comic-share"].pulse .shic{display:inline-block;animation:shbob 1.6s ease-in-out infinite}
@keyframes shpulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 60%,transparent)}70%,100%{box-shadow:0 0 0 12px transparent}}
@keyframes shbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px) rotate(-8deg)}}
#storysheet [data-act="story-comic-share"].shared{background:var(--soft);color:var(--fg)}
@media (prefers-reduced-motion:reduce){#storysheet [data-act="story-comic-share"].pulse,#storysheet [data-act="story-comic-share"].pulse::after,#storysheet [data-act="story-comic-share"].pulse .shic{animation:none}}
.cprow{display:flex;gap:8px}
.cpb{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;padding:10px 6px;background:var(--soft);color:var(--fg);border:2px solid transparent;border-radius:16px;font-size:calc(13px * var(--ts));font-weight:700}
.cpb.on{border-color:var(--accent)}
.cpai{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:14px 14px 14px 12px;text-align:left;background:linear-gradient(120deg,#ff6b3d,#e0408f 55%,#a53dff);color:#fff;border:0;border-radius:18px;box-shadow:0 5px 0 #7b22b8,0 10px 22px rgba(165,61,255,.35);transform:translateY(0);transition:transform .08s,box-shadow .08s;-webkit-tap-highlight-color:transparent}
.cpai:active{transform:translateY(4px);box-shadow:0 1px 0 #7b22b8,0 4px 10px rgba(165,61,255,.3)}
.cpai::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);animation:cpshine 3.2s ease-in-out infinite}
@keyframes cpshine{0%,55%{left:-40%}85%,100%{left:120%}}
.cpaiic{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.22);font-size:22px}
.cpait{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.cpait b{font-size:calc(16px * var(--ts));font-weight:800}
.cpait small{font-size:calc(12px * var(--ts));font-weight:600;opacity:.92;line-height:1.3}
.cpaigo{flex:none;padding:9px 14px;border-radius:999px;background:#fff;color:#7b22b8;font-weight:800;font-size:calc(14px * var(--ts));box-shadow:0 2px 6px rgba(0,0,0,.18)}
.cpai[disabled]{background:var(--soft);color:var(--mut);box-shadow:none}
.cpai[disabled]::after{display:none}
.cpai[disabled] .cpaiic{background:color-mix(in srgb,var(--fg) 8%,transparent)}
.cpai[disabled] .cpaigo{background:transparent;color:var(--mut);box-shadow:none;border:1.5px solid var(--line)}
#cfab{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background:radial-gradient(120% 80% at 50% 0%,#2b1f4a 0%,#120d22 55%,#07050f 100%);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 14px) 0 calc(env(safe-area-inset-bottom,0px) + 10px);overflow:hidden;animation:cfin .35s ease-out both;font-family:-apple-system,system-ui,sans-serif}
@keyframes cfin{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
.cfreel{flex:none;height:18px;background:repeating-linear-gradient(90deg,#000 0 10px,transparent 10px 22px) 0 50%/44px 8px repeat-x,#1b1b1b;animation:cfreel 1.2s linear infinite;opacity:.9}
@keyframes cfreel{to{background-position:44px 50%,0 0}}
.cfhead{display:flex;align-items:center;gap:12px;padding:14px 18px 8px}
.cfclap{font-size:30px;display:inline-block;transform-origin:20% 80%;animation:cfclap 1.6s ease-in-out infinite}
@keyframes cfclap{0%,70%,100%{transform:rotate(0)}78%{transform:rotate(-14deg)}86%{transform:rotate(0)}}
.cfhead div{flex:1;min-width:0}
.cfhead b{display:block;font-size:20px;font-weight:900;letter-spacing:.5px}
.cfhead small{display:block;margin-top:2px;color:#cbbcff;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cftime{font:700 15px ui-monospace,Menlo,monospace;color:#ffd36b;background:rgba(255,211,107,.12);padding:5px 9px;border-radius:8px}
.cfline{display:flex;justify-content:space-between;list-style:none;margin:6px 14px 0;padding:0;position:relative}
.cfline::before{content:"";position:absolute;left:18px;right:18px;top:19px;height:3px;background:repeating-linear-gradient(90deg,#3a2f5c 0 8px,#241c3d 8px 16px);animation:cfbelt .8s linear infinite}
@keyframes cfbelt{to{background-position:16px 0}}
.cfline li{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:18px;opacity:.38;transition:opacity .3s}
.cfline li i{font-style:normal;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#241c3d;border:2px solid #3a2f5c;transition:all .3s}
.cfline li span{font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:#cbbcff}
.cfline li.done{opacity:.75}
.cfline li.done i{background:#2fbf71;border-color:#2fbf71}
.cfline li.on{opacity:1}
.cfline li.on i{background:#ff6b3d;border-color:#ffd36b;box-shadow:0 0 0 6px rgba(255,107,61,.2),0 0 22px rgba(255,107,61,.6);animation:cfpulse 1.2s ease-in-out infinite}
@keyframes cfpulse{50%{transform:scale(1.12)}}
.cfstage{position:relative;flex:1;min-height:0;margin:14px 14px 0;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);overflow:hidden;display:flex;align-items:center;justify-content:center;padding:16px}
.cfstage::before{content:"";position:absolute;top:-30%;left:-20%;width:60%;height:160%;background:radial-gradient(closest-side,rgba(255,236,170,.16),transparent);animation:cfspot 5s ease-in-out infinite alternate;pointer-events:none}
@keyframes cfspot{to{left:60%}}
.cfscene{position:relative;width:100%;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:14px 10px}
.cfscene h4{width:100%;margin:0 0 6px;text-align:center;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#ffd36b}
.cfstar{display:flex;flex-direction:column;align-items:center;gap:6px;width:78px;animation:cfpop .55s cubic-bezier(.2,1.6,.4,1) both}
@keyframes cfpop{from{opacity:0;transform:translateY(24px) scale(.4)}to{opacity:1;transform:none}}
.cfstar .cff{width:62px;height:62px;border-radius:50%;border:3px solid #ffd36b;background:#3a2f5c center/cover;display:grid;place-items:center;font-weight:900;font-size:20px;box-shadow:0 6px 16px rgba(0,0,0,.4)}
.cfstar b{max-width:78px;font-size:11px;font-weight:800;background:#fff;color:#111;padding:2px 7px;border-radius:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:rotate(-3deg)}
.cfpol{width:96px;padding:6px 6px 18px;background:#fff;border-radius:3px;box-shadow:0 8px 20px rgba(0,0,0,.5);animation:cffly .7s cubic-bezier(.2,1.3,.4,1) both}
.cfpol img{display:block;width:84px;height:84px;object-fit:cover;background:#ddd}
@keyframes cffly{from{opacity:0;transform:translate(120px,-60px) rotate(30deg) scale(.6)}}
.cfpaper{width:100%;max-width:420px;max-height:100%;overflow:hidden;background:#fbf6e6;color:#2b1d10;border-radius:6px;padding:18px 18px 22px;box-shadow:0 10px 30px rgba(0,0,0,.5);font:15px/1.5 "American Typewriter","Courier New",monospace;transform:rotate(-1.2deg);animation:cfpop .5s both}
.cfpaper b{display:block;margin-bottom:10px;font-size:17px;text-transform:uppercase;letter-spacing:1px}
.cfpaper p{margin:0;min-height:4.5em}
.cfpaper p::after{content:"▌";animation:cfblink .7s steps(1) infinite}
@keyframes cfblink{50%{opacity:0}}
.cfpages{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:12px;width:100%;max-width:440px}
.cfpage{position:relative;aspect-ratio:2/3;border-radius:8px;background:#f4efe1 repeating-linear-gradient(45deg,transparent 0 9px,rgba(0,0,0,.06) 9px 10px);color:#222;padding:8px;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.45);animation:cfpop .5s both;transform-style:preserve-3d}
.cfpage .cfpn{position:absolute;top:6px;left:8px;font:900 11px/1 system-ui;letter-spacing:1px;color:#7b22b8}
.cfpage .cfbub{display:block;margin-top:16px;font-size:9px;line-height:1.25;font-weight:600;background:#fff;border:1.5px solid #222;border-radius:10px;padding:3px 6px;animation:cfpop .45s both}
.cfpage .cfbub+.cfbub{margin-top:5px}
.cfpage.inking::after{content:"🖌️";position:absolute;font-size:22px;animation:cfbrush 2.4s ease-in-out infinite}
@keyframes cfbrush{0%{left:8%;top:20%}25%{left:70%;top:35%}50%{left:15%;top:60%}75%{left:65%;top:78%}100%{left:8%;top:20%}}
.cfpage.inking{background:linear-gradient(110deg,#f4efe1 30%,#ffe9a8 45%,#f4efe1 60%) 0 0/250% 100%,#f4efe1;animation:cfpop .5s both,cfwet 1.8s linear infinite}
@keyframes cfwet{to{background-position:-250% 0}}
.cfpage.ready{padding:0;animation:cfflip .7s ease-out both}
.cfpage.ready img{width:100%;height:100%;object-fit:cover;display:block}
.cfpage.ready::before{content:"✓";position:absolute;right:6px;bottom:6px;width:22px;height:22px;border-radius:50%;background:#2fbf71;color:#fff;display:grid;place-items:center;font-weight:900;font-size:13px}
.cfpage.failed{background:#3a1f2a;color:#ffb3c7;display:grid;place-items:center;font-size:11px;font-weight:700;text-align:center}
@keyframes cfflip{from{transform:rotateY(90deg)}to{transform:none}}
.cfstamp{position:absolute;left:50%;top:50%;padding:10px 18px;border:4px solid #ff3d6e;border-radius:10px;color:#ff3d6e;font:900 26px/1 system-ui;letter-spacing:3px;background:rgba(7,5,15,.55);transform:translate(-50%,-50%) rotate(-12deg);animation:cfstamp .45s cubic-bezier(.2,1.6,.4,1) both}
@keyframes cfstamp{from{opacity:0;transform:translate(-50%,-50%) rotate(-12deg) scale(2.4)}}
.cfquip{margin:12px 18px 0;min-height:1.3em;text-align:center;color:#ffd36b;font-size:14px;font-weight:700;transition:opacity .3s}
.cfbar{margin:10px 18px 0;height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}
.cfbar i{display:block;height:100%;width:3%;border-radius:99px;background:linear-gradient(90deg,#ff6b3d,#ffd36b,#a53dff);background-size:200% 100%;transition:width .8s ease;animation:cfwet 2s linear infinite}
.cfnote{margin:8px 18px 10px;text-align:center;color:#8e84ad;font-size:12px}
@media (prefers-reduced-motion:reduce){.cpai::after,.cfreel,.cfclap,.cfline::before,.cfline li.on i,.cfstage::before,.cfpaper p::after,.cfpage.inking::after,.cfbar i{animation:none}}
.cpsw{display:flex;gap:3px;padding:5px;border:3px solid;border-radius:8px}
.cpsw i{display:block;width:16px;height:26px;border-radius:2px}
.stlw .lngs{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--soft)}
.stlw .lng{flex:none;background:transparent;color:var(--mut);border:0;padding:6px 9px;font-size:calc(12px * var(--ts));font-weight:700;line-height:1.2}
.stlw .lng.on{background:var(--bg);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.stlw .lng:disabled{opacity:.5}
.stf[hidden]{display:none}
.stf button{flex:1;padding-left:8px;padding-right:8px;white-space:nowrap}
@media (prefers-reduced-motion: reduce){.stquill{animation:none}}
.route [hidden]{display:none}
.rmap{display:block;width:100%;aspect-ratio:2/1;object-fit:cover;cursor:pointer}
.rline{fill:none;stroke:var(--accent);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.rstart{fill:#2fbf71;stroke:var(--card);stroke-width:3}
.rend{fill:var(--fg);stroke:var(--card);stroke-width:3}
.detb .act{border-top:0;margin-top:0;padding:4px 2px 0}
.detb .photos img{height:170px;max-width:260px}
.detf{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card)}
.detf button{padding:11px 8px;font-size:calc(14px * var(--ts))}
.ttl{cursor:pointer}
#sendov{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.8);display:grid;place-items:center;touch-action:none;padding:20px}
#sendov[hidden]{display:none}
.sv{width:min(330px,100%);background:var(--card);border-radius:24px;padding:20px 18px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45)}
.stage{position:relative;width:280px;height:130px;margin:0 auto 8px}
.arc{position:absolute;inset:0;width:280px;height:130px;overflow:visible}
.arc path{fill:none;stroke:var(--line);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:3 8;animation:ants .7s linear infinite}
@keyframes ants{to{stroke-dashoffset:-22}}
.me,.them{position:absolute;top:37px;width:56px;height:56px;border-radius:50%;background:var(--soft);display:grid;place-items:center;overflow:hidden}
.me{left:6px;font-size:calc(26px * var(--ts));animation:scribble 1.9s ease-in-out infinite}
.them{left:218px;font-weight:700;color:var(--mut);font-size:calc(18px * var(--ts));box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--accent);animation:catch 1.9s ease-in-out infinite}
.them img{width:100%;height:100%;object-fit:cover}
.plane{position:absolute;left:0;top:0;width:30px;height:30px;font-size:calc(26px * var(--ts));line-height:30px;animation:fly 1.9s ease-in-out infinite;will-change:transform}
@keyframes fly{
  0%{transform:translate(47px,50px) rotate(-35deg) scale(.5);opacity:0}
  10%{opacity:1}
  25%{transform:translate(86px,24px) rotate(-18deg) scale(.9)}
  50%{transform:translate(125px,15px) rotate(0) scale(1.1)}
  75%{transform:translate(164px,24px) rotate(18deg) scale(.9)}
  92%{opacity:1}
  100%{transform:translate(203px,50px) rotate(35deg) scale(.4);opacity:0}}
@keyframes catch{0%,82%{transform:scale(1)}90%{transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes scribble{0%,100%{transform:rotate(0)}10%{transform:rotate(-12deg)}20%{transform:rotate(8deg)}30%{transform:rotate(0)}}
.chk{position:absolute;left:252px;top:28px;width:28px;height:28px;border-radius:50%;background:#2fb344;color:#fff;font-weight:800;font-size:calc(16px * var(--ts));display:grid;place-items:center;transform:scale(0)}
.bit{position:absolute;left:236px;top:55px;font-size:calc(18px * var(--ts));pointer-events:none;animation:pop .95s ease-out forwards}
@keyframes pop{0%{transform:translate(0,0) scale(.3);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1.1);opacity:0}}
#sendov.ok .plane{display:none}
#sendov.ok .them{animation:landed .6s cubic-bezier(.3,1.6,.5,1)}
#sendov.ok .chk{animation:chk .45s .15s cubic-bezier(.3,1.6,.5,1) forwards}
#sendov.ok .arc path,#sendov.fail .arc path{animation:none;stroke:var(--soft)}
#sendov.ok .me,#sendov.fail .me,#sendov.fail .them{animation:none}
@keyframes landed{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes chk{to{transform:scale(1)}}
#sendov.fail .plane{animation:fall .9s ease-in forwards}
@keyframes fall{0%{transform:translate(125px,15px) rotate(0);opacity:1}100%{transform:translate(140px,110px) rotate(150deg);opacity:0}}
.svt{font-size:calc(18px * var(--ts));font-weight:700;margin-top:4px}
.svs{color:var(--mut);font-size:calc(14px * var(--ts));margin-top:4px;min-height:2.6em}
.svq{margin:10px 0 0;font-size:calc(14px * var(--ts));font-style:italic;color:var(--fg);opacity:.85;word-break:break-word}
.svok{margin-top:14px;min-width:120px}
@media (prefers-reduced-motion:reduce){
  .plane{animation:none;transform:translate(125px,15px)}
  .me,.them,.arc path{animation:none}
  .bit{display:none}}
#sheet{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.45);display:flex;align-items:flex-end}
#sheet[hidden]{display:none}
.shc{width:100%;background:var(--card);border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));display:grid;gap:8px}
.shc button{padding:13px}
.lbtop{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;color:#fff;font-size:calc(14px * var(--ts));font-variant-numeric:tabular-nums;min-height:58px}
.lbx{background:rgba(255,255,255,.18);color:#fff;width:38px;height:38px;padding:0;font-size:calc(16px * var(--ts))}
.lbs{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x;overscroll-behavior-x:contain}
.lbs::-webkit-scrollbar{display:none}
.lbi{flex:0 0 100%;height:100%;display:grid;place-items:center;scroll-snap-align:center;scroll-snap-stop:always;padding:0 6px 150px;overflow:hidden}
#lb .lbi.bad img{display:none}
#lb .lbi.bad::after{content:'This photo didn’t load';color:#bbb;font-size:15px}
.lbi img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;transform-origin:center center;will-change:transform;-webkit-user-select:none;user-select:none;-webkit-user-drag:none;pointer-events:none}
.lbbot{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 0 calc(18px + env(safe-area-inset-bottom,0px));pointer-events:none;background:linear-gradient(transparent,rgba(0,0,0,.7))}
.lbthumbs{pointer-events:auto;display:flex;gap:6px;max-width:100%;overflow-x:auto;padding:4px 16px;scrollbar-width:none;scroll-behavior:smooth}
.lbthumbs::-webkit-scrollbar{display:none}
.lbthumbs:empty{display:none}
.lbthumbs button{flex:none;width:52px;height:52px;padding:0;border-radius:10px;overflow:hidden;background:#222;opacity:.5;outline:2px solid transparent;outline-offset:-2px;transition:opacity .2s,outline-color .2s,transform .2s}
.lbthumbs button.on{opacity:1;outline-color:#fff;transform:scale(1.08)}
.lbthumbs img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.lbclose{pointer-events:auto;background:#fff;color:#111;font-size:calc(16px * var(--ts));font-weight:700;padding:12px 28px;box-shadow:0 6px 20px rgba(0,0,0,.45)}
.lbhint{color:rgba(255,255,255,.6);font-size:calc(12px * var(--ts));transition:opacity .3s}
#lb.zoomed .lbhint{opacity:0}
.photos img{height:var(--ph);max-width:220px;border-radius:12px;flex:none;object-fit:cover;scroll-snap-align:start;background:var(--soft)}
.bar{display:flex;align-items:center;gap:6px;margin-top:12px}
.counts{flex:1;color:var(--mut);font-size:calc(13px * var(--ts))}.counts i{font-style:normal;font-variant-numeric:tabular-nums}
.cbox{margin-top:8px}.cbox[hidden]{display:none}
.crow{display:flex;gap:6px;align-items:flex-end}
.aiz{margin-top:12px}
.sgo{display:block;width:100%;padding:13px 16px;font-size:calc(16px * var(--ts));font-weight:700;color:var(--accent);
  background:color-mix(in srgb,var(--accent) 11%,var(--bg));border:1px solid color-mix(in srgb,var(--accent) 32%,transparent)}
.sgo:disabled{opacity:.7}
.sgrow{display:flex;gap:8px}
.sgrow .sgo{flex:1;min-width:0;padding-left:8px;padding-right:8px;white-space:nowrap}
.sgrow .sgem{flex:0 0 auto;width:auto;padding:13px 16px}
/* once ideas show, their own button gives way to ↻; the other kind stays one tap away */
.aiz.has:not(.emo) .sgo:not(.sgem),.aiz.has.emo .sgem{display:none}
.aiz.has .sgem{flex:1}
.aiz.has .sgrow{margin-bottom:10px}
.tune{display:flex;align-items:center;gap:6px;margin-top:10px}
.modes,.lngs{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--soft)}
.modes{flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}
.modes::-webkit-scrollbar{display:none}
.mode,.lng{flex:none;background:transparent;color:var(--mut);border:0;padding:6px 9px;font-size:calc(13px * var(--ts));font-weight:700;line-height:1.2}
.mode i{font-style:normal}
.mode span{display:none;margin-left:5px}
.mode.on,.lng.on{background:var(--bg);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.mode.on span{display:inline}
.lng{font-size:calc(12px * var(--ts))}
.again{display:none;flex:none;width:34px;height:34px;padding:0;font-size:17px;background:var(--soft);color:var(--fg)}
.aiz.has .again{display:inline-grid;place-items:center}
.again:disabled{opacity:.5}
.thint{margin:7px 4px 0;font-size:calc(12px * var(--ts));color:var(--mut);line-height:1.35}
.sugs{display:flex;flex-direction:column;gap:6px}
.sugs:not(:empty){margin-bottom:2px}
.aiz.emo .sugs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.aiz.emo .sugs .badge-ai{grid-column:1/-1;justify-self:start}
.sug.em{text-align:center;font-size:calc(22px * var(--ts));padding:12px 4px;border-left:0;white-space:nowrap;overflow:hidden}
.sug.em.picked{box-shadow:inset 0 0 0 2px var(--accent)}
.sug{background:var(--soft);color:var(--fg);font-weight:500;text-align:left;border-radius:14px;padding:10px 12px;line-height:1.35;border-left:3px solid color-mix(in srgb,var(--accent) 55%,transparent)}
.sug.picked{background:color-mix(in srgb,var(--accent) 12%,var(--bg))}
.sdraft{display:flex;flex-direction:column;gap:2px;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,#2fbf71 12%,var(--bg));border:1px dashed color-mix(in srgb,#2fbf71 55%,transparent);font-size:12.5px}
.sdraft b{color:#2fbf71;font-size:12px}
.sdraft q{color:var(--mut);font-style:italic}
.sug.fromdraft{border-left-color:#2fbf71}
.sug.fromdraft::after{content:"✍️ from your draft";display:block;margin-top:4px;font-size:11px;font-weight:700;color:#2fbf71;opacity:.9}
.sug.fromdraft.closest::after{content:"✍️ closest to your draft"}
.keyrow{display:flex;gap:6px}.keyrow input{flex:1;min-width:0;font:inherit;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);padding:8px 10px}
.keyhelp{font-size:calc(12px * var(--ts));color:var(--mut);margin:0}
textarea{flex:1;font:inherit;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--fg);padding:8px 10px;resize:none}
.center{text-align:center;color:var(--mut);padding:80px 20px}
.loadspin{width:28px;height:28px;border:3px solid var(--line);border-top-color:var(--accent);border-radius:50%;margin:0 auto 14px;animation:s 1s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.loadspin{animation-duration:3s}}
/* Route-digest logo on the empty day */
.idleMark{display:block;width:76px;height:76px;margin:0 auto 14px;border-radius:18px;background:#0E1116}
/* 🏃 The night street (launch screen and loading screen): fixed night colours in light and dark mode */
.rsScene{position:relative;width:320px;max-width:100%;height:190px;overflow:hidden;border-radius:22px;background:linear-gradient(180deg,#0B1022 0%,#16204A 62%,#1F2A55 100%);isolation:isolate}
.rsMoon{position:absolute;right:30px;top:16px;width:30px;height:30px;border-radius:50%;background:#F6F1D5;box-shadow:0 0 22px rgba(246,241,213,.45);animation:rsMoon 4s ease-in-out infinite}
.rsMoon i{position:absolute;left:-2px;right:-2px;top:9px;height:6px;background:#2DD4BF;border-radius:3px;transform:rotate(-12deg)}
.rsMoon::after{content:"";position:absolute;left:10px;top:17px;width:9px;height:4px;border-bottom:2px solid #8A8466;border-radius:0 0 8px 8px}
@keyframes rsMoon{50%{transform:translateY(3px) rotate(-4deg)}}
.rsSky{position:absolute;left:0;right:0;bottom:40px;height:120px}
.rsSky svg{position:absolute;left:0;bottom:0;height:120px;display:block}
.rsFar{fill:#1E2A57}.rsNear{fill:#121A38}
.rsWin{fill:#FFD27A;opacity:.85}
.rsBlink{animation:rsBlink 4s steps(1) infinite}
@keyframes rsBlink{0%,45%{opacity:.9}46%,100%{opacity:.08}}
.rsFarRow{animation:rsScroll 40s linear infinite}
.rsNearRow{animation:rsScroll 22s linear infinite}
@keyframes rsScroll{to{transform:translateX(-50%)}}
.rsRoad{position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(180deg,#2A2F45 0 4px,#1A1E2E 4px)}
.rsRoad::after{content:"";position:absolute;left:0;right:0;top:20px;height:3px;background:repeating-linear-gradient(90deg,#C9CEDC 0 22px,transparent 22px 44px);opacity:.55;animation:rsRoad .5s linear infinite}
@keyframes rsRoad{to{background-position:-44px 0}}
.rsRunner{position:absolute;left:50%;bottom:22px;width:74px;height:104px;margin-left:-30px;overflow:visible;z-index:3}
.rsSkin,.rsSkinF,.rsSkin2,.rsHand,.rsEar{stroke-linecap:round}
.rsSkin{stroke:#E0A877}.rsBack .rsSkin{stroke:#B98257}
.rsSkinF,.rsSkin2,.rsHand{fill:#E0A877}.rsBack .rsHand{fill:#B98257}.rsEar{fill:#C98C5E}
.rsSock{stroke:#F4F4F6;stroke-linecap:round}.rsBack .rsSock{stroke:#C9CBD3}
.rsShoe{fill:#2DD4BF}.rsBack .rsShoe{fill:#1E9E8F}.rsSole{fill:#F4F4F6}.rsBack .rsSole{fill:#C9CBD3}
.rsShorts{fill:#1F2A44}.rsBack .rsShorts{fill:#151D30}
.rsTop{fill:#FB7185}.rsTrim{stroke:#FFD1D9}
.rsHair{fill:#3B2A1E}.rsBand{fill:#2DD4BF}.rsEye{fill:#1B1B1B}
.rsBrow,.rsMouth{stroke:#3B2A1E;stroke-linecap:round}.rsNose{fill:#D3976A}
.rsSweat{fill:#9FE3FF;opacity:0;animation:rsSweat 2.6s ease-in infinite}
@keyframes rsSweat{0%,55%{opacity:0;transform:translate(0,0)}60%{opacity:1}100%{opacity:0;transform:translate(-9px,10px)}}
/* the stride: 0.64 s, near leg and far arm together; joints turn around their own point */
.rsBody{animation:rsBob .32s ease-in-out infinite}
.rsThigh{animation:rsThigh .64s linear infinite}
.rsKnee{animation:rsKnee .64s linear infinite}
.rsAnkle{animation:rsAnkle .64s linear infinite}
.rsUArm{animation:rsUArm .64s ease-in-out infinite}
.rsElbow{animation:rsElbow .64s ease-in-out infinite}
.rsThigh.rsB,.rsKnee.rsB,.rsAnkle.rsB,.rsUArm.rsB,.rsElbow.rsB{animation-delay:-.32s}
@keyframes rsBob{0%,100%{transform:translateY(0)}30%{transform:translateY(2px)}65%{transform:translateY(-3px)}}
@keyframes rsThigh{0%{transform:rotate(-36deg)}40%{transform:rotate(30deg)}55%{transform:rotate(22deg)}80%{transform:rotate(-28deg)}100%{transform:rotate(-36deg)}}
@keyframes rsKnee{0%{transform:rotate(10deg)}20%{transform:rotate(24deg)}40%{transform:rotate(20deg)}62%{transform:rotate(108deg)}82%{transform:rotate(48deg)}100%{transform:rotate(10deg)}}
@keyframes rsAnkle{0%{transform:rotate(-10deg)}20%{transform:rotate(0)}42%{transform:rotate(30deg)}65%{transform:rotate(14deg)}100%{transform:rotate(-10deg)}}
@keyframes rsUArm{0%,100%{transform:rotate(34deg)}50%{transform:rotate(-40deg)}}
@keyframes rsElbow{0%,100%{transform:rotate(-70deg)}50%{transform:rotate(-105deg)}}
/* the dog: gallops behind, gains, loses, gains */
.rsDog{position:absolute;left:50%;bottom:24px;width:58px;height:36px;margin-left:-112px;z-index:2;animation:rsChase 3.4s ease-in-out infinite}
@keyframes rsChase{0%,100%{transform:translateX(0)}45%{transform:translateX(26px)}60%{transform:translateX(22px)}}
.rsDogBody{animation:rsGallop .32s ease-in-out infinite}
@keyframes rsGallop{50%{transform:translateY(-3px) rotate(-3deg)}}
.rsDogLeg{animation:rsDogLeg .32s ease-in-out infinite}
.rsDogB1,.rsDogF2{animation-delay:-.16s}
@keyframes rsDogLeg{0%,100%{transform:rotate(-35deg)}50%{transform:rotate(35deg)}}
.rsDogTail{transform-box:fill-box;transform-origin:90% 100%;animation:rsWag .2s ease-in-out infinite alternate}
@keyframes rsWag{to{transform:rotate(22deg)}}
.rsDogTongue{transform-box:fill-box;transform-origin:50% 0;animation:rsWag .16s ease-in-out infinite alternate}
.rsDogEar{transform-box:fill-box;transform-origin:80% 20%;animation:rsWag .32s ease-in-out infinite alternate}
/* the lamp scrolls by; its pigeon has seen enough and leaves as the runner arrives */
.rsLamp{position:absolute;bottom:36px;left:100%;width:6px;height:92px;background:#3A4366;border-radius:3px;z-index:1;animation:rsLamp 7s linear infinite}
.rsLamp::before{content:"";position:absolute;top:-2px;left:-14px;width:22px;height:5px;background:#3A4366;border-radius:3px}
.rsLight{position:absolute;top:2px;left:-16px;width:12px;height:7px;border-radius:0 0 7px 7px;background:#FFE7A8;box-shadow:0 6px 26px 10px rgba(255,214,120,.28)}
.rsPigeon{position:absolute;top:-13px;left:-6px;width:14px;height:11px;border-radius:60% 55% 45% 50%;background:#9AA3B5;animation:rsFlee 7s ease-in infinite}
.rsPigeon::before{content:"";position:absolute;right:-3px;top:1px;width:6px;height:6px;border-radius:50%;background:#7E889C;box-shadow:inset -1px 0 0 #6B7DB3}
.rsPigeon::after{content:"";position:absolute;right:-6px;top:3px;border-left:4px solid #E8A33D;border-top:2px solid transparent;border-bottom:2px solid transparent}
.rsWing{position:absolute;left:2px;top:-2px;width:9px;height:6px;border-radius:50% 50% 0 0;background:#B6BDCC;transform-origin:50% 100%;animation:rsFlap 7s linear infinite}
@keyframes rsLamp{to{transform:translateX(-372px)}}
@keyframes rsFlee{0%,50%{transform:none}64%{transform:translate(18px,-46px) rotate(-12deg)}100%{transform:translate(60px,-160px)}}
@keyframes rsFlap{0%,50%{transform:none}52%,56%,60%,64%,68%,72%{transform:scaleY(-1.3)}54%,58%,62%,66%,70%{transform:none}100%{transform:none}}
/* neighbours hand out kudos from their windows */
.rsKudo{position:absolute;left:var(--x);bottom:70px;font-size:16px;opacity:0;z-index:2;animation:rsKudo 4.8s ease-out var(--d) infinite}
@keyframes rsKudo{0%{opacity:0;transform:translateY(0) scale(.4)}8%{opacity:1;transform:translateY(-8px) scale(1)}40%{opacity:1}60%{opacity:0;transform:translate(calc(160px - var(--x)*3.2),-60px) scale(.6)}100%{opacity:0}}
/* loading screen: the pile of posts sits on the pavement; posts fly in light on the night sky */
.rs-boot .pile{z-index:3}
.rs-boot .pile i,.rs-boot .post{background:#F6F7F9}
.rs-boot .post{z-index:4}
.rs-boot .rsRunner{width:80px;height:113px;margin-left:-32px}
@media (prefers-reduced-motion:reduce){.rsScene *,.rsScene *::before,.rsScene *::after{animation:none!important}.rsKudo{display:none}.rsPigeon{opacity:1}}
/* the launch screen's street (this app's addition to the blueprint): rises in under the tagline, the runner jogs in,
   the dog catches up, and the lamp's pigeon leaves before the screen fades at 2.4 s */
.splash .rsScene{width:350px;max-width:94vw;height:220px;margin-top:10px;opacity:0;transform:translateY(14px);animation:spUp .5s ease .3s forwards}
.splash .rsRunner{width:88px;height:124px;margin-left:-36px;animation:rsJogIn .9s cubic-bezier(.2,.8,.3,1) .35s both}
@keyframes rsJogIn{from{transform:translateX(-190px)}}
.splash .rsDog{width:68px;height:42px;margin-left:-132px;animation:rsDogIn 1.1s cubic-bezier(.2,.8,.3,1) .75s both,rsChase 3.4s ease-in-out 1.85s infinite}
@keyframes rsDogIn{from{transform:translateX(-140px)}}
.splash .rsLamp{animation:rsLamp 3.2s linear infinite}
.splash .rsPigeon,.splash .rsWing{animation-duration:3.2s}
.splash .rsKudo{display:none}
/* Launch screen (app-blueprints · launch-screen 1.0.0) */
.splash{--sp-bg:#0E1116;--sp-ink:#F6F7F9;--sp-accent:#FB7185;--sp-accent2:#2DD4BF;--sp-muted:#9AA3AE;--sp-font:var(--display);
  position:fixed;inset:0;z-index:90;background:var(--sp-bg);color:var(--sp-ink);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;cursor:pointer;
  animation:spOut .4s ease 2.4s forwards}
.splash.gone{display:none}
.spIcon{width:148px;height:148px;opacity:0;transform:scale(.86);animation:spIn .5s cubic-bezier(.2,.9,.3,1.2) .05s forwards}
.spIcon svg{width:100%;height:100%;display:block;overflow:visible}
.spFrame{fill:none;stroke:var(--sp-ink);stroke-opacity:.35;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:0;animation:spFade .4s ease .25s forwards}
.spDraw{fill:none;stroke:var(--sp-ink);stroke-width:13;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:spDraw .8s ease-in-out .15s forwards}
.spPop{fill:var(--sp-accent);transform-box:fill-box;transform-origin:center;transform:scale(0);animation:spPop .45s cubic-bezier(.3,1.7,.5,1) .75s forwards}
.spDetail{fill:var(--sp-ink);opacity:0;animation:spFade .3s ease 1.05s forwards}
.spSweep{fill:none;stroke:var(--sp-accent2);stroke-width:7;stroke-linecap:round;opacity:0;transform:translateX(var(--sp-sweep-from,-120px));animation:spSweep 1s ease-in-out .95s forwards}
.spWord{font:800 40px/1 var(--sp-font,ui-rounded,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;opacity:0;transform:translateY(10px);animation:spUp .45s ease 1.05s forwards}
.spWord span{color:var(--sp-accent)}
.spTag{font:600 15px/1.3 -apple-system,system-ui,sans-serif;letter-spacing:.06em;color:var(--sp-muted);opacity:0;transform:translateY(8px);animation:spUp .45s ease 1.4s forwards}
/* Logo parts the blueprint's classes don't colour: the teal start dot and the finish dot's cut-out ring */
.splash .spStart{fill:var(--sp-accent2)}
.splash .spPop{stroke:var(--sp-bg);stroke-width:8}
@keyframes spIn{to{opacity:1;transform:scale(1)}}
@keyframes spFade{to{opacity:1}}
@keyframes spDraw{to{stroke-dashoffset:0}}
@keyframes spPop{to{transform:scale(1)}}
@keyframes spSweep{0%{opacity:0}15%{opacity:1}100%{opacity:1;transform:translateX(0)}}
@keyframes spUp{to{opacity:1;transform:none}}
@keyframes spOut{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){
  .splash *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}
  .splash .rsKudo,.splash .rsSweat{opacity:0!important}
  .splash{animation:spOut .3s ease 1.6s forwards!important}
}
#toast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));z-index:80;transform:translate(-50%,calc(100% + 60px));opacity:0;visibility:hidden;background:var(--fg);color:var(--bg);padding:10px 16px;border-radius:18px;font-size:calc(14px * var(--ts));text-align:center;max-width:90vw;pointer-events:none;transition:transform .25s,opacity .25s,visibility 0s linear .25s}
#toast.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .25s,opacity .25s}
body.loading .person{opacity:.45}
.person.tiny header{gap:9px}
.person.tiny .pn{cursor:pointer;flex:1;min-width:0}
.ind{display:flex;flex-wrap:wrap;gap:6px}
.ic{background:var(--soft);color:var(--fg);border-radius:999px;padding:2px 9px;font-size:calc(12px * var(--ts));font-weight:600;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums}
.ic.gold{background:var(--goldbg);color:var(--gold)}
.chev{flex:none;align-self:center;color:var(--mut);font-size:calc(18px * var(--ts));line-height:1;padding:4px;cursor:pointer;transition:transform .2s}
.act.fold .ah{cursor:pointer}
.act.fold > .ind{margin:8px 0 0 calc(22px * var(--ts) + 10px);cursor:pointer}
.act.fold:not(.open) > *:not(.ah):not(.ind){display:none}
.act.fold.open > .ind{display:none}
.act.fold.open .chev,.person.tiny.open .chev{transform:rotate(180deg)}
.act.fold .at{flex:1;min-width:0}
.person.tiny .pn .ind{margin-top:3px;flex-wrap:nowrap;overflow:hidden;gap:10px}
.person.tiny .ic{background:none;padding:0;color:var(--mut)}
.person.tiny .ic.gold{color:var(--gold)}
.person.tiny .ic.long,.ic.long{background:linear-gradient(135deg,#0b6e55,#0f8a68);color:#fff}
.person.tiny .ic.long{padding:0 8px 0 5px}
.person.tiny .tline{margin-top:1px}
.person.tiny .pn > b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* the early-riser club sits on the photo's lower edge, in the room the header already has around it */
.avw{position:relative;flex:none;display:block;line-height:0}
.avtag{position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);white-space:nowrap;line-height:1;padding:2px 5px;border-radius:999px;font-size:calc(9px * var(--ts));font-weight:800;color:#fff;letter-spacing:.01em;box-shadow:0 0 0 2px var(--card);pointer-events:none}
.avtag.e4{background:linear-gradient(135deg,#070b1f,#2a1d5e)}
.avtag.e5{background:linear-gradient(135deg,#1c2a6e,#8a3f8f)}
.avtag.e6{background:linear-gradient(135deg,#f9a826,#f2541b)}
.person:not(.tiny) .avtag{font-size:calc(10px * var(--ts));bottom:-6px}
.person:not(.tiny) header .pn{padding-bottom:2px}
.person.tiny .tline{display:flex;align-items:baseline;gap:8px;min-width:0}
.person.tiny .ttx{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tcty{flex:none;white-space:nowrap;color:var(--mut);font-size:.92em}
.tcty.flag .tcn{display:none}   /* no room for the name: the title keeps its space, the flag stays */
.tside{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:40px}
.tlast{position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);padding:0 5px;border-radius:999px;background:var(--bg);color:var(--fg);font-style:normal;font-size:9.5px;font-weight:700;line-height:14px;white-space:nowrap}
.tlast[hidden]{display:none}
.tmore{flex:none;width:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.tph{position:relative;width:36px;height:34px;padding:0;border-radius:9px;background:var(--soft);display:grid;place-items:center;overflow:visible}
.tph::before{content:'📷';font-size:15px;grid-area:1/1}
.tph img{grid-area:1/1;position:relative;width:36px;height:34px;border-radius:9px;object-fit:cover;display:block}
.tph i{position:absolute;right:-4px;top:-5px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--fg);color:var(--bg);font-style:normal;font-size:10px;font-weight:800;line-height:16px;text-align:center}
.tph + .chev{padding:0 8px 2px}
.twx{display:inline-flex;align-items:center;gap:3px;font-size:calc(15px * var(--ts));line-height:1;white-space:nowrap}
.twx i{font-style:normal;font-weight:700;font-size:calc(12px * var(--ts));color:var(--mut);font-variant-numeric:tabular-nums}
.tcm{position:relative;width:40px;height:32px;padding:0;font-size:16px;background:var(--soft);color:var(--fg);flex:none}
.tline .more{color:var(--mut);font-weight:600}
.person.tiny .person-k{font-size:0;width:44px;height:36px;padding:0;flex:none}
.person.tiny .person-k::before{content:'👍';font-size:17px}
.person.tiny .person-k.done::before{content:'✓';font-size:17px}
.person.tiny .person-k[data-busy]::before{content:'…'}
.person.tiny .ic{flex:none}
.person.tiny .ic.cut{display:none}
.tline{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.d-compact .stats,body.d-tiny .stats{margin-top:8px;gap:8px}
#cfgsheet{position:fixed;inset:0;z-index:49;background:var(--paper);color:var(--ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;text-align:left}
#bpabout{position:fixed;inset:0;z-index:51;pointer-events:none}
#bpabout.open{pointer-events:auto}
.bp-dim{position:absolute;inset:0;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s}
#bpabout.open .bp-dim{opacity:1}
.bp-card{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--paper);color:var(--ink);border-top:1px solid var(--rule);border-radius:20px 20px 0 0;padding:18px 20px calc(env(safe-area-inset-bottom) + 28px);transform:translateY(102%);transition:transform .28s ease}
#bpabout.open .bp-card{transform:none}
.bp-top{display:flex;align-items:flex-start;gap:12px;margin-bottom:6px}
.bp-top .grow{flex:1;min-width:0}
.bp-kick{display:block;font:700 calc(11.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--signal)}
.bp-card h2{font:700 calc(24px * var(--ts))/1.15 var(--display);margin:4px 0 4px}
.bp-l{font:700 calc(12.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:20px 0 6px}
.bp-p{margin:0;font-size:calc(16px * var(--ts));line-height:1.45}
@media (prefers-reduced-motion: reduce){.bp-card,.bp-dim{transition:none}}
#cfgsheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#cfgsheet button{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;font-weight:inherit;cursor:pointer;text-align:inherit}
#cfgsheet .sh-head{position:sticky;top:0;z-index:2;background:var(--paper);display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 18px 12px;border-bottom:1px solid var(--rule)}
#cfgsheet .sh-head h2{font:700 calc(24px * var(--ts))/1 var(--display);margin:0}
#cfgsheet .sh-body{padding:16px 18px calc(env(safe-area-inset-bottom) + 40px);max-width:680px;margin:0 auto}
#cfgsheet .link{color:var(--signal);font-weight:600;font-size:16px}
#cfgsheet .link.small{font-size:calc(14px * var(--ts))}
#cfgsheet .hint{font-size:calc(13px * var(--ts));color:var(--muted);margin:8px 2px 0}
#cfgsheet .muted{color:var(--muted)}
#cfgsheet .sec{display:block;font:700 calc(17px * var(--ts))/1.2 var(--display);color:var(--ink);margin:26px 0 6px}
#cfgsheet .srow{display:flex;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .grow{flex:1;min-width:0}
#cfgsheet .grow b{display:block;font-weight:600}
#cfgsheet .grow small{display:block;font-size:calc(13px * var(--ts));color:var(--ink-2)}
#cfgsheet .switch{width:46px;height:28px;border-radius:14px;background:var(--rule);position:relative;flex:none;transition:background .2s}
#cfgsheet .switch::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:11px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s}
#cfgsheet .switch.on{background:var(--signal)}
#cfgsheet .switch.on::after{transform:translateX(18px)}
#cfgsheet .sm{font-size:calc(13px * var(--ts));padding:6px 11px;border-radius:8px;border:1px solid var(--rule);background:var(--sheet);white-space:nowrap;flex:none}
#cfgsheet .danger{color:var(--danger)}
#cfgsheet .ckrow{flex-wrap:wrap}
#cfgsheet .ckbtns{display:flex;flex-direction:column;gap:6px}
#cfgsheet .cktag{font-size:calc(11px * var(--ts));font-weight:600;color:var(--mut);border:1px solid var(--rule);border-radius:999px;padding:1px 7px;white-space:nowrap}
#cfgsheet .ckhow{flex:0 0 100%;font-size:calc(13px * var(--ts));color:var(--mut);line-height:1.45}
#cfgsheet .ckhow summary{padding:6px 0;color:var(--accent);font-weight:600}
#cfgsheet .ckhow ol{margin:4px 0 6px;padding-left:20px}
#cfgsheet .ckhow li{margin:0 0 5px}
#cfgsheet .danger.armed{background:var(--danger);color:#fff;border-color:var(--danger)}
#cfgsheet .seg{display:flex;flex:none;gap:0;padding:0;border:1px solid var(--rule);border-radius:9px;overflow:hidden;background:var(--sheet)}
#cfgsheet .seg button{font-size:calc(12.5px * var(--ts));padding:6px 10px;color:var(--ink-2);white-space:nowrap}
#cfgsheet .seg button.on{background:var(--ink);color:var(--paper);font-weight:600}
#cfgsheet .seg.wide button{flex:1;text-align:center;padding:9px 4px;font-size:calc(13.5px * var(--ts))}
#cfgsheet .lk-row{margin:10px 0 14px}
#cfgsheet .lk-l{display:block;font-size:calc(13px * var(--ts));font-weight:600;color:var(--ink-2);margin-bottom:6px}
#cfgsheet .sws{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:3px 3px 2px}
#cfgsheet .sws::-webkit-scrollbar{display:none}
#cfgsheet .sw{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none}
#cfgsheet .sw .prev{position:relative;width:50px;height:50px;border-radius:13px;display:grid;place-items:center;border:1px solid rgba(127,127,127,.35);font:700 18px/1 var(--display)}
#cfgsheet .sw .prev i{position:absolute;right:6px;bottom:6px;width:9px;height:9px;border-radius:5px}
#cfgsheet .sw.on .prev{outline:2.5px solid var(--signal);outline-offset:2px}
#cfgsheet .sw small{font-size:12px;color:var(--ink-2)}
#cfgsheet .sw.on small{color:var(--ink);font-weight:600}
#cfgsheet .cfg{padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg.ch .cfg-h b::after{content:"";display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--signal);margin-left:7px;vertical-align:2px}
#cfgsheet .cfg-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#cfgsheet .cfg-h b{font-weight:600}
#cfgsheet .cfg small{display:block;font-size:calc(13px * var(--ts));margin-top:2px}
#cfgsheet .stepper{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}
#cfgsheet .stepper button{width:38px;height:36px;border-radius:9px;border:1px solid var(--rule);background:var(--sheet);font-size:20px;font-weight:600;text-align:center}
#cfgsheet .stepper button[disabled]{opacity:.35}
#cfgsheet .stepper input{width:86px;text-align:center;font:600 16px var(--sans);padding:7px 6px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}
#cfgsheet .stepper .unit{font-size:calc(14px * var(--ts));color:var(--ink-2);min-width:2.5em}
#cfgsheet .stepper .range{flex-basis:100%;font-size:calc(12px * var(--ts));color:var(--muted)}
#cfgsheet .cfgin.wide,#cfgsheet .cfgsel{display:block;width:100%;margin-top:8px;font:16px/1.45 var(--sans);padding:9px 11px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);-webkit-appearance:none;appearance:none}
#cfgsheet textarea.cfgsel{resize:none}
#cfgsheet .cfgin:focus,#cfgsheet .cfgsel:focus{outline:2px solid var(--signal);outline-offset:-1px}
#cfgsheet .cfg-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:18px}
/* Settings blueprint 1.1.0: sections are cards under small muted capitals */
#cfgsheet h3.sec{font:700 calc(12.5px * var(--ts, 1))/1.2 var(--sans, -apple-system, system-ui, sans-serif);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:28px 4px 8px}
#cfgsheet .grp{background:var(--sheet);border:1px solid var(--rule);border-radius:16px;padding:0 16px;overflow:hidden}
#cfgsheet .grp>*:last-child{border-bottom:0}
#cfgsheet .grp .lk-row{margin:0;padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg-foot{margin:10px 4px 0}
#cfgsheet .note{font-size:12.5px;color:var(--muted)}
#cfgsheet .srow.bp{width:100%;text-align:left}
#cfgsheet .chev{flex:none;color:var(--muted);font-size:calc(20px * var(--ts));line-height:1}
#aisheet{--ai-paper:var(--bg);--ai-sheet:var(--card);--ai-rule:var(--line);--ai-ink:var(--fg);--ai-muted:var(--mut);--ai-signal:var(--accent);--ai-wash:color-mix(in srgb,var(--ai-signal) 14%,transparent);--ai-danger:#d93636;
  position:fixed;inset:0;z-index:56;background:var(--ai-paper);color:var(--ai-ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;font:15px/1.4 -apple-system,system-ui,sans-serif;text-align:left}
#aisheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#aisheet *{box-sizing:border-box}
#aisheet button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation}
#aisheet .sh-head{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;background:var(--ai-paper);border-bottom:1px solid var(--ai-rule)}
#aisheet .sh-head h2{margin:0;font-size:22px;font-weight:700}
#aisheet .sh-body{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px));max-width:680px;margin:0 auto}
#aisheet .link{color:var(--ai-signal);font-weight:600;font-size:17px;padding:8px 0 8px 12px}
#aisheet .hint{font-size:14px;color:var(--ai-muted);margin:12px 0 0}
#aisheet .muted{color:var(--ai-muted)} #aisheet .small{font-size:13px} #aisheet .pad{padding:4px 0 8px;margin:0}
#aisheet .note{font-size:12.5px;color:var(--ai-muted);margin:6px 0 0}
#aisheet .sec{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ai-muted);margin:24px 0 8px}
#aisheet .sm{font-size:14px;font-weight:600;padding:8px 12px;border-radius:9px;border:1px solid var(--ai-rule);background:var(--ai-sheet);color:var(--ai-ink)}
#aisheet .sm.primary{background:var(--ai-signal);border-color:var(--ai-signal);color:#fff}
#aisheet .srow{display:flex;align-items:center;gap:12px;background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:12px 14px;margin:8px 0}
#aisheet .grow{flex:1;min-width:0} #aisheet .grow b{display:block;font-weight:600} #aisheet .grow small{display:block;font-size:13px;margin-top:2px}
#aisheet .switch{flex:none;width:51px;height:31px;border-radius:16px;background:var(--ai-rule);position:relative;transition:background .2s}
#aisheet .switch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
#aisheet .switch.on{background:var(--ai-signal)} #aisheet .switch.on::after{transform:translateX(20px)}
#aisheet .aicard,#aisheet .ucard{background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:14px;margin:14px 0}
#aisheet .aicard.active{border-color:var(--ai-signal);box-shadow:0 0 0 1px var(--ai-signal)}
#aisheet .aic-h{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px}
#aisheet .aic-row{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px}
#aisheet .aic-row.lbl,#aisheet .aic-row .lbl{font-weight:600}
#aisheet code{font:13px ui-monospace,Menlo,monospace;background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:6px;padding:2px 6px}
#aisheet .aic-btns{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
#aisheet .sm[disabled]{opacity:.5}
#aisheet .modelsel{display:block;width:100%;margin-top:6px;font:16px -apple-system,system-ui,sans-serif;color:var(--ai-ink);background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:9px;padding:9px 10px}
#aisheet .danger{color:var(--ai-danger)} #aisheet .danger.armed{background:var(--ai-danger);color:#fff;border-color:var(--ai-danger)}
#aisheet .ustat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}
#aisheet .ustat div{background:var(--ai-paper);border-radius:10px;padding:8px 10px}
#aisheet .ustat b{display:block;font-size:20px;font-weight:700}
#aisheet .ustat small{color:var(--ai-muted);font-size:12px}
#aisheet .ubars{display:flex;align-items:flex-end;gap:3px;height:56px;margin-top:10px}
#aisheet .ubars span{flex:1;background:var(--ai-signal);border-radius:3px 3px 0 0;min-height:2px}
#aisheet .ubars span.zero{background:var(--ai-rule)}
#aisheet .ubars-l{display:flex;justify-content:space-between;font-size:11.5px;color:var(--ai-muted);margin-top:4px}
#aisheet .utab{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}
#aisheet .utab th{text-align:left;font-weight:600;color:var(--ai-muted);padding:4px 4px 4px 0;border-bottom:1px solid var(--ai-rule)}
#aisheet .utab td{padding:6px 4px 6px 0;border-bottom:1px solid var(--ai-rule);word-break:break-word}
#aisheet .utab th:not(:first-child),#aisheet .utab td:not(:first-child){text-align:right;white-space:nowrap}
.badge-ai{display:inline-block;font-size:12px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);border-radius:6px;padding:2px 8px}
.badge-ex{display:inline-block;font-size:12px;font-weight:600;color:var(--mut);border:1px dashed var(--mut);border-radius:6px;padding:1px 8px}
body.nokey .aiz{display:none!important}
.sugs .badge-ai{align-self:flex-start}
/* Safe start-up (app-blueprints · recipes/safe-startup): a stalled start says so on the boot page; Settings › Updates › Start-up log */
.booting{display:flex;align-items:center;justify-content:center;gap:10px;padding:80px 20px;color:var(--muted);font-size:calc(14px * var(--ts))}
.booting.note{flex-direction:column;text-align:center;color:var(--ink-2);padding:60px 24px}
.booting.note b{font-size:calc(18px * var(--ts));color:var(--ink)}
.booting.note pre,.startlog{max-width:100%;overflow:auto;text-align:left;font:12px/1.45 ui-monospace,Menlo,monospace;background:var(--sheet);border:1px solid var(--rule);border-radius:10px;padding:10px;color:var(--ink-2);white-space:pre-wrap;-webkit-user-select:text;user-select:text}
.startlog{margin:8px 0;max-height:260px}
/* AI invitation (app-blueprints · ai-invitation): above Settings and the AI sheet, below the update sheet and the launch screen */
#aiinv{position:fixed;inset:0;z-index:47;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45);animation:aiinvFade .25s ease both}
#aiinv.out{animation:aiinvFadeOut .24s ease both}
.aiinv-card{position:relative;width:100%;max-width:380px;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:24px;padding:26px 22px 16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:aiinvUp .5s cubic-bezier(.2,.9,.3,1.2) both}
#aiinv.out .aiinv-card{animation:aiinvDown .24s ease both}
.aiinv-spark{width:56px;height:56px;margin:-4px auto 10px;border-radius:18px;display:grid;place-items:center;font-size:calc(30px * var(--ts));color:var(--signal);background:var(--signal-wash);animation:aiinvTwinkle 2.4s ease-in-out .5s infinite}
#aiinv h2{margin:0 0 6px;font-family:var(--display);font-size:calc(23px * var(--ts));line-height:1.2;font-weight:800}
.aiinv-lead{margin:0 0 14px;color:var(--ink-2);font-size:calc(15px * var(--ts))}
.aiinv-perks{list-style:none;margin:0 0 14px;padding:0;text-align:left}
.aiinv-perks li{display:flex;gap:10px;align-items:center;padding:9px 12px;margin-bottom:6px;border-radius:12px;background:var(--signal-wash);font-size:calc(15px * var(--ts));font-weight:600;animation:aiinvPerk .4s ease both;animation-delay:calc(.25s + var(--i) * .09s)}
.aiinv-ico{flex:none;width:22px;text-align:center}
.aiinv-steps{margin:0 0 16px;padding-left:22px;text-align:left;color:var(--muted);font-size:calc(13px * var(--ts));line-height:1.6}
.aiinv-go{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:700 calc(17px * var(--ts)) var(--display);color:var(--sheet);background:var(--signal);animation:aiinvGlow 1.6s ease-in-out .9s 2}
.aiinv-go:focus{outline:none}
.aiinv-go:focus-visible{box-shadow:0 0 0 4px var(--signal-wash)}
.aiinv-row{display:flex;justify-content:space-between;gap:8px;margin-top:6px}
.aiinv-later,.aiinv-never{border:0;background:none;padding:12px 6px;color:var(--muted);font:600 calc(14px * var(--ts)) var(--sans, inherit)}
.aiinv-later{color:var(--ink-2)}
.aiinv-nudge{animation:aiinvGlow 1.2s ease-in-out 2}
@keyframes aiinvFade{from{opacity:0}to{opacity:1}}
@keyframes aiinvFadeOut{from{opacity:1}to{opacity:0}}
@keyframes aiinvUp{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}
@keyframes aiinvDown{to{opacity:0;transform:translateY(24px) scale(.97)}}
@keyframes aiinvPerk{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
@keyframes aiinvTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.12) rotate(12deg)}}
@keyframes aiinvGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 6px var(--signal-wash)}}
@media (prefers-reduced-motion:reduce){
  #aiinv,#aiinv.out,.aiinv-card,#aiinv.out .aiinv-card,.aiinv-perks li,.aiinv-spark,.aiinv-go,.aiinv-nudge{animation:none}
  #aiinv.out{opacity:0;transition:opacity .2s}
}
</style></head><body class="d-${look.density}${aiKey() ? '' : ' nokey'}">
${splash}${content}
<div id="sendov" hidden role="status" aria-live="polite"><div class="sv">
  <div class="stage">
    <svg class="arc" viewBox="0 0 280 130" aria-hidden="true"><path d="M62 65 Q140 -5 218 65"/></svg>
    <div class="me" aria-hidden="true">✍️</div>
    <div class="plane" aria-hidden="true">💬</div>
    <div class="them" aria-hidden="true"></div>
    <div class="chk" aria-hidden="true">✓</div>
  </div>
  <div class="svt"></div>
  <div class="svs"></div>
  <p class="svq"></p>
  <button class="svok" data-act="send-close" hidden>OK</button>
</div></div>
<div id="det" hidden><div class="detp" role="dialog" aria-label="Activity details">
  <div class="deth"><div class="detwho"></div><button class="lbx" data-act="det-close" aria-label="Close">✕</button></div>
  <div class="detb"></div>
  <div class="detf"><button data-act="det-app">Open in Strava app</button><button class="ghost" data-act="det-web">Strava website</button></div>
</div></div>
<div id="sheet" hidden><div class="shc">
  <button data-act="open-here">View here</button>
  <button class="ghost" data-act="open-app">Open in Strava app</button>
  <button class="ghost" data-act="sheet-close">Cancel</button>
</div></div>
<div id="lb" hidden><div class="lbtop"><span id="lbc"></span><button class="lbx" data-act="lb-close" aria-label="Close photos">✕</button></div><div class="lbs"></div><div class="lbbot"><div class="lbthumbs" aria-label="All photos"></div><span class="lbhint">Swipe for more, double-tap or pinch to zoom</span><button class="lbclose" data-act="lb-close">✕ Close photo</button></div></div>
<div id="kov" hidden role="status" aria-live="polite"><div class="kwrap">
  <div class="kst"><div class="kpc" aria-hidden="true">👍</div></div>
  <div class="ktitle"></div><div class="ksub"></div>
</div></div>
<div id="toast"></div>
<script>
// Launch screen (app-blueprints · launch-screen 1.0.0): first, self-contained
(function () {
  var sp = document.getElementById("splash");
  if (!sp) return;
  function gone() { sp.classList.add("gone"); sp.setAttribute("aria-hidden", "true"); }
  sp.addEventListener("click", gone);   // tap to skip
  setTimeout(gone, 2900);               // out of the page once the CSS fade is done
})();
['gesturestart','gesturechange','gestureend'].forEach(function(n){ document.addEventListener(n,function(e){ e.preventDefault(); },{passive:false}); });
var lastTouchEnd=0;
document.addEventListener('touchend',function(e){ var now=Date.now(); if(now-lastTouchEnd<300&&!e.target.closest('textarea,input')) e.preventDefault(); lastTouchEnd=now; },{passive:false});
var q=[],pending={},busy=false,armed=false;
document.addEventListener('click',function(e){ if(e.target.id==='sheet') e.target.hidden=true; });
function send(action,params,cb){
  var req='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  pending[req]=cb||function(){};
  var p=Object.assign({req:req},params||{});
  var qs=Object.keys(p).map(function(k){return k+'='+encodeURIComponent(p[k]);}).join('&');
  q.push('${SCHEME}'+action+'?'+qs); pump();
}
function pump(){ if(busy||!q.length) return; busy=true; var url=q.shift();
  if (window.__hostBridge) window.__hostBridge(url); else window.location.href = url;   // portable-bridge recipe
  setTimeout(function(){busy=false;pump();},300); }
var aiLang=document.querySelector('.lng.on[data-lang]')?document.querySelector('.lng.on[data-lang]').dataset.lang:'';
var aiMode=document.querySelector('.mode.on')?document.querySelector('.mode.on').dataset.mode:'mystyle';
function setMode(mode, from){
  var same=aiMode===mode;
  aiMode=mode;
  document.querySelectorAll('.mode').forEach(function(b){ var on=b.dataset.mode===mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if(from&&from.scrollIntoView) try{ from.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'}); }catch(e){}
  send('setmode',{mode:mode});
  if(!same) reshape(from);
}
// Ideas already on screen: a new tone or language writes a fresh set straight away.
function reshape(from){
  var z=from&&from.closest&&from.closest('.aiz'); if(!z||!z.classList.contains('has')) return;
  var again=z.querySelector('.again'); if(again&&!again.disabled) suggest(again);
}
// ── the comment composer: a pop-up with the draft and AI ideas ──
var DRAFTS={};
function composerSheet(){
  var ov=document.getElementById('csheet');
  if(!ov){
    ov=document.createElement('div'); ov.id='csheet'; ov.hidden=true;
    ov.innerHTML='<div class="csp" role="dialog" aria-label="Write a comment"><div class="msgrab"></div><div class="csh"></div><div class="csb"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',function(e){ if(e.target===ov) closeComposer(); });
  }
  return ov;
}
function openComposer(art){
  var src=art&&art.querySelector('.cbox'); if(!src) return;
  var id=art.dataset.id, ov=composerSheet(), det=document.getElementById('det');
  var sec=document.querySelector('section.person .act[data-id="'+CSS.escape(id)+'"]');
  ov.dataset.id=id; ov.dataset.who=art.dataset.who||'';
  ov.dataset.pid=sec?sec.closest('section.person').dataset.pid:(det&&!det.hidden?det.dataset.pid||'':'');
  var ttl=(art.querySelector('.ttl')||{}).textContent||'';
  ov.querySelector('.csh').innerHTML='<div class="mtt"><b>Comment for '+escH(art.dataset.who||'your friend')+'</b><small>'+escH(ttl)+'</small></div><button class="mbtn" data-act="cs-close" aria-label="Close">✕</button>';
  var box=src.cloneNode(true); box.hidden=false; box.classList.add('incs');
  // Post lives in the header, so the text box gets the full width
  var post=box.querySelector('[data-comment]'); if(post){ post.classList.add('cpost'); ov.querySelector('.csh').insertBefore(post,ov.querySelector('.csh .mbtn')); }
  var ta=box.querySelector('textarea'); ta.rows=4; ta.value=DRAFTS[id]||''; ta.setAttribute('aria-label','Your comment');
  var syncPost=function(){ if(post&&post.textContent==='Post') post.disabled=!ta.value.trim(); };
  ta.addEventListener('input',syncPost); syncPost();
  var body=ov.querySelector('.csb'); body.innerHTML=''; body.appendChild(box); body.scrollTop=0;
  ov.hidden=false; document.body.style.overflow='hidden';
  setTimeout(function(){ try{ ta.focus(); }catch(e){} },250);
}
function closeComposer(posted){
  var ov=document.getElementById('csheet'); if(!ov||ov.hidden) return;
  var ta=ov.querySelector('.csb textarea');
  if(posted) delete DRAFTS[ov.dataset.id]; else if(ta) DRAFTS[ov.dataset.id]=ta.value;
  ov.hidden=true; ov.querySelector('.csb').innerHTML='';
  var det=document.getElementById('det'); document.body.style.overflow=(det&&!det.hidden)?'hidden':'';
}
function aiReply(box,ok,msg,label){
  var sugs=box.querySelector('.sugs'); sugs.innerHTML='';
  if(!ok&&msg==='NEED_KEY'){
    sugs.innerHTML='<p class="keyhelp">✨ AI writing needs a Claude or OpenAI key. Add one in Settings › AI settings.</p><button class="small" data-act="ai-open" style="align-self:flex-start">AI settings</button>';
    return false;
  }
  if(!ok){ toast(label+' failed: '+(msg||'unknown error')); return false; }
  var res={}; try{ res=JSON.parse(msg); }catch(e){}
  var list=res.comments||[];
  if(list.length){ var lab=document.createElement('span'); lab.className='badge-ai'; lab.textContent='✨ '+label+' by '+(res.by||'AI')+((res.seen&&res.seen.length)?'  '+res.seen.join(' '):''); if(res.photosRead) lab.title='Looked at '+res.photosRead+' photo'+(res.photosRead===1?'':'s'); sugs.appendChild(lab); }
  // ✍️ when the ideas were built on what you had already written
  if(list.length&&res.draft){ var dn=document.createElement('div'); dn.className='sdraft'; dn.innerHTML='<b>✍️ Built on your draft</b><q>'+escH(res.draft.length>90?res.draft.slice(0,90)+'…':res.draft)+'</q>'; sugs.appendChild(dn); }
  list.forEach(function(c,i){ var b=document.createElement('button'); b.className='sug'+(res.draft?' fromdraft'+(i===0?' closest':''):''); b.dataset.sug=''; b.textContent=c; sugs.appendChild(b); });
  return true;
}
// While comment ideas are written: the composer is covered by a sky, with the friend's photo as the sun.
var IDEA_QUOTES=['Generating…','Scrambling the adjectives…','Cooking up something witty…','Warming up the puns…','Lacing up the jokes…','Stretching before the punchline…','Checking the splits on this sentence…','Adding a pinch of British…','Carb-loading on compliments…','Negative-splitting the wordplay…','Hunting for a PR-worthy pun…','Hydrating the vocabulary…','Tying a double knot on the joke…','Pacing the punchline…'];
function ideaOverlay(box){
  var cs=box.closest('#csheet'); if(!cs) return null;
  var panel=cs.querySelector('.csp'), who=cs.dataset.who||'your friend';
  var sec=cs.dataset.pid?document.querySelector('section.person[data-pid="'+CSS.escape(cs.dataset.pid)+'"]'):null;
  var av=sec?sec.querySelector('img.av'):null, ini=sec?sec.querySelector('.av.ph'):null;
  var face=av?'<img src="'+escH(av.getAttribute('src'))+'" alt="">':'<span class="isunini">'+escH(ini?ini.textContent:initialsOf(who))+'</span>';
  var el=document.createElement('div'); el.id='ideaov'; el.setAttribute('role','status'); el.setAttribute('aria-live','polite');
  el.innerHTML='<div class="icloud c1" aria-hidden="true"></div><div class="icloud c2" aria-hidden="true"></div><div class="icloud c3" aria-hidden="true"></div>'+
    '<div class="irise" aria-hidden="true"></div>'+
    '<div class="isun" aria-hidden="true">'+face+'<div class="iphoto"><img alt=""></div></div>'+
    '<div class="iquote"></div>'+
    '<div class="ibar" role="progressbar" aria-label="Comment ideas progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>'+
    '<div class="itally" aria-label="Spotted so far"></div>'+
    '<div class="isub">Comment ideas for '+escH(who)+'</div>'+
    '<button class="icancel" data-act="idea-cancel">Cancel</button>';
  var old=panel.querySelector('#ideaov'); if(old) old.remove();
  panel.classList.add('ideas'); panel.appendChild(el);
  var q=el.querySelector('.iquote'), fill=el.querySelector('.ibar i'), bar=el.querySelector('.ibar'), sub=el.querySelector('.isub');
  var rise=el.querySelector('.irise'), tally=el.querySelector('.itally'), sun=el.querySelector('.isun'), ph=el.querySelector('.iphoto img');
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var k=Math.floor(Math.random()*IDEA_QUOTES.length), pct=0, creep=null, early=null, queue=[], qt=null, found=[], loop=null, li=0;
  q.textContent=IDEA_QUOTES[0];
  var rot=setInterval(function(){ q.classList.add('out'); setTimeout(function(){ k=(k+1)%IDEA_QUOTES.length; if(k===0) k=1; q.textContent=IDEA_QUOTES[k]; q.classList.remove('out'); },250); },1700);
  function set(v){ pct=Math.max(pct,Math.min(100,v)); fill.style.width=pct+'%'; bar.setAttribute('aria-valuenow',Math.round(pct)); }
  // one emoji floats from the bottom to the top of the sky
  function bubble(e, big){
    if(still) return;
    var b=document.createElement('span'); b.className='ibub'+(big?' big':''); b.textContent=e;
    b.style.left=(8+Math.random()*80)+'%'; b.style.setProperty('--dx',(Math.random()*60-30)+'px'); b.style.animationDuration=(2.6+Math.random()*1.2)+'s';
    rise.appendChild(b); setTimeout(function(){ b.remove(); },4200);
  }
  function addFound(it){
    if(!it||!it.e) return;
    var dup=found.some(function(f){ return f.e===it.e; });
    if(!dup){ found.push(it); var c=document.createElement('span'); c.textContent=it.e; c.title=it.t||''; c.setAttribute('aria-label',(it.t||'')+' found'); tally.appendChild(c); if(tally.children.length>12) tally.removeChild(tally.firstChild); }
    bubble(it.e,true);
  }
  // found items arrive in a burst; let them rise one after another
  function enqueue(items){ (items||[]).forEach(function(it){ queue.push(it); }); if(!qt) drain(); }
  function drain(){ var it=queue.shift(); if(!it){ qt=null; return; } addFound(it); qt=setTimeout(drain,still?60:380); }
  set(4);
  var ctl={ cancelled:false,
    progress:function(p){
      if(early){ clearInterval(early); early=null; }
      if(p.step==='reading'){ sub.textContent='Reading everything on '+who+'’s activity'; set(8); }
      if(p.step==='signals'){ enqueue(p.items); set(14); }
      if(p.step==='photos'&&p.total){
        sub.textContent='Looking at photo '+Math.min(p.done+1,p.total)+' of '+p.total;
        if(p.url){ ph.src=p.url; sun.classList.add('scan'); }
        set(14+26*(p.done/p.total));
      }
      if(p.step==='scanning'){ sub.textContent='Spotting what’s in the photos'; set(42); if(!creep) creep=setInterval(function(){ set(pct+(62-pct)*0.05); },350); }
      if(p.step==='seen'){ if(creep){ clearInterval(creep); creep=null; } set(64); enqueue(p.items); }
      if(p.step==='writing'){
        sun.classList.remove('scan'); sub.textContent='Writing comment ideas for '+who; set(Math.max(pct,66));
        if(creep) clearInterval(creep); creep=setInterval(function(){ set(pct+(94-pct)*0.05); },350);
        if(!loop&&!still) loop=setInterval(function(){ if(found.length) bubble(found[li++%found.length].e,false); },900);
      }
    },
    finish:function(){ clearInterval(rot); [creep,early,loop].forEach(function(x){ if(x) clearInterval(x); }); if(qt) clearTimeout(qt); set(100); el.classList.add('done'); setTimeout(function(){ el.remove(); if(!panel.querySelector('#ideaov')) panel.classList.remove('ideas'); },300); },
    cancel:function(){ ctl.cancelled=true; ctl.finish(); }
  };
  early=setInterval(function(){ if(pct<12) set(pct+0.5); },400);   // creep a little before the first news arrives
  window.__ideaProgress=function(p){ ctl.progress(p); };
  el.querySelector('.icancel').addEventListener('click',function(e){ e.stopPropagation(); ctl.cancel(); });
  return ctl;
}
function suggest(btn){
  if(btn.disabled) return;
  var box=btn.closest('.cbox'), z=btn.closest('.aiz'), ta=box.querySelector('textarea');
  var go=z.querySelector('.sgo'), again=z.querySelector('.again'), hint=z.querySelector('.thint'), em=z.querySelector('.sgem');
  [go,again,em].forEach(function(b){ if(b){ b.disabled=true; b.dataset.busy='1'; } });
  if(go) go.textContent='✨ Writing…';
  var io=ideaOverlay(box);
  // your own draft steers the ideas; an idea you picked isn't your draft, so ↻ and tone changes go back to what you wrote
  var cur=ta.value.trim(), draft=(ta.dataset.picked&&cur===ta.dataset.picked)?(ta.dataset.draft||''):cur; ta.dataset.draft=draft;
  send('suggest',{id:btn.dataset.suggest,lang:aiLang,hint:draft,mode:aiMode},function(ok,msg){
    window.__ideaProgress=null;
    [go,again,em].forEach(function(b){ if(b){ b.disabled=false; delete b.dataset.busy; } });
    if(go) go.textContent='✨ Suggest comments';
    if(io){ if(io.cancelled) return; io.finish(); }
    z.classList.remove('emo');
    var shown=aiReply(box,ok,msg,'Ideas');
    z.classList.toggle('has', !!shown);
    if(hint) hint.textContent=shown?'Tap an idea to use it. Change the tone or language to reshape, or ↻ for new ones.':'Set the tone and language here, or just tap Suggest.';
  });
}
// 😀 Emoji-only ideas: quick, so without the sky; ↻ brings others; what you've typed stays in front of the emoji you pick
function emojiIdeas(btn){
  if(btn.disabled) return;
  var box=btn.closest('.cbox'), z=btn.closest('.aiz'), ta=box.querySelector('textarea'), hint=z.querySelector('.thint');
  var go=z.querySelector('.sgo'), em=z.querySelector('.sgem'), again=z.querySelector('.again'), all=[go,em,again];
  var id=em.dataset.eideas, had=z.classList.contains('emo')?[].map.call(z.querySelectorAll('.sug.em'),function(b){ return b.textContent; }):[];
  var seen=had.length?((z.dataset.seen||'')+' '+had.join(' ')).trim().split(' ').slice(-24):[]; z.dataset.seen=seen.join(' ');
  all.forEach(function(b){ if(b){ b.disabled=true; b.dataset.busy='1'; } });
  em.textContent='😀 Picking…'; if(hint) hint.textContent='Picking emojis for this activity…';
  z.querySelectorAll('.sug.em').forEach(function(b){ b.disabled=true; });
  var cur=ta.value.trim(); ta.dataset.draft=(ta.dataset.picked&&cur===ta.dataset.picked)?(ta.dataset.draft||''):cur;
  send('emoji-options',{id:id,avoid:seen.join(' ')},function(ok,msg){
    all.forEach(function(b){ if(b){ b.disabled=false; delete b.dataset.busy; } });
    em.textContent='😀 Emoji';
    if(!ok&&msg!=='NEED_KEY'&&z.querySelector('.sug')){   // keep the ideas already there
      z.querySelectorAll('.sug.em').forEach(function(b){ b.disabled=false; });
      if(hint) hint.textContent='Tap an idea to use it.'; return toast('Emojis failed: '+(msg||'unknown error'));
    }
    var shown=aiReply(box,ok,msg,'Emojis');
    z.classList.toggle('emo',!!shown); z.classList.toggle('has',!!shown);
    if(shown) z.querySelectorAll('.sug').forEach(function(b){ b.classList.add('em'); });
    if(hint) hint.textContent=shown?'Tap one to use it, or ↻ for others. A tone or language writes words instead.':'Set the tone and language here, or just tap Suggest.';
  });
}
window.__done=function(req,ok,msg){ var cb=pending[req]; delete pending[req]; if(cb) cb(ok,msg); };
// Puts the lines of each group (waiting, kudos given) in the order the app worked out, without redrawing them.
window.__order=function(ids){
  var pos={}; ids.forEach(function(id,i){ pos[id]=i; });
  document.querySelectorAll('h2.sec').forEach(function(h){
    var list=[], n=h.nextElementSibling;
    while(n&&n.matches('section.person')){ list.push(n); n=n.nextElementSibling; }
    var sorted=list.slice().sort(function(a,b){ return (pos[a.dataset.pid]==null?1e9:pos[a.dataset.pid])-(pos[b.dataset.pid]==null?1e9:pos[b.dataset.pid]); });
    if(sorted.every(function(x,i){ return x===list[i]; })) return;
    var at=h; sorted.forEach(function(x){ at.after(x); at=x; });
  });
};
window.__patchPerson=function(pid,html){
  var old=document.querySelector('section.person[data-pid="'+CSS.escape(pid)+'"]'); if(!old) return;
  if(old.querySelector('.cbox:not([hidden])')||old.querySelector('[data-busy]')||old.contains(document.activeElement)) return;
  var openActs=[].map.call(old.querySelectorAll('.act.open'),function(a){ return a.dataset.id; }), pOpen=old.classList.contains('open');
  var t=document.createElement('template'); t.innerHTML=html.trim(); var neu=t.content.firstElementChild; old.replaceWith(neu);
  openActs.forEach(function(id){ var a=neu.querySelector('.act[data-id="'+CSS.escape(id)+'"]'); if(a){ a.classList.add('open'); var hd=a.querySelector('.ah'); if(hd) hd.setAttribute('aria-expanded','true'); } });
  if(pOpen){ var b=neu.querySelector('.tacts'); if(b){ b.hidden=false; neu.classList.add('open'); } }
  fitTinyChips(neu);
};
// Tiny lines: hide indicator chips that don't fit whole, instead of cutting one in half.
function fitTinyChips(root){
  (root||document).querySelectorAll('.person.tiny .pn .ind').forEach(function(box){
    var cs=box.querySelectorAll('.ic'); cs.forEach(function(c){ c.classList.remove('cut'); });
    var edge=box.getBoundingClientRect().right+0.5;
    cs.forEach(function(c){ if(c.getBoundingClientRect().right>edge) c.classList.add('cut'); });
  });
  // the country after the title: its name only when the title still fits whole, else just the flag
  (root||document).querySelectorAll('.person.tiny .tline').forEach(function(l){
    var c=l.querySelector('.tcty'), t=l.querySelector('.ttx'); if(!c||!t) return;
    c.classList.remove('flag'); if(t.scrollWidth>t.clientWidth+1) c.classList.add('flag');
  });
}
window.addEventListener('load',function(){ fitTinyChips(); });
window.addEventListener('resize',function(){ fitTinyChips(); });
window.__patchSummary=function(text){ var el=document.querySelector('.top .sub'); if(el) el.textContent=text; };
window.setStatus=function(s){ var el=document.getElementById('st'); if(el) el.textContent=s; };
function toast(t){ var el=document.getElementById('toast'); el.textContent=t; el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(function(){el.classList.remove('on');},Math.min(7000,Math.max(2400,String(t).length*55))); }
function paused(msg){ return /^Strava paused your /.test(msg||''); }   // Strava's own limit: stop, don't go on to the next
function hideToast(){ var el=document.getElementById('toast'); clearTimeout(el._t); el.classList.remove('on'); }
function markKudo(id,pid){
  document.querySelectorAll('[data-kudo="'+CSS.escape(id)+'"]').forEach(function(b){ b.classList.add('done'); b.disabled=true; b.textContent=b.classList.contains('small')?'✓':'✓ Kudos given'; });
  document.querySelectorAll('.act[data-id="'+CSS.escape(id)+'"] .kc').forEach(function(kc){ kc.textContent=(+kc.textContent||0)+1; });
  var pb=document.querySelector('.person-k[data-pid="'+CSS.escape(pid)+'"]'); if(pb){ pb.classList.add('done'); pb.disabled=true; pb.textContent='✓ Kudos given'; }
  setTimeout(updAll,0);
  var sec=document.querySelector('section.person[data-pid="'+CSS.escape(pid)+'"]');
  if(sec&&!sec.dataset.counted){ sec.dataset.counted='1';
    var t=document.querySelector('.sec.'+(sec.dataset.rule==='all'?'skip':'todo')+' span'); if(t) t.textContent=Math.max(0,(+t.textContent||0)-1);
    var g=document.querySelector('.sec.given span'); if(g) g.textContent=(+g.textContent||0)+1; }
}
function kudo(btn, done){
  if(btn.disabled){ if(typeof done==='function') done(btn.classList.contains('done')); return; }
  var id=btn.dataset.kudo,pid=btn.dataset.pid,old=btn.textContent;
  btn.disabled=true; btn.textContent='…'; btn.dataset.busy='1';
  send('kudo',{id:id},function(ok,msg){
    delete btn.dataset.busy; setTimeout(updAll,0);
    if(ok) markKudo(id,pid);
    else { btn.disabled=false; btn.textContent=old; if(typeof done!=='function') toast(paused(msg)?msg:'Kudos not sent: '+(msg||'unknown error')); }
    if(typeof done==='function') done(ok,msg);
  });
}
// Who is waiting for your kudos: not those left out in 😀 › their name
function todoBtns(){ return [].slice.call(document.querySelectorAll('section.person:not([data-rule="all"]) .person-k:not(.done)')); }
function kudoAll(btn){
  var list=todoBtns();
  if(!list.length){ toast('Everyone already has kudos'); updAll(); return; }
  if(!armed){ armed=true; btn.classList.add('armed'); btn.textContent='Send '+list.length+'?';
    toast('Tap again to give '+list.length+' kudos, one each');
    setTimeout(function(){ if(!armed) return; armed=false; btn.classList.remove('armed'); updAll(); },4000); return; }
  armed=false; btn.classList.remove('armed'); btn.disabled=true; btn.textContent='Sending…';
  hideToast();
  kudosParty(list.map(function(b){ var sec=b.closest('section.person'); return { btn:b, av:sec?sec.querySelector('.av'):null }; }));
}

// ── kudos to everyone: thumbs fly from the centre to each athlete arranged in a circle ──
function kudosParty(items){
  var ov=document.getElementById('kov'), st=ov.querySelector('.kst'), n=items.length;
  var S=Math.round(Math.min(window.innerWidth*0.86,340)), A=n>16?32:n>10?40:50, R=S/2-A/2-6;
  st.style.width=S+'px'; st.style.height=S+'px'; st.style.setProperty('--A',A+'px');
  [].slice.call(st.querySelectorAll('.kaw,.fly')).forEach(function(x){ x.remove(); });
  var title=ov.querySelector('.ktitle'), sub=ov.querySelector('.ksub');
  title.textContent='Sending kudos to '+n+'…'; sub.textContent='One each, nobody gets spammed';
  ov.classList.remove('fin'); ov.hidden=false; lockScreen(true);
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes=items.map(function(it,i){
    var ang=-Math.PI/2+i*2*Math.PI/n, x=S/2+R*Math.cos(ang), y=S/2+R*Math.sin(ang);
    var w=document.createElement('div'); w.className='kaw'; w.style.left=x+'px'; w.style.top=y+'px';
    w.style.animationDelay=(i*40)+'ms';
    var a=document.createElement('div'); a.className='ka';
    if(it.av&&it.av.tagName==='IMG'){ var im=document.createElement('img'); im.src=it.av.src; im.alt=''; a.appendChild(im); }
    else a.textContent=it.av?it.av.textContent:'?';
    var b=document.createElement('span'); b.className='kk';
    w.appendChild(a); w.appendChild(b); st.appendChild(w);
    return {a:a,b:b,x:x-S/2,y:y-S/2};
  });
  var done=0, okc=0, stop='', gap=Math.min(320,2600/Math.max(1,n)), t0=Date.now();
  items.forEach(function(it,i){
    var nd=nodes[i];
    if(!reduce) setTimeout(function(){
      var f=document.createElement('div'); f.className='fly'; f.textContent='👍'; st.appendChild(f);
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        f.style.transform='translate('+nd.x+'px,'+nd.y+'px) scale(.75) rotate('+(i%2?16:-16)+'deg)';
      }); });
      setTimeout(function(){ f.style.opacity='0'; nd.a.classList.remove('hit'); void nd.a.offsetWidth; nd.a.classList.add('hit'); setTimeout(function(){ f.remove(); },260); },700);
    }, 250+i*gap);
    kudo(it.btn,function(ok,msg){
      done++; if(ok) okc++; else if(paused(msg)) stop=msg;
      nd.a.classList.add(ok?'ok':'bad'); nd.b.textContent=ok?'✓':'!'; nd.b.className='kk '+(ok?'ok':'bad');
      if(done===n){
        var wait=reduce?0:Math.max(0,250+n*gap+700-Date.now()+t0);
        setTimeout(function(){
          title.textContent=okc===n?('Kudos sent to '+n+'! 🎉'):(okc+' of '+n+' kudos sent');
          sub.textContent=stop||(okc===n?'Everyone just got a little boost':'The rest are still waiting on their cards');
          ov.classList.add('fin'); setTimeout(closeParty,stop?5000:1900);
        },wait);
      }
    });
  });
}
// ── 😀 Emoji comments: a random share of the people waiting for your kudos gets an emoji comment picked by AI;
// you review the queue (edit, swap, leave out), then send one by one or all at once ──
var EMO=null, EMO_SHARES=[25,50,75,100];
function emoShare(){ var v=SET&&SET.cfg&&SET.cfg.emojiShare; return +v||EMOJISHARE||50; }
function emoWaiting(){
  return todoBtns().map(function(b){
    var sec=b.closest('section.person'), av=sec&&sec.querySelector('.av');
    return { id:b.dataset.kudo, pid:b.dataset.pid, av:av?av.outerHTML.replace(/ data-athlete="[^"]*"/,''):'' };
  }).filter(function(x){ return x.id; });
}
// 🕓 The same person isn't picked again for this many days; a tap goes 1, 2, 3, 5 days, then anyone
var EMO_WAITS=[1,2,3,5];
function emoWait(){ var v=SET&&SET.cfg?SET.cfg.emojiWait:null; return v==null?EMOJIWAIT:+v||0; }
function emoNextWait(w){ for(var i=0;i<EMO_WAITS.length;i++) if(EMO_WAITS[i]>w) return EMO_WAITS[i]; return 0; }
function emoDays(pid){ var n=EMOP[pid]; if(!n||!n.at) return null; var a=new Date(), b=new Date(n.at); a.setHours(0,0,0,0); b.setHours(0,0,0,0); return Math.max(0,Math.round((a-b)/864e5)); }
function emoRule(pid){ return (EMOP[pid]||{}).rule||''; }
function dayWord(d){ return d===0?'Today':d===1?'Yesterday':d+' days ago'; }
function emoMark(pid){
  var r=emoRule(pid), d=emoDays(pid);
  if(r==='all') return {s:'🚫',l:'🚫 Left out'}; if(r==='emoji') return {s:'🚫',l:'😀 Off'};
  return d===null?{s:'',l:'😀 None yet'}:{s:'😀'+d+'d',l:'😀 '+dayWord(d)};
}
function emoMarks(pid){
  var m=emoMark(pid), q=CSS.escape(pid);
  document.querySelectorAll('.echip[data-epid="'+q+'"]').forEach(function(b){ b.textContent=b.classList.contains('long')?m.l:m.s||'😀'; b.setAttribute('aria-label','Emoji comments for '+(b.dataset.first||'them')+': '+m.l); });
  document.querySelectorAll('.tlast[data-tlast="'+q+'"]').forEach(function(b){ b.textContent=m.s; b.hidden=!m.s; });
}
window.__people=function(notes){ Object.keys(notes||{}).forEach(function(pid){ EMOP[pid]=notes[pid]; emoMarks(pid); });
  if(EMO){   // whoever turns out to have had one lately leaves the queue, unless you're sending
    if(!EMO.sending&&EMO.wait){ var n=EMO.rows.length;
      EMO.rows=EMO.rows.filter(function(r){ var d=emoDays(r.pid); return r.state==='sent'||r.state==='sending'||d===null||d>=EMO.wait; });
      if(EMO.rows.length<n){ EMO.recent+=n-EMO.rows.length; EMO.total-=n-EMO.rows.length; EMO.armed=false; } }
    emoRender(); }
  if(PS) personRender();
};
window.__counts=function(c){ Object.keys(c||{}).forEach(function(id){ document.querySelectorAll('.act[data-id="'+CSS.escape(id)+'"] .cc').forEach(function(e){ if(c[id]>(+e.textContent||0)) e.textContent=c[id]; }); }); };
// ── one person: the last emoji comment, and what they're left out of ──
var PS=null, PRULES=[['','👍😀','Kudos and emojis','Part of 👍 All and of 😀 emoji comments'],['emoji','👍','Kudos only','Never picked for an emoji comment'],['all','🚫','Neither','Left out of 👍 All and of emojis. You can still tap their own 👍 or 💬']];
function personOpen(pid,name){
  var sec=document.querySelector('section.person[data-pid="'+CSS.escape(pid)+'"]'), av=sec&&sec.querySelector('.av'), nb=sec&&sec.querySelector('.pn b');
  PS={pid:pid,name:name||(nb&&nb.textContent)||(EMOP[pid]||{}).name||'',av:av?av.outerHTML.replace(/ data-athlete="[^"]*"/,''):'',busy:false};
  var ov=document.getElementById('psheet');
  if(!ov){ ov=document.createElement('div'); ov.id='psheet'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
    ov.innerHTML='<div class="msp"><div class="msgrab"></div><div class="msh"></div><div class="msb"></div></div>';
    ov.addEventListener('click',function(e){ if(e.target===ov) personClose(); }); document.body.appendChild(ov); }
  ov.setAttribute('aria-label',PS.name); PS.overflow=document.body.style.overflow; ov.hidden=false; document.body.style.overflow='hidden'; personRender();
}
function personClose(){ var ov=document.getElementById('psheet'); if(ov) ov.hidden=true; if(PS) document.body.style.overflow=PS.overflow||''; PS=null; }
function personRender(){
  var ov=document.getElementById('psheet'); if(!PS||!ov) return;
  var n=EMOP[PS.pid]||{}, d=emoDays(PS.pid), rule=n.rule||'';
  ov.querySelector('.msh').innerHTML='<span class="emav">'+PS.av+'</span><div class="mtt"><b>'+escH(PS.name)+'</b><small>'+(d===null?'No emoji comment from you yet':'Last emoji comment: '+dayWord(d).toLowerCase()+(n.text?' '+escH(n.text):''))+'</small></div><button class="mbtn" data-act="person-close" aria-label="Close">✕</button>';
  ov.querySelector('.msb').innerHTML=PRULES.map(function(r){ return '<button class="prule'+(rule===r[0]?' on':'')+'" data-act="person-rule" data-v="'+r[0]+'" aria-pressed="'+(rule===r[0])+'"'+(PS.busy?' disabled':'')+'><span class="pe" aria-hidden="true">'+r[1]+'</span><span class="pt"><b>'+r[2]+'</b><small>'+r[3]+'</small></span></button>'; }).join('')+
    (d===0?'':'<button class="ghost psent" data-act="person-sent"'+(PS.busy?' disabled':'')+'>😀 I already sent one today</button>');
}
function personSent(){   // the app can't see every comment: say so yourself, and the 🕓 counts from today
  if(!PS||PS.busy) return; var P=PS; P.busy=true; personRender();
  send('person-sent',{id:P.pid,name:P.name},function(ok,msg){
    P.busy=false; if(!ok){ toast('Not saved: '+(msg||'unknown error')); if(PS===P) personRender(); return; }
    var n={}; try{ n=JSON.parse(msg); }catch(e){} var o={}; o[P.pid]=n; if(PS===P) personClose(); window.__people(o); toast('Noted for '+P.name.split(' ')[0]);
  });
}
function personRuleSet(rule){
  if(!PS||PS.busy) return; var P=PS; if(rule===emoRule(P.pid)) return personClose();
  P.busy=true; personRender();
  send('person-rule',{id:P.pid,name:P.name,rule:rule},function(ok,msg){
    P.busy=false;
    if(!ok){ toast('Not saved: '+(msg||'unknown error')); if(PS===P) personRender(); return; }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    EMOP[P.pid]=d.note||{}; emoMarks(P.pid); personMove(P.pid,rule); if(d.order) window.__order(d.order); updAll();
    if(SET){ SET.leftOut=d.leftOut||[]; if(cfgOpen) renderCfg(); }
    if(EMO){ if(rule) EMO.rows=EMO.rows.filter(function(r){ return r.pid!==P.pid||r.state==='sent'||r.state==='sending'; }); EMO.armed=false; emoRender(); }
    if(PS===P) personClose();
    toast(P.name.split(' ')[0]+': '+(rule==='all'?'no kudos or emojis':rule==='emoji'?'kudos only':'kudos and emojis'));
  });
}
// Between “Waiting for your kudos” and “Left out”; someone with your kudos stays where they are
function personMove(pid,rule){
  var sec=document.querySelector('section.person[data-pid="'+CSS.escape(pid)+'"]'); if(!sec) return;
  var was=sec.dataset.rule==='all', now=rule==='all'; sec.dataset.rule=rule; if(was===now||sec.dataset.counted) return;
  var from=document.querySelector('h2.sec.'+(was?'skip':'todo')), to=document.querySelector('h2.sec.'+(now?'skip':'todo'));
  if(!to){ to=document.createElement('h2'); to.className='sec '+(now?'skip':'todo'); to.innerHTML=(now?'Left out':'Waiting for your kudos')+'<span>0</span>';
    if(now){ var all=document.querySelectorAll('section.person'); all[all.length-1].after(to); } else document.querySelector('h2.sec').before(to); }
  var last=to; while(last.nextElementSibling&&last.nextElementSibling.matches('section.person')) last=last.nextElementSibling;
  if(last!==sec) last.after(sec);
  var add=function(h,k){ if(!h) return; var c=h.querySelector('span'); c.textContent=Math.max(0,(+c.textContent||0)+k); if(!h.nextElementSibling||!h.nextElementSibling.matches('section.person')) h.remove(); };
  add(to,1); add(from,-1);
}
function peopleHTML(){   // Settings › People
  var out=SET.leftOut||[], ids={}; out.forEach(function(x){ ids[x.id]=1; });
  var here=[].map.call(document.querySelectorAll('section.person'),function(s){ return {id:s.dataset.pid,name:s.querySelector('.pn b').textContent}; }).filter(function(x){ return !ids[x.id]; }).sort(function(a,b){ return a.name.localeCompare(b.name); });
  return '<h3 class="sec">People</h3><p class="hint">Who is left out of 😀 emoji comments, or of 👍 All too. You can also tap 😀 under someone’s name.</p>'+
    out.map(function(x){ return '<div class="srow"><div class="grow"><b>'+escH(x.name)+'</b><small>'+(x.rule==='all'?'No kudos or emojis':'Kudos only, no emojis')+'</small></div><button class="sm" data-act="person" data-epid="'+escH(x.id)+'" data-name="'+escH(x.name)+'">Change</button></div>'; }).join('')+
    (here.length?'<div class="srow"><div class="grow"><b>Leave someone out</b><small>'+(out.length?'':'Nobody is left out. ')+'People on the page you have open</small></div><select id="peopleadd" class="pain" style="width:auto;max-width:46%;font-size:16px" aria-label="Leave someone out"><option value="">Choose…</option>'+here.map(function(x){ return '<option value="'+escH(x.id)+'">'+escH(x.name)+'</option>'; }).join('')+'</select></div>':'');
}
function emoPick(all,share){
  if(!all.length) return [];
  var a=all.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; }
  return a.slice(0,Math.max(1,Math.round(a.length*share/100)));
}
function emoOpen(){
  if(!EMOJIAI) return toast('Emoji comments need an AI key: Settings › AI');
  if(!emoWaiting().length) return toast('Nobody is waiting for your kudos');
  var ov=document.getElementById('esheet');
  if(!ov){ ov=document.createElement('div'); ov.id='esheet'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Emoji comments');
    ov.innerHTML='<div class="msp"><div class="msgrab"></div><div class="msh"></div><div class="msb"></div><div class="msf"></div></div>';
    ov.addEventListener('click',function(e){ if(e.target===ov) emoClose(); });
    document.body.appendChild(ov); }
  ov.hidden=false; document.body.style.overflow='hidden';
  EMO={share:emoShare(),wait:emoWait(),turn:0,rows:[],busy:true,armed:false,sending:false}; emoLoad();
}
function emoClose(){ var ov=document.getElementById('esheet'); if(ov) ov.hidden=true; document.body.style.overflow=''; if(EMO&&!EMO.sending) EMO=null; }
function emoLoad(later){   // later: the AI is asked only once 🕓 hasn't been tapped for a moment
  var E=EMO, turn=++E.turn, all=emoWaiting(), never=0, recent=0; E.err=''; E.armed=false; clearTimeout(E.timer);
  var pool=all.filter(function(x){
    if(emoRule(x.pid)){ never++; return false; }
    var d=emoDays(x.pid); if(E.wait&&d!==null&&d<E.wait){ recent++; return false; } return true; });
  E.total=pool.length; E.never=never; E.recent=recent;
  E.rows=emoPick(pool,E.share).map(function(x){ return {id:x.id,pid:x.pid,av:x.av,state:'load'}; });
  E.busy=!!E.rows.length; emoRender(); if(!E.busy) return;
  if(later){ E.timer=setTimeout(function(){ if(EMO===E&&E.turn===turn) emoAsk(E,turn); },later); return; }
  emoAsk(E,turn);
}
function emoAsk(E,turn){
  send('emoji-ideas',{ids:E.rows.map(function(r){ return r.id; }).join(',')},function(ok,msg){
    if(EMO!==E||E.turn!==turn) return; E.busy=false;
    if(msg==='NEED_KEY'){ E.err='Emoji comments need an AI key: Settings › AI.'; E.rows=[]; return emoRender(); }
    if(!ok){ E.err=msg||'The emojis didn’t come back. Try again.'; E.rows=[]; return emoRender(); }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    var by={}; (d.items||[]).forEach(function(it){ by[it.id]=it; });
    E.rows=E.rows.filter(function(r){ return by[r.id]; }).map(function(r){ var it=by[r.id]; return Object.assign(r,{who:it.who,title:it.title,sport:it.sport,emoji:it.emoji,state:'ready'}); });
    E.by=d.by||''; emoRender();
  });
}
function emoReady(){ return EMO?EMO.rows.filter(function(r){ return r.state==='ready'||r.state==='fail'; }):[]; }
function emoRender(){
  var E=EMO, ov=document.getElementById('esheet'); if(!E||!ov) return;
  var sent=E.rows.filter(function(r){ return r.state==='sent'; }).length, left=emoReady().length;
  ov.querySelector('.msh').innerHTML='<span class="mic" aria-hidden="true">😀</span><div class="mtt"><b>Emoji comments</b><small>'+(E.busy?'Picking emojis…':E.rows.length+' picked at random from '+E.total)+'</small></div><button class="mbtn" data-act="emo-close" aria-label="Close">✕</button>';
  var h='<div class="emctl"><div class="pamode emshare" role="group" aria-label="Share of the people waiting">'+EMO_SHARES.map(function(v){ return '<button data-act="emo-share" data-v="'+v+'" class="'+(E.share===v?'on':'')+'"'+(E.busy||E.sending?' disabled':'')+' aria-pressed="'+(E.share===v)+'">'+v+'%</button>'; }).join('')+'</div>'+
    '<button class="emwait'+(E.wait?' on':'')+'" data-act="emo-wait"'+(E.sending?' disabled':'')+' aria-label="'+(E.wait?'Only people without an emoji comment for '+E.wait+(E.wait===1?' day':' days'):'Anyone, however recent their last emoji comment')+'. Tap to change">🕓 '+(E.wait?'No emoji for '+E.wait+'d':'Anyone')+'</button>'+
    '<button class="ghost sm emnew" data-act="emo-new"'+(E.busy||E.sending?' disabled':'')+'>🎲 New pick</button></div>';
  if(E.busy) h+='<div class="paload"><span class="paspin" aria-hidden="true"></span><div><b>Reading '+E.rows.length+' activities…</b><small>Sport, time of day, weather, distance, climbing, PRs and photos, then an emoji comment for each</small></div></div>';
  if(E.err) h+='<p class="mnote">'+escH(E.err)+'</p>';
  if(E.limit) h+='<p class="emlimit" role="status"><b>⏸ '+escH(E.limit)+'</b> '+(sent?sent+' sent, ':'')+left+' not sent. Strava does this in its own app too.</p>';
  var out=[]; if(E.recent) out.push(E.recent+' had an emoji '+(E.wait===1?'today':'in the last '+E.wait+' days')); if(E.never) out.push(E.never+' set to no emojis');
  if(out.length) h+='<p class="mnote" id="emout">Not picked: '+out.join(', ')+'.</p>';
  if(!E.busy&&!E.err&&!E.rows.length) h+='<p class="mnote">'+(E.total?'Everyone picked already has your kudos or a comment from you. Try 🎲 New pick.':'Nobody left to pick.'+(E.recent?' Tap 🕓 to change the number of days.':''))+'</p>';
  if(!E.busy&&E.rows.length) h+='<p class="mnote">Only activities without your kudos. Tap an emoji to change it, 🔁 for another idea, ✕ to leave someone out this time, or their name to do it for good.</p>';
  h+='<div class="emlist">'+E.rows.map(function(r){
    var st=r.state, done=st==='sent';
    return '<div class="emrow '+st+'" data-eid="'+escH(r.id)+'"><button class="emwho" data-act="person" data-epid="'+escH(r.pid)+'"><span class="emav">'+(r.av||'')+'</span>'+
      '<span class="emtx"><b>'+escH(r.who||'…')+'</b><small>'+escH((r.sport?r.sport+' ':'')+(r.title||''))+'</small><small class="emlast">'+escH(emoMark(r.pid).l)+'</small></span></button>'+
      (st==='load'?'<span class="emload" aria-hidden="true">…</span>':
      '<input class="emin" data-eid="'+escH(r.id)+'" value="'+escH(r.emoji||'')+'" maxlength="40" aria-label="Emoji comment for '+escH(r.who||'')+'"'+(done||st==='sending'?' disabled':'')+'>'+
      (done?'<span class="emok" aria-label="Sent">✓</span>':
        '<button class="emic" data-act="emo-re" data-eid="'+escH(r.id)+'" aria-label="Another emoji idea"'+(st==='sending'||E.sending?' disabled':'')+'>🔁</button>'+
        '<button class="emic" data-act="emo-rm" data-eid="'+escH(r.id)+'" aria-label="Leave '+escH(r.who||'')+' out"'+(st==='sending'||E.sending?' disabled':'')+'>✕</button>'+
        '<button class="emgo" data-act="emo-send" data-eid="'+escH(r.id)+'" aria-label="Send to '+escH(r.who||'')+'"'+(st==='sending'||E.sending?' disabled':'')+'>'+(st==='sending'?'…':st==='fail'?'↻':'➤')+'</button>'))+'</div>';
  }).join('')+'</div>';
  if(E.by&&E.rows.length) h+='<p class="mnote">Emojis by '+escH(E.by)+'.</p>';
  var b=ov.querySelector('.msb'), keep=b.scrollTop; b.innerHTML=h; b.scrollTop=keep;
  ov.querySelector('.msf').innerHTML=E.sending?'<button disabled>Sending… '+sent+' of '+(sent+left+E.rows.filter(function(r){return r.state==='sending';}).length)+'</button>'
    :left?'<button class="emall'+(E.armed?' armed':'')+'" data-act="emo-all">'+(E.armed?'Send '+left+' emoji comment'+(left===1?'':'s')+'?':'😀 Send all '+left)+'</button>'
    :'<button class="ghost" data-act="emo-close">'+(sent?'Done · '+sent+' sent':'Close')+'</button>';
}
function emoRow(id){ return EMO&&EMO.rows.filter(function(r){ return r.id===id; })[0]; }
function emoSendOne(r,cb){
  var text=String(r.emoji||'').trim();
  if(!text){ toast('Add an emoji first'); return cb&&cb(false); }
  var E=EMO; r.state='sending'; emoRender();
  send('comment',{id:r.id,text:text,emoji:'1'},function(ok,msg){
    var wait=!ok&&paused(msg); r.state=ok?'sent':wait?'ready':'fail'; if(E) E.limit=wait?msg:'';
    if(ok) document.querySelectorAll('.act[data-id="'+CSS.escape(r.id)+'"] .cc').forEach(function(cc){ cc.textContent=(+cc.textContent||0)+1; });
    else if(!wait) toast('Not sent to '+(r.who||'them')+': '+(msg||'unknown error'));
    emoRender(); if(wait){ var b=document.querySelector('#esheet .msb'); if(b) b.scrollTop=0; } if(cb) cb(ok,wait);
  });
}
function emoSendAll(){
  var E=EMO, list=emoReady(); if(!list.length) return;
  if(!E.armed){ E.armed=true; emoRender(); setTimeout(function(){ if(EMO===E&&E.armed&&!E.sending){ E.armed=false; emoRender(); } },4000); return; }
  E.armed=false; E.sending=true; var okc=0, i=0;
  (function next(){
    if(i>=list.length){ E.sending=false; emoRender(); toast(okc===list.length?'😀 Emoji comments sent to '+okc:okc+' of '+list.length+' sent'); if(EMO===E&&document.getElementById('esheet').hidden) EMO=null; return; }
    var r=list[i++]; if(r.state==='sent'||E.rows.indexOf(r)<0) return next();
    emoSendOne(r,function(ok,wait){ if(ok) okc++; if(wait) i=list.length; setTimeout(next,wait?0:350); });   // one at a time, a short gap between
  })();
}
function emoAgain(r){
  r.state='load'; emoRender();
  send('emoji-ideas',{ids:r.id,avoid:r.emoji||''},function(ok,msg){
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    var it=ok&&d.items&&d.items[0];
    if(it) r.emoji=it.emoji;
    else if(!ok) toast(msg==='NEED_KEY'?'Emoji comments need an AI key':msg||'No new idea came back');
    r.state='ready'; emoRender();
  });
}
document.addEventListener('input',function(e){ if(e.target&&e.target.classList&&e.target.classList.contains('emin')){ var r=emoRow(e.target.dataset.eid); if(r) r.emoji=e.target.value; if(EMO&&EMO.armed){ EMO.armed=false; } } });
function closeParty(){ var ov=document.getElementById('kov'); if(ov.hidden) return; ov.hidden=true; ov.classList.remove('fin'); lockScreen(false); updAll(); }
document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('#kov')) closeParty(); });
function updAll(){
  var btn=document.querySelector('.allk'); if(!btn||armed) return;
  if(document.querySelector('section.person .person-k[data-busy]')) return;   // still sending
  var n=todoBtns().length, em=document.querySelector('.allk.emo');
  if(!em&&n){ em=document.createElement('button'); em.className='allk emo'; em.dataset.act='emoji-open'; em.setAttribute('aria-label','Emoji comments for people waiting for your kudos'); em.textContent='😀'; btn.after(em); }
  if(em) em.hidden=!n;
  if(n>0){ btn.dataset.act='kudo-all'; btn.classList.remove('done'); btn.disabled=false; btn.textContent='👍 All '+n; btn.dataset.label=btn.textContent; }
  else { btn.classList.add('done'); btn.disabled=true; btn.textContent='✓ All'; }
}
// ── "comment in flight" overlay: locks the screen until Strava answers ──
function blockMove(e){ e.preventDefault(); }
function lockScreen(on){
  if(on){ document.addEventListener('touchmove',blockMove,{passive:false}); document.documentElement.style.overflow='hidden'; document.body.style.overflow='hidden'; }
  else { document.removeEventListener('touchmove',blockMove,{passive:false}); document.documentElement.style.overflow=''; document.body.style.overflow=''; }
}
function closeSending(){ var ov=document.getElementById('sendov'); ov.hidden=true; ov.className=''; lockScreen(false); }
function burst(stage){
  var bits=['🎉','✨','👏','💥','⭐','🏅'];
  for(var i=0;i<16;i++){
    var s=document.createElement('span'); s.className='bit'; s.textContent=bits[i%bits.length];
    var ang=(Math.PI*2*i/16)+Math.random()*0.4, dist=50+Math.random()*45;
    s.style.setProperty('--dx',Math.round(Math.cos(ang)*dist)+'px'); s.style.setProperty('--dy',Math.round(Math.sin(ang)*dist)+'px');
    s.style.animationDelay=(Math.random()*0.12)+'s';
    stage.appendChild(s); setTimeout(function(x){ return function(){ x.remove(); }; }(s),1400);
  }
}
function showSending(person,text){
  var ov=document.getElementById('sendov'), them=ov.querySelector('.them');
  var nameEl=person?person.querySelector('.pn b'):null;
  var name=((nameEl&&nameEl.firstChild?nameEl.firstChild.textContent:'')||'').trim().split(' ').filter(Boolean)[0]||'your friend';
  var av=person?person.querySelector('.av'):null;
  them.innerHTML='';
  if(av&&av.tagName==='IMG'){ var im=document.createElement('img'); im.src=av.src; im.alt=''; them.appendChild(im); }
  else them.textContent=av?av.textContent:'?';
  var quote=text.length>70?text.slice(0,67)+'…':text;
  ov.querySelector('.svq').textContent='“'+quote+'”';
  var ttl=ov.querySelector('.svt'), sub=ov.querySelector('.svs'), okb=ov.querySelector('.svok');
  var msgs=['Folding your comment into a paper plane','Dodging runners on the bike path','Holding race pace for the last 100 m','Knocking on '+name+'’s feed','Almost there, '+name+' is still stretching','Asking the segment leaderboard for directions'];
  var i=0; ttl.textContent='Sending to '+name+'…'; sub.textContent=msgs[0]; okb.hidden=true;
  var timer=setInterval(function(){ i=(i+1)%msgs.length; sub.textContent=msgs[i]; },1900);
  ov.className=''; ov.hidden=false; lockScreen(true);
  return { finish:function(ok,msg){
    clearInterval(timer);
    if(ok){
      ov.classList.add('ok'); ttl.textContent='Delivered to '+name+'!'; sub.textContent='Your comment landed right on target 🎯';
      burst(ov.querySelector('.stage')); setTimeout(closeSending,1900);
    } else {
      ov.classList.add('fail'); ttl.textContent='Your comment didn’t make it'; sub.textContent=(msg||'Unknown error')+'. Check the activity in Strava before trying again.';
      okb.hidden=false;
    }
  } };
}
// ── boot screen: runner collecting posts, counter ticking up to the real number ──
var cntShown=0,cntTarget=0,cntRaf=0;
window.setCount=function(n){
  var el=document.getElementById('cnt'); if(!el) return;
  cntTarget=Math.max(cntTarget,n||0); cancelAnimationFrame(cntRaf);
  var from=cntShown, t0=performance.now(), dur=Math.min(1200,300+(cntTarget-from)*25);
  var wrap=el.parentNode; wrap.classList.remove('tick'); void wrap.offsetWidth; wrap.classList.add('tick');
  (function step(now){ var k=Math.min(1,(now-t0)/dur); k=1-Math.pow(1-k,3);
    cntShown=Math.round(from+(cntTarget-from)*k); el.textContent=cntShown;
    if(k<1) cntRaf=requestAnimationFrame(step); })(t0);
  var pile=document.querySelector('.pile');
  if(pile){ var want=Math.min(14,Math.ceil(cntTarget/6)); while(pile.children.length<want) pile.appendChild(document.createElement('i')); }
};
(function(){
  var scene=document.querySelector('.scene'); if(!scene) return;
  var quips=['Lacing up your feed','Counting who ran before breakfast','Stretching the scroll muscles','Sorting the kudos-hungry','Drafting behind the 5 AM club','Hydrating the feed','Skipping the warm-up, grabbing posts','Checking who beat their PR'];
  var qi=0, q=document.getElementById('quip');
  setInterval(function(){ qi=(qi+1)%quips.length; q.style.opacity=0; setTimeout(function(){ q.textContent=quips[qi]; q.style.opacity=1; },250); },1700);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function(){
    var p=document.createElement('div'); p.className='post';
    p.style.setProperty('--y',(20+Math.random()*50)+'px');
    scene.appendChild(p);
    setTimeout(function(){ p.remove(); var pile=document.querySelector('.pile'); if(pile){ pile.classList.remove('bump'); void pile.offsetWidth; pile.classList.add('bump'); } },1300);
  },420);
})();
// ── pull down at the top of the digest to refresh ──
(function(){
  if(!document.querySelector('.hdr .seg')) return;
  var ptr=document.createElement('div'); ptr.id='ptr'; ptr.setAttribute('aria-hidden','true');
  ptr.innerHTML='<span class="ptri">↓</span><span class="ptrt">Pull to refresh</span>';
  document.body.appendChild(ptr);
  var icon=ptr.querySelector('.ptri'), label=ptr.querySelector('.ptrt');
  var y0=null, x0=0, dist=0, armed=false, TH=75;
  function overlayOpen(){ return cfgOpen||['lb','sendov','sheet','det','upd','kov','msheet','csheet','storysheet','stylepop'].some(function(id){ var el=document.getElementById(id); return el&&!el.hidden; }); }
  function reset(){ y0=null; dist=0; armed=false; ptr.classList.remove('ready'); ptr.style.transform=''; ptr.style.opacity=0; icon.style.transform=''; label.textContent='Pull to refresh'; }
  document.addEventListener('touchstart',function(e){
    if(window.scrollY>0||overlayOpen()||document.body.classList.contains('loading')||e.target.closest('.hdr,.photos,textarea,input')){ y0=null; return; }
    y0=e.touches[0].clientY; x0=e.touches[0].clientX; dist=0;
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(y0==null) return;
    var dy=e.touches[0].clientY-y0, dx=Math.abs(e.touches[0].clientX-x0);
    if(window.scrollY>0||dy<=0||dx>dy){ reset(); return; }
    dist=Math.min(150,dy*0.6);
    var p=Math.min(1,dist/TH);
    ptr.style.transform='translate(-50%,'+Math.round(dist-50)+'px)'; ptr.style.opacity=Math.min(1,p*1.3);
    icon.style.transform='rotate('+Math.round(p*180)+'deg)';
    var ready=dist>=TH;
    if(ready!==armed){ armed=ready; ptr.classList.toggle('ready',armed); label.textContent=armed?'Release to refresh':'Pull to refresh'; }
  },{passive:true});
  document.addEventListener('touchend',function(){
    if(y0==null) return;
    y0=null;
    if(!armed){ reset(); return; }
    armed=false; ptr.classList.remove('ready'); ptr.classList.add('busy');
    icon.style.transform=''; icon.textContent='↻'; label.textContent='Refreshing…';
    ptr.style.transform='translate(-50%,18px)'; ptr.style.opacity=1;
    document.body.classList.add('loading');
    send('refresh',{});
  },{passive:true});
})();
// ── activity details sheet: everything the digest knows, without leaving it ──
function openDetail(id){
  var art=document.querySelector('section.person .act[data-id="'+CSS.escape(id)+'"]');
  if(!art) return;
  var det=document.getElementById('det'), body=det.querySelector('.detb'), who=det.querySelector('.detwho');
  var person=art.closest('section.person');
  det.dataset.id=id; det.dataset.pid=person?person.dataset.pid:'';
  who.innerHTML='';
  if(person){
    var av=person.querySelector('.av'); if(av) who.appendChild(av.cloneNode(true));
    var nm=document.createElement('b'); nm.textContent=(person.querySelector('.pn b').firstChild||{}).textContent||''; who.appendChild(nm);
  }
  body.innerHTML='';
  var c=art.cloneNode(true); c.classList.remove('fold'); c.querySelectorAll('.chev,.act > .ind').forEach(function(x){ x.remove(); }); c.querySelectorAll('[data-expand]').forEach(function(x){ x.removeAttribute('data-expand'); x.removeAttribute('role'); }); c.querySelectorAll('[data-detail]').forEach(function(x){ if(x.tagName==='BUTTON') x.remove(); else x.removeAttribute('data-detail'); });
  var cb=c.querySelector('.cbox'); if(cb){ cb.hidden=true; var ta=cb.querySelector('textarea'); if(ta) ta.value=''; var sg=cb.querySelector('.sugs'); if(sg) sg.innerHTML=''; }
  body.appendChild(c);
  det.hidden=false; document.body.style.overflow='hidden'; body.scrollTop=0;
}
// ── update pitch ──
window.__showUpdate=function(u){
  if(!u||document.getElementById('upd')) return;
  var ov=document.createElement('div'); ov.id='upd';
  var hl=(u.highlights||[]).map(function(h){
    return '<div class="updi"><span class="updic">'+escH(h.icon||'✨')+'</span><div><b>'+escH(h.title)+'</b><span>'+escH(h.text||'')+'</span></div></div>';
  }).join('');
  var since=u.skipped>1?' (and '+(u.skipped-1)+' more update'+(u.skipped>2?'s':'')+')':'';
  ov.innerHTML='<div class="updp" role="dialog" aria-label="Update available">'+
    '<div class="updtag">New version '+escH(u.latest)+'</div>'+
    '<h2 class="updt">'+escH(u.title||'An update is ready')+'</h2>'+
    '<div class="upds">You have '+escH(u.current)+since+'. Here’s what you get:</div>'+
    '<div class="updl">'+hl+'</div>'+
    '<div class="updmsg" aria-live="polite"></div>'+
    '<button class="updgo" data-act="upd-now">Update now</button>'+
    '<button class="ghost updlater" data-act="upd-later">Later, remind me in 2 days</button></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(e){ if(e.target===ov) updLater(); });
};
function escH(t){ var d=document.createElement('div'); d.textContent=String(t==null?'':t); return d.innerHTML; }
function updLater(){ var ov=document.getElementById('upd'); if(!ov) return; ov.remove(); send('update-later',{}); }
function updNow(btn){
  var ov=document.getElementById('upd'), msg=ov.querySelector('.updmsg'), later=ov.querySelector('.updlater');
  btn.disabled=true; btn.textContent='Updating…'; later.hidden=true; msg.textContent='';
  send('update-now',{},function(ok,res){
    if(ok){
      ov.querySelector('.updtag').textContent='Updated to '+res;
      msg.innerHTML='<b>✓ Done.</b> Close the digest and open it again to start using the new version.';
      btn.disabled=false; btn.textContent='Got it'; btn.dataset.act='upd-close';
    } else {
      msg.textContent=res||'Update failed'; btn.disabled=false; btn.textContent='Try again'; later.hidden=false;
    }
  });
}
// ── Settings (app-blueprints · settings): every change applies at once and is saved; Done closes ──
var LOOK=${JSON.stringify(lookState())};
var SET=null, cfgOpen=false, cfgArmed=false;
var darkMQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):{matches:false};
function applyLook(){
  var root=document.documentElement;
  root.dataset.theme=LOOK.theme==='auto'?(darkMQ.matches?'night':'ink'):LOOK.theme;
  root.dataset.font=LOOK.font;
  root.style.setProperty('--ts',LOOK.textSize);
  document.body.classList.remove('d-comfortable','d-compact','d-tiny');
  document.body.classList.add('d-'+LOOK.density);
}
if(darkMQ.addEventListener) darkMQ.addEventListener('change',function(){ if(LOOK.theme==='auto') applyLook(); }); else if(darkMQ.addListener) darkMQ.addListener(function(){ if(LOOK.theme==='auto') applyLook(); });
function cfgSheet(){ var el=document.getElementById('cfgsheet'); if(!el){ el=document.createElement('div'); el.id='cfgsheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Settings'); document.body.appendChild(el); } return el; }
function cfgItem(k){ for(var i=0;i<SET.cfgSchema.length;i++){ var it=SET.cfgSchema[i].items; for(var j=0;j<it.length;j++) if(it[j].k===k) return it[j]; } return null; }
function cfgChanged(k){ var d=cfgItem(k); return !!d&&JSON.stringify(SET.cfg[k])!==JSON.stringify(d.def); }
function fmtCfg(d,v){ return d.step&&d.step<1?Number(v).toFixed(String(d.step).split('.')[1].length):String(v); }
function segRow(k,opts){ return '<div class="seg wide">'+opts.map(function(o){ return '<button class="'+(String(LOOK[k])===String(o[0])?'on':'')+'" data-act="look" data-k="'+k+'" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'; }
function lookHTML(){
  var P=SET.palettes, themes=[['auto','Auto']].concat(Object.keys(P).map(function(k){ return [k,k.charAt(0).toUpperCase()+k.slice(1)]; }));
  return '<div class="lk-row"><span class="lk-l">Colours</span><div class="sws">'+themes.map(function(t){
      var st=t[0]==='auto'?'background:linear-gradient(135deg,'+P.ink.paper+' 50%,'+P.night.sheet+' 50%);color:'+P.night.signal:'background:'+P[t[0]].paper+';color:'+P[t[0]].ink;
      return '<button class="sw '+(LOOK.theme===t[0]?'on':'')+'" data-act="look" data-k="theme" data-v="'+t[0]+'" aria-label="'+t[1]+' colours"><span class="prev" style="'+st+'">Aa<i style="background:'+(P[t[0]]||P.night).signal+'"></i></span><small>'+t[1]+'</small></button>';
    }).join('')+'</div></div>'+
    '<div class="lk-row"><span class="lk-l">Layout</span>'+segRow('density',[['comfortable','Comfortable'],['compact','Compact'],['tiny','Tiny']])+'</div>'+
    '<div class="lk-row"><span class="lk-l">Text size</span>'+segRow('textSize',[[0.92,'Small'],[1,'Default'],[1.12,'Large'],[1.25,'Larger']])+'</div>'+
    '<div class="lk-row"><span class="lk-l">Headline font</span>'+segRow('font',[['sans','Sans serif'],['serif','Serif']])+'</div>';
}
function swRow(k,label,help){ return '<div class="srow"><div class="grow"><b>'+label+'</b><small>'+help+'</small></div><button class="switch '+(SET.settings[k]?'on':'')+'" data-act="toggle" data-v="'+k+'" aria-label="'+label+'"></button></div>'; }
function pickRow(k,label,opts){ return '<div class="cfg"><div class="cfg-h"><b>'+label+'</b></div><select class="cfgsel" data-k="'+k+'">'+opts.map(function(o){ return '<option value="'+escH(o[0])+'"'+(String(o[0])===String(SET.settings[k])?' selected':'')+'>'+escH(o[1])+'</option>'; }).join('')+'</select></div>'; }
function fieldHTML(d){
  var v=SET.cfg[d.k], ch=cfgChanged(d.k);
  var reset=ch?'<button class="link small" data-act="cfgreset" data-k="'+d.k+'">Reset</button>':'';
  var head='<div class="cfg-h"><b>'+escH(d.label)+'</b>'+reset+'</div>'+(d.help?'<small class="muted">'+escH(d.help)+'</small>':'');
  if(d.type==='text') return '<div class="cfg '+(ch?'ch':'')+'">'+head+'<input class="cfgin wide" data-k="'+d.k+'" value="'+escH(v)+'" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="'+(d.pattern?'numeric':'text')+'"></div>';
  return '<div class="cfg '+(ch?'ch':'')+'">'+head+
    '<div class="stepper"><button data-act="cfgstep" data-k="'+d.k+'" data-v="-1" aria-label="Decrease" '+(v<=d.min?'disabled':'')+'>−</button>'+
    '<input class="cfgin" data-k="'+d.k+'" value="'+fmtCfg(d,v)+'" inputmode="decimal" aria-label="'+escH(d.label)+'">'+
    '<button data-act="cfgstep" data-k="'+d.k+'" data-v="1" aria-label="Increase" '+(v>=d.max?'disabled':'')+'>+</button>'+
    '<span class="unit">'+escH(d.unit||'')+'</span><span class="range">'+fmtCfg(d,d.min)+'–'+fmtCfg(d,d.max)+(ch?' — original '+fmtCfg(d,d.def):'')+'</span></div></div>';
}
// Settings › Built with (settings blueprint 2.0.1, Step 9): a tap shows what a blueprint is, from text bundled in the app.
var bpOpen = null;   // a blueprint id, "*" for About blueprints, or null
var BP_KEYS = ["what", "does", "drives", "why"];
var BP_EN = {"fields": ["What it is", "What it does", "What it drives", "Why it matters"], "allTitle": "About blueprints", "allSub": "What they are and why every app has them", "kick": "Blueprint", "kickAll": "Built with", "none": "This version of the app carries no description of this blueprint.", "all": {"what": "Shared designs this app and its sister apps are built from, one for each part they have in common.", "does": "Each one fixes how its part works: what you see, the words used, where data is kept and the safety rules.", "drives": "Every row above; each says which version this app follows, and since which version of the app.", "why": "A fix or improvement made once reaches every app the same way, so the apps stay alike and dependable."}};
var BP_I18N = {};   // the About text in the app's other languages (BLUEPRINT_ABOUT stays English)
function bpT(k) { var t = BP_I18N["en"]; return t && t[k] != null ? t[k] : BP_EN[k]; }
function bpEl() {
  var el = document.getElementById("bpabout");
  if (!el) {
    el = document.createElement("div"); el.id = "bpabout"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el);
    el.addEventListener("click", function (e) { e.stopPropagation(); var t = e.target.closest('[data-act]'), act = t && t.getAttribute('data-act'); if (act === 'bpclose') { bpOpen = null; renderBp(); } });
  }
  return el;
}
function renderBp() {
  var el = bpEl(), b = null, items = (BP_I18N["en"] || {}).items || {};
  SET.blueprints.forEach(function (x) { if (x.id === bpOpen) b = x; });
  var a = bpOpen === "*" ? bpT("all") : b ? (items[b.id] || (SET.blueprintAbout || {})[b.id]) : null;
  el.classList.toggle("open", !!(a || b)); el.setAttribute("aria-hidden", a || b ? "false" : "true");
  if (!a && !b) return;   // closing: keep the old content while the card slides away
  var F = bpT("fields");
  el.innerHTML = '<div class="bp-dim" data-act="bpclose"></div><div class="bp-card" role="dialog" aria-modal="true" aria-labelledby="bp-h">' +
    '<div class="bp-top"><div class="grow"><small class="bp-kick">' + escH(b ? bpT("kick") : bpT("kickAll")) + '</small><h2 id="bp-h">' + escH(b ? b.name : bpT("allTitle")) + '</h2>' +
    (b ? '<small class="muted">' + escH("Blueprint " + b.version + " · since " + SET.appName + " " + b.since) + '</small>' : '') + '</div><button class="link" data-act="bpclose">' + escH("Done") + '</button></div>' +
    (a ? BP_KEYS.map(function (k, i) { return '<h3 class="bp-l">' + escH(F[i]) + '</h3><p class="bp-p">' + escH(a[k]) + '</p>'; }).join("") : '<p class="bp-p muted">' + escH(bpT("none")) + '</p>') + '</div>';
  el.querySelector(".bp-card").scrollTop = 0;
}
function builtWithHTML(){
  return '<h3 class="sec">Built with</h3><p class="hint">'+escH(SET.appName)+' is built from shared blueprints that the other apps use too. Tap one to see what it does.</p>'+
    SET.blueprints.map(function(b){ return '<button class="srow bp" data-act="bpabout" data-v="'+escH(b.id)+'"><div class="grow"><b>'+escH(b.name)+'</b><small class="muted">Blueprint '+escH(b.version)+' · since '+escH(SET.appName)+' '+escH(b.since)+'</small></div><span class="chev" aria-hidden="true">›</span></button>'; }).join('')+
    '<button class="srow bp" data-act="bpabout" data-v="'+escH("*")+'"><div class="grow"><b>About blueprints</b><small class="muted">'+escH(bpT("allSub"))+'</small></div><span class="chev" aria-hidden="true">›</span></button>';
}
var STYLE=null, STYLEMSG='';   // STYLE: Learn my style in progress { found, wanted, text }
// ── Learn my style: a pop-up you can hide; a small pill brings it back; the app must stay open ──
var SP={ queue:[], qt:null, seen:[], loop:null, li:0, done:null };
function spEl(){
  var ov=document.getElementById('stylepop');
  if(!ov){
    ov=document.createElement('div'); ov.id='stylepop'; ov.hidden=true;
    ov.innerHTML='<div class="spp" role="dialog" aria-modal="true" aria-labelledby="sptitle">'+
      '<div class="spsky" aria-hidden="true"><div class="sprise"></div><div class="spcount"><b class="spn">0</b><span class="spof">of 20</span></div><div class="spcap">of your comments found</div></div>'+
      '<div class="spbody"><h3 id="sptitle">Learning how you write</h3>'+
      '<div class="spbar" role="progressbar" aria-label="Learn my style progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>'+
      '<p class="spstat" aria-live="polite">Starting…</p>'+
      '<div class="spnote"><span aria-hidden="true">📱</span><p><b>Keep Daily Digest open.</b> You can hide this window and keep using the app. Closing the app, or letting the phone lock, stops the learning.</p></div>'+
      '<div class="spbtns"></div></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',function(e){ if(e.target===ov) hideStylePop(); });   // a tap outside hides it; learning goes on
  }
  return ov;
}
function spButtons(){
  var b=spEl().querySelector('.spbtns');
  if(SP.done) b.innerHTML='<button data-act="sp-close">'+(SP.done.ok?'Done':'Close')+'</button>';
  else b.innerHTML='<button class="ghost" data-act="sp-stop"'+(STYLE&&STYLE.stopping?' disabled':'')+'>'+(STYLE&&STYLE.stopping?'Stopping…':'Stop, use these')+'</button><button data-act="sp-hide">Hide window</button>';
}
function spPaint(){
  var ov=spEl(), st=STYLE||{found:0,wanted:20,text:''};
  ov.querySelector('.spn').textContent=st.found||0;
  ov.querySelector('.spof').textContent='of '+(st.wanted||20);
  var pct=st.studying?92:Math.min(88,Math.round(88*(st.found||0)/(st.wanted||20)));
  ov.querySelector('.spbar i').style.width=pct+'%'; ov.querySelector('.spbar').setAttribute('aria-valuenow',pct);
  if(st.text) ov.querySelector('.spstat').textContent=st.text;
  var pill=document.getElementById('stylepill');
  if(STYLE&&ov.hidden){
    if(!pill){ pill=document.createElement('button'); pill.id='stylepill'; pill.dataset.act='sp-open'; document.body.appendChild(pill); }
    pill.innerHTML='<span class="spdot" aria-hidden="true"></span>✍️ Learning your style <b>'+(st.found||0)+'/'+(st.wanted||20)+'</b>';
    pill.setAttribute('aria-label','Learning your style, '+(st.found||0)+' of '+(st.wanted||20)+' comments found. Show progress');
  } else if(pill) pill.remove();
  var sm=document.getElementById('stylemsg'); if(sm&&STYLE) sm.textContent=st.text||'';
}
// words and emojis from the comments found rise through the sky, one after another
function spFloat(it, again){
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches, rise=spEl().querySelector('.sprise');
  if(still){ if(!again){ var c=document.createElement('span'); c.className=it.e?'spe':'spw'; c.textContent=it.e||it.w; c.style.position='static'; rise.appendChild(c); if(rise.children.length>14) rise.removeChild(rise.firstChild); } return; }
  var b=document.createElement('span'); b.className=it.e?'spe':'spw'; b.textContent=it.e||it.w;
  b.style.left=(6+Math.random()*70)+'%'; b.style.setProperty('--dx',(Math.random()*50-25)+'px'); b.style.setProperty('--r',(Math.random()*16-8)+'deg');
  b.style.animationDuration=(again?4.2:3.2)+Math.random()*1.4+'s'; if(again) b.style.opacity='.55';
  rise.appendChild(b); setTimeout(function(){ b.remove(); },6000);
}
function spEnqueue(items){
  (items||[]).forEach(function(it){ if(it&&(it.e||it.w)){ SP.queue.push(it); SP.seen.push(it); if(SP.seen.length>60) SP.seen.shift(); } });
  if(!SP.qt) (function drain(){ var it=SP.queue.shift(); if(!it){ SP.qt=null; return; } spFloat(it,false); SP.qt=setTimeout(drain,420); })();
  // while nothing new turns up, earlier finds drift by now and then, so the sky never goes still
  if(!SP.loop) SP.loop=setInterval(function(){ if(!STYLE){ clearInterval(SP.loop); SP.loop=null; return; } if(!SP.queue.length&&SP.seen.length&&!spEl().hidden) spFloat(SP.seen[SP.li++%SP.seen.length],true); },1500);
}
function openStylePop(){
  var ov=spEl(); ov.hidden=false; document.body.style.overflow='hidden';
  ov.querySelector('.spp').classList.toggle('fin',!!SP.done); spButtons(); spPaint();
}
function hideStylePop(){
  var ov=document.getElementById('stylepop'); if(!ov) return; ov.hidden=true;
  var busy=['det','csheet','msheet','storysheet'].some(function(id){ var el=document.getElementById(id); return el&&!el.hidden; });
  if(!busy&&!cfgOpen) document.body.style.overflow='';
  if(SP.done){ SP.done=null; ov.querySelector('.spp').classList.remove('fin'); }
  spPaint();
}
function startStyle(){
  if(STYLE){ openStylePop(); return; }
  STYLE={found:0,wanted:(SET&&SET.cfg&&SET.cfg.styleComments)||20,text:'Starting…'}; STYLEMSG='';
  SP.done=null; SP.seen=[]; SP.queue=[]; var r=spEl().querySelector('.sprise'); r.innerHTML='';
  openStylePop(); if(cfgOpen) renderCfg();
  send('style-learn',{},function(ok,msg){
    if(!ok){ window.__styleDone(false,msg); return; }
    try{ var st=JSON.parse(msg); if(st&&st.wanted){ STYLE.wanted=st.wanted; spPaint(); } }catch(e){}
  });
}
window.__styleProgress=function(u){
  if(typeof u==='string') u={text:u};
  if(!STYLE) STYLE={found:0,wanted:20,text:''};
  ['found','wanted','text','studying'].forEach(function(k){ if(u[k]!=null) STYLE[k]=u[k]; });
  if(u.studying) STYLE.text='✨ Studying all '+(u.found||STYLE.found)+' of your comments…';
  spPaint(); spEnqueue(u.items);
};
window.__styleResume=function(st){ STYLE=st; spPaint(); };
window.__styleDone=function(ok,msg){
  var was=STYLE; STYLE=null;
  var res=null; if(ok){ try{ res=JSON.parse(msg); }catch(e){} if(res){ SET=res; } }
  var n=res&&res.styleMeta?res.styleMeta.count:(was?was.found:0);
  STYLEMSG=ok?'Done. ✨ My style now writes like you.':(msg||'Couldn’t learn your style');
  var ov=spEl(), shown=!ov.hidden;
  SP.done={ok:ok};
  ov.querySelector('.spp').classList.add('fin');
  ov.querySelector('#sptitle').textContent=ok?'Got it. Now it writes like you':'Learning stopped';
  ov.querySelector('.spstat').textContent=ok?('Learned from '+n+' of your comments. ✨ My style uses it in every idea, and the other tones keep your habits.'):STYLEMSG;
  ov.querySelector('.spbar i').style.width=ok?'100%':ov.querySelector('.spbar i').style.width;
  if(ok){ ov.querySelector('.spn').textContent=n; spEnqueue([{e:'✨'},{e:'✍️'},{e:'🎉'}]); }
  spButtons();
  if(!shown){ SP.done=null; ov.querySelector('.spp').classList.remove('fin'); toast(ok?'✨ Learned your style from '+n+' comments':STYLEMSG); }
  var pill=document.getElementById('stylepill'); if(pill) pill.remove();
  if(cfgOpen) renderCfg();
};
function writingHTML(){
  var rules=SET.settings.commentRules||'', changed=rules!==SET.defaultRules, prof=SET.styleProfile||'', meta=SET.styleMeta||{};
  var sec=SET.cfgSchema.filter(function(x){ return x.title==='Comments'; })[0];
  var when=meta.at?new Date(meta.at).toLocaleDateString(undefined,{day:'numeric',month:'short'}):'';
  return '<h3 class="sec">Comment writing</h3>'+
    '<div class="cfg'+(changed?' ch':'')+'"><div class="cfg-h"><b>Instructions for every AI comment</b>'+(changed?'<button class="link small" data-act="rules-reset">Reset to default</button>':'')+'</div>'+
      '<small class="muted">Used for every AI comment idea. They win over the app’s own defaults.</small>'+
      '<textarea class="cfgsel rules" data-k="commentRules" rows="9" maxlength="4000" aria-label="Instructions for every AI comment">'+escH(rules)+'</textarea>'+
      '<small class="muted rcount">'+rulesCount(rules.length)+'</small></div>'+
    (sec?sec.items.map(fieldHTML).join(''):'')+
    '<div class="cfg"><div class="cfg-h"><b>Learn my style</b></div>'+
      '<small class="muted">Finds your own comments on friends’ activities, opening their pages one by one until it has the number above, then describes how you write. It can take several minutes: hide its window and keep using the digest, but keep the app open. ✨ My style then writes like you, on top of your instructions.</small>'+
      '<div class="stylebtns"><button class="sm" data-act="style-learn">'+(STYLE?'Show progress':(prof?'Learn again':'Learn my style'))+'</button>'+
      (STYLE?'<button class="sm" data-act="style-stop">Stop</button>':'')+
      '<small id="stylemsg" class="muted" aria-live="polite">'+escH(STYLE?(STYLE.found+' of '+STYLE.wanted+' found. '+(STYLE.text||'')):STYLEMSG)+'</small></div>'+
      (prof?'<div class="styleprof"><div class="cfg-h"><small class="muted">Learned from '+(meta.count||0)+' of your comments'+(when?', '+escH(when):'')+(meta.opened!=null?'<br>'+(meta.read||0)+' comments read, '+meta.opened+' activities opened'+(meta.oldest?', back to '+escH(new Date(meta.oldest).toLocaleDateString(undefined,{day:'numeric',month:'short'})):'')+(meta.wanted&&meta.count<meta.wanted?(meta.stopped?'; stopped early':'; no more of yours found'):''):'')+'</small><button class="link small" data-act="style-clear">Clear</button></div><p>'+escH(prof)+'</p></div>':'')+
    '</div>';
}
// Settings › Posting assistant: how titles and descriptions are written for your own activities, and how stats go on a photo.
function postRulesHTML(){
  function box(k,def,title,help,act){ var rules=SET.settings[k]||'', changed=rules!==def;
    return '<div class="cfg'+(changed?' ch':'')+'"><div class="cfg-h"><b>'+title+'</b>'+(changed?'<button class="link small" data-act="'+act+'">Reset to default</button>':'')+'</div>'+
      '<small class="muted">'+help+'</small><textarea class="cfgsel rules" data-k="'+k+'" rows="8" maxlength="4000" aria-label="'+title+'">'+escH(rules)+'</textarea>'+
      '<small class="muted rcount">'+rulesCount(rules.length)+'</small></div>'; }
  return '<h3 class="sec">Posting assistant</h3>'+
    box('postRules',SET.defaultPostRules,'Titles and descriptions','For ✨ Title &amp; description on your own activities: tone, length, emojis, what to mention.','post-rules-reset')+
    box('overlayRules',SET.defaultOverlayRules,'Stats on a photo','For 📸 Stats on a photo: which numbers, where, which font and colours, route or not.','overlay-rules-reset');
}
// Settings › The day's story: your instructions, and one-tap lines that add or take away a tweak.
function storyRulesHTML(){
  var rules=SET.settings.storyRules||'', changed=rules!==SET.defaultStoryRules;
  return '<h3 class="sec">The day’s story</h3>'+
    '<div class="cfg'+(changed?' ch':'')+'"><div class="cfg-h"><b>Instructions for the day’s story</b>'+(changed?'<button class="link small" data-act="story-rules-reset">Reset to default</button>':'')+'</div>'+
      '<small class="muted">Tone, length and style of every 📖 story. They win over the app’s own defaults; it still never invents facts or mocks anyone.</small>'+
      '<textarea class="cfgsel rules" data-k="storyRules" rows="9" maxlength="4000" aria-label="Instructions for the day’s story">'+escH(rules)+'</textarea>'+
      '<small class="muted rcount">'+rulesCount(rules.length)+'</small>'+
      '<small class="muted sthint">Tap to add a line to the instructions, tap again to take it out:</small>'+
      '<div class="stchips" role="group" aria-label="Quick tweaks">'+(SET.storyTweaks||[]).map(function(t){ var on=rules.indexOf(t.line)>=0;
        return '<button class="stchip'+(on?' on':'')+'" data-act="story-tweak" data-tw="'+escH(t.key)+'" aria-pressed="'+on+'">'+escH(t.label)+'</button>'; }).join('')+'</div></div>';
}
// Settings blueprint 1.1.0: each section's rows in one card (.grp), built right after every render.
// A heading's explanation (p.hint right under it) and the changed-count footer (.cfg-foot) stay outside.
function cardSections(body) {
  if (!body) return;
  var inSec = false, grp = null, kids = Array.prototype.slice.call(body.children);
  kids.forEach(function (n) {
    var c = n.classList;
    if (n.tagName === "H3" && c.contains("sec")) { inSec = true; grp = null; return; }
    if (!inSec || c.contains("grp") || c.contains("cfg-foot")) { grp = null; return; }
    if (!grp && n.tagName === "P" && c.contains("hint")) return;
    if (!grp) { grp = document.createElement("div"); grp.className = "grp"; body.insertBefore(grp, n); }
    grp.appendChild(n);
  });
}
function renderCfg(){
  var el=cfgSheet(), keep=el.scrollTop;
  el.classList.toggle('open',cfgOpen); document.body.style.overflow=cfgOpen?'hidden':'';
  if(!cfgOpen||!SET) return;
  var changed=Object.keys(SET.cfg).filter(cfgChanged).length;
  el.innerHTML='<div class="sh-head"><h2>Settings</h2><button class="link" data-act="cfgclose">Done</button></div><div class="sh-body">'+
    '<p class="hint">Changes apply right away and are kept on this iPhone.</p>'+
    '<h3 class="sec">Appearance</h3>'+lookHTML()+
    '<h3 class="sec">Digest</h3>'+
      swRow('enrich','Load extra details','Heart rate, PRs, start times, route maps')+
      swRow('widgetNames','Names on the widget','First names of people waiting for your kudos')+
    '<h3 class="sec">AI comments</h3>'+
      '<div class="srow"><div class="grow"><b>Keys, models and token usage</b><small id="s-aistatus">'+(SET.hasKey?escH(SET.aiStatus):'Add a Claude or OpenAI key for ✨ comment ideas')+'</small></div><button class="sm" data-act="ai-open">AI settings</button></div>'+
      pickRow('aiMode','Default mood',SET.modes.map(function(m){ return [m.key,m.label]; }))+
      pickRow('aiLang','Language',SET.langs.map(function(l){ return [l[1],l[1]==='Auto'?'Same as the activity title':l[1]]; }))+
      pickRow('storyLang','Language of the day’s story',[['','Same as comments']].concat(SET.langs.map(function(l){ return [l[1],l[1]==='Auto'?'Same as most activity titles':l[1]]; })))+
    writingHTML()+
    peopleHTML()+
    storyRulesHTML()+
    postRulesHTML()+
    (SET.usageAvailable?'<h3 class="sec">Privacy</h3>'+
      swRow('shareUsage','Share anonymous usage','Counts like app opens, kudos given and AI features used, with a random install ID. Never names, comments, photos or your Strava account. Off removes the ID.')+
      '<div class="srow"><div class="grow"><b>Test the connection</b><small id="usagemsg" class="muted" aria-live="polite">'+escH(SET.usageStatus||'Sends one test event now and shows PostHog’s answer.')+'</small></div><button class="sm" data-act="usage-test">Send test</button></div>':'')+
    '<h3 class="sec">Updates</h3>'+
      (SET.nativeShell
        ? '<div class="srow"><div class="grow"><b>Updates</b><small class="muted">You have Daily Digest '+escH(SET.version)+'. New versions come through the App Store (or TestFlight).</small></div></div>'
        : swRow('checkUpdates','Offer new versions','You have Daily Digest '+escH(SET.version)+'. “Later” waits two days.')+
      '<div class="srow"><div class="grow"><b>Check for updates now</b><small id="updmsg" class="muted" aria-live="polite"></small></div><button class="sm" data-act="updcheck">Check</button></div>')+
      '<div class="srow"><div class="grow"><b>Start-up log</b><small class="muted">What happened the last times Daily Digest opened</small></div><button class="sm" data-act="startlog">Show</button></div>'+
      '<pre id="startlog" class="startlog" hidden></pre>'+
    SET.cfgSchema.filter(function(sec){ return sec.title!=='Comments'; }).map(function(sec){ return '<h3 class="sec">'+escH(sec.title)+'</h3>'+sec.items.map(fieldHTML).join('')+(sec.title==='Account'?cookieRow()+logoutRow():''); }).join('')+
    '<div class="cfg-foot"><span class="note">'+(changed?changed+' setting'+(changed===1?'':'s')+' changed':'All settings are at their original values')+'</span>'+
      (changed?'<button class="sm danger '+(cfgArmed?'armed':'')+'" data-act="cfgall">'+(cfgArmed?'Confirm reset':'Reset all')+'</button>':'')+'</div>'+
    builtWithHTML()+'</div>';
  cardSections(el.querySelector(".sh-body"));   // Settings 1.1.0: one card per section
  el.scrollTop=keep;   // re-renders must not jump back to the top
}
function setState(ok,msg){ if(!ok){ toast(msg||'Could not save'); } else { try{ SET=JSON.parse(msg); }catch(e){} } renderCfg(); }
function openSettings(){
  if(cfgOpen) return;
  send('settings-get',{},function(ok,msg){ if(!ok){ toast('Settings could not be loaded'); return; } cfgOpen=true; setState(ok,msg); cfgSheet().scrollTop=0; });
}
function closeSettings(){ bpOpen=null; renderBp(); cfgOpen=false; cfgArmed=false; renderCfg(); send('settings-done',{}); }
function cfgAction(t,act){
  var v=t.dataset.v, k=t.dataset.k;
  if(act==='look'){ var val=k==='textSize'?+v:v; LOOK[k]=val; applyLook(); renderCfg(); send('set',{k:k,v:val},setState); return; }
  if(act==='toggle'){ SET.settings[v]=!SET.settings[v]; renderCfg(); send('set',{k:v,v:SET.settings[v]},setState); return; }
  if(act==='cfgreset'){ send('cfg',{k:k,reset:1},setState); return; }
  if(act==='cfgstep'){ var d=cfgItem(k), step=d.step||1; SET.cfg[k]=Number(Math.min(d.max,Math.max(d.min,Number(SET.cfg[k])+step*(+v))).toFixed(2)); renderCfg(); send('cfg',{k:k,v:SET.cfg[k]},setState); return; }
  if(act==='cfgall'){ if(cfgArmed){ cfgArmed=false; send('cfg',{k:'*'},setState); } else { cfgArmed=true; renderCfg(); setTimeout(function(){ if(cfgArmed){ cfgArmed=false; renderCfg(); } },3500); } return; }
  if(act==='updcheck'){ var um=document.getElementById('updmsg'); t.disabled=true; if(um) um.textContent='Checking…';
    send('update-check',{},function(ok,res){ t.disabled=false; if(um) um.textContent=res||''; if(/available/.test(res||'')) closeSettings(); }); return; }
  if(act==='bpabout'){ bpOpen=v; renderBp(); return; }
  if(act==='usage-test'){ var um=document.getElementById('usagemsg'); if(um) um.textContent='Sending…'; t.disabled=true; send('usage-test',{},function(ok,msg){ t.disabled=false; var m=document.getElementById('usagemsg'); if(m) m.textContent=(ok?'✓ ':'✗ ')+msg; }); return; }
  if(act==='startlog'){   // safe-startup: the last 40 lines of the start-up log
    var pre=document.getElementById('startlog');
    if(!pre.hidden){ pre.hidden=true; t.textContent='Show'; return; }
    send('startlog',{},function(ok,txt){ pre.textContent=txt||'Nothing logged yet.'; pre.hidden=false; t.textContent='Hide'; });
    return;
  }
  if(act==='rules-reset'){ send('set',{k:'commentRules',v:SET.defaultRules},setState); return; }
  if(act==='cookie-paste'||act==='cookie-remove'){
    if(act==='cookie-remove'&&!t.classList.contains('armed')){ t.classList.add('armed'); t.textContent='Confirm'; setTimeout(function(){ if(t.isConnected){ t.classList.remove('armed'); t.textContent='Remove'; } },3500); return; }
    t.disabled=true;
    send(act==='cookie-paste'?'login-cookie':'login-cookie-remove',{},function(ok,res){ var d={}; try{ d=JSON.parse(res); }catch(e){} if(d.state) SET=d.state; renderCfg(); if(d.msg) toast(d.msg); });
    return;
  }
  if(act==='logout'){   // two taps, like 👍 All: the first arms it
    if(!t.classList.contains('armed')){ t.classList.add('armed'); t.textContent='Log out?'; setTimeout(function(){ if(t.isConnected&&!t.disabled){ t.classList.remove('armed'); t.textContent='Log out'; } },4000); return; }
    t.disabled=true; t.textContent='Logging out…'; var lm=document.getElementById('logoutmsg'); if(lm) lm.textContent='Signing out on strava.com…';
    send('logout',{}); return;
  }
  if(act==='story-rules-reset'){ send('set',{k:'storyRules',v:SET.defaultStoryRules},setState); return; }
  if(act==='post-rules-reset'){ send('set',{k:'postRules',v:SET.defaultPostRules},setState); return; }
  if(act==='overlay-rules-reset'){ send('set',{k:'overlayRules',v:SET.defaultOverlayRules},setState); return; }
  if(act==='story-tweak'){
    var tw=(SET.storyTweaks||[]).filter(function(x){ return x.key===t.dataset.tw; })[0], ta=document.querySelector('#cfgsheet textarea[data-k="storyRules"]'); if(!tw||!ta) return;
    var lines=ta.value.split(String.fromCharCode(10)), has=lines.indexOf(tw.line)>=0;
    lines=lines.filter(function(l){ if(l===tw.line) return false; if(!has&&tw.not){ var o=(SET.storyTweaks||[]).filter(function(x){ return x.key===tw.not; })[0]; if(o&&l===o.line) return false; } return true; });
    lines=lines.filter(function(l,k){ return l.trim()||k===0||lines[k-1].trim(); });   // no double blank lines left behind
    while(lines.length&&!lines[lines.length-1].trim()) lines.pop();
    if(!has) lines.push((lines.length?String.fromCharCode(10):'')+tw.line);
    ta.value=lines.join(String.fromCharCode(10));
    send('set',{k:'storyRules',v:ta.value},setState);
    return;
  }
  if(act==='style-clear'){ STYLEMSG=''; send('style-clear',{},setState); return; }
  if(act==='style-stop'){ styleStop(); return; }
  if(act==='style-learn'){ startStyle(); return; }
}
function styleStop(){
  if(!STYLE||STYLE.stopping) return;
  STYLE.stopping=true; STYLE.text='Stopping: learning from what was found so far…'; spButtons(); spPaint(); if(cfgOpen) renderCfg();
  send('style-stop',{});
}
function cookieRow(){
  var c=SET.loginCookie||{};
  return '<div class="srow ckrow"><div class="grow"><b>Keep me logged in <span class="cktag">Experimental</span></b><small id="cookiemsg" class="muted" aria-live="polite">'+
    (c.saved?escH(c.text):'iOS ends your Strava login when it closes Scriptable. With Strava’s login cookie, copied once from a computer, Daily Digest can bring it back.')+'</small></div>'+
    '<div class="ckbtns"><button class="sm" data-act="cookie-paste">'+(c.saved?'Replace':'Paste cookie')+'</button>'+(c.saved?'<button class="sm danger" data-act="cookie-remove">Remove</button>':'')+'</div>'+
    (c.saved&&!c.bad?'':'<details class="ckhow"><summary>How to copy it</summary><ol><li>On a computer, open a private window and log in to strava.com.</li><li>Open the developer tools: Application › Cookies in Chrome and Edge, Storage › Cookies in Safari and Firefox.</li><li>Copy the value of <b>_strava4_session</b>.</li><li>Close the window without logging out: logging out there ends it here too.</li><li>Paste it here. Anyone with this cookie can use your Strava account, so don’t send it in a message.</li></ol></details>')+'</div>';
}
function logoutRow(){
  return '<div class="srow"><div class="grow"><b>Log out of Strava</b><small id="logoutmsg" class="muted" aria-live="polite">Signs Daily Digest out of strava.com and forgets the account and its saved cookie. Your settings, AI keys, instructions and learned style stay.</small></div><button class="sm danger" data-act="logout">Log out</button></div>';
}
function rulesCount(n){ return n.toLocaleString()+' of 4,000 characters'+(n>=4000?' (full)':''); }
document.addEventListener('input',function(e){
  var el=e.target; if(!el.classList||!el.classList.contains('rules')) return;
  var c=el.parentNode.querySelector('.rcount'); if(c) c.textContent=rulesCount(el.value.length);
});
// Typed and picked values arrive through "change".
document.addEventListener('change',function(e){
  var el=e.target; if(!el.closest||!el.closest('#cfgsheet')) return;
  if(el.id==='peopleadd'){ if(el.value) personOpen(el.value); el.value=''; return; }
  if(el.classList.contains('cfgin')) send('cfg',{k:el.dataset.k,v:el.value},setState);
  if(el.classList.contains('cfgsel')) send('set',{k:el.dataset.k,v:el.value},setState);
});
applyLook();
// ── AI settings sheet (app-blueprints · ai-configuration) ──
// Opened with window.__aiOpen(); the Scriptable side pushes state with window.__aiState(state).
var AIS=null, aiIsOpen=false, aiArmed=null, aiLoading={};
var AI_PN={ anthropic:'Claude', openai:'OpenAI' };
var AI_FEAT={"comments": "Comment ideas", "emoji": "Emoji comments", "story": "Day’s story", "comic": "Comics", "post": "Titles & descriptions", "overlay": "Photo stats", "style": "Style learning", "test": "Connection tests", "other": "Other"};
var AI_JOBS=[];
function aiSend(act,data){ send(act,data); }
function aiEsc(t){ var d=document.createElement('div'); d.textContent=String(t==null?'':t); return d.innerHTML; }
function aiFmtN(n){ return n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1)+'k':String(n); }
function aiRel(t){ var s=Math.max(0,Math.round((Date.now()-t)/1000)); if(s<60) return 'just now'; if(s<3600) return Math.round(s/60)+' min ago'; if(s<86400) return Math.round(s/3600)+' h ago'; return Math.round(s/86400)+' d ago'; }
function aiDayStr(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function aiArm(k){ aiArmed=k; renderAI(); setTimeout(function(){ if(aiArmed===k){ aiArmed=null; renderAI(); } },3500); }
function aiSheet(){
  var el=document.getElementById('aisheet');
  if(!el){
    el=document.createElement('div'); el.id='aisheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','AI settings');
    document.body.appendChild(el);
    el.addEventListener('click',aiClick);
    el.addEventListener('change',function(e){ e.stopPropagation(); if(e.target.classList.contains('modelsel')) aiSend('aimodel',{p:e.target.getAttribute('data-p'),v:e.target.value}); });
  }
  return el;
}
window.__aiOpen=function(){ aiIsOpen=true; renderAI(); aiSend('aistate',{}); };
window.__aiState=function(s){ AIS=s; aiLoading={}; renderAI(); if(typeof window.__aiChanged==='function') window.__aiChanged(s); };
window.__aiToast=function(t){ if(!t) return; if(typeof toast==='function') toast(t); else alert(t); };
function aiUsageBlock(p,P){
  var days=[], now=new Date(), i;
  for(i=13;i>=0;i--){ var d=new Date(now); d.setDate(d.getDate()-i); days.push(aiDayStr(d)); }
  var tot=function(k){ var x=P.days[k]; return x?x.in+x.out:0; };
  var max=Math.max.apply(null,[1].concat(days.map(tot))), month=AIS.today.slice(0,7);
  var monthTot=Object.keys(P.days).filter(function(k){ return k.indexOf(month)===0; }).reduce(function(n,k){ return n+P.days[k].in+P.days[k].out; },0);
  var rows=function(obj,label){ return Object.keys(obj).sort(function(a,b){ return (obj[b].in+obj[b].out)-(obj[a].in+obj[a].out); }).map(function(k){ var x=obj[k];
    return '<tr><td>'+aiEsc(label(k))+'</td><td>'+x.calls+'</td><td>'+aiFmtN(x.in)+'</td><td>'+aiFmtN(x.out)+'</td></tr>'; }).join(''); };
  return '<div class="ucard"><div class="aic-h"><b>'+AI_PN[p]+'</b><span class="muted small">'+P.calls+' request'+(P.calls===1?'':'s')+'</span></div>'+
    '<div class="ustat"><div><b>'+aiFmtN(P.in+P.out)+'</b><small>total tokens</small></div><div><b>'+aiFmtN(P.in)+'</b><small>input</small></div><div><b>'+aiFmtN(P.out)+'</b><small>output</small></div></div>'+
    '<p class="note">Today '+aiFmtN(tot(AIS.today))+' tokens — this month '+aiFmtN(monthTot)+' tokens</p>'+
    '<div class="ubars" aria-label="Tokens per day, last 14 days">'+days.map(function(k){ var v=tot(k); return '<span style="height:'+Math.max(v?6:2,v/max*100)+'%" class="'+(v?'':'zero')+'" title="'+k+': '+v+' tokens"></span>'; }).join('')+'</div>'+
    '<div class="ubars-l"><span>2 weeks ago</span><span>Today</span></div>'+
    '<table class="utab"><tr><th>Feature</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.features,function(k){ return AI_FEAT[k]||k; })+'</table>'+
    '<table class="utab"><tr><th>Model</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.models,function(k){ return k; })+'</table></div>';
}
function renderAI(){
  var el=aiSheet(), keep=el.scrollTop;
  el.classList.toggle('open',aiIsOpen);
  if(!aiIsOpen) return;
  if(!AIS){ el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body"><p class="muted pad">Loading…</p></div>'; return; }
  var A=AIS;
  var card=function(p){
    var key=A.keys[p], ml=(A.models[p]||{}).list||[], cur=A.model[p];
    var opts=ml.some(function(m){ return m.id===cur; })?ml:[{id:cur,name:cur}].concat(ml);   // keep the chosen model visible
    return '<div class="aicard '+(A.provider===p?'active':'')+'">'+
      '<div class="aic-h"><b>'+AI_PN[p]+'</b>'+(A.provider===p?'<span class="badge-ai">In use</span>':key?'<button class="sm" data-aiact="aiprov" data-v="'+p+'">Use '+AI_PN[p]+'</button>':'')+'</div>'+
      '<div class="aic-row"><span class="lbl">API key</span>'+(key?'<code>'+aiEsc(key)+'</code>':'<span class="muted">Not set</span>')+'</div>'+
      '<div class="aic-btns"><button class="sm '+(key?'':'primary')+'" data-aiact="aikey" data-v="'+p+'">'+(key?'Change key':'Add key')+'</button>'+
        (key?'<button class="sm" data-aiact="aitest" data-v="'+p+'">Test connection</button><button class="sm danger '+(aiArmed==='rm'+p?'armed':'')+'" data-aiact="airm" data-v="'+p+'">'+(aiArmed==='rm'+p?'Confirm':'Remove')+'</button>':'')+'</div>'+
      '<label class="aic-row lbl" for="ms-'+p+'">Model</label>'+
      '<select id="ms-'+p+'" class="modelsel" data-p="'+p+'">'+opts.map(function(m){ return '<option value="'+aiEsc(m.id)+'" '+(m.id===cur?'selected':'')+'>'+aiEsc(m.name)+(m.name!==m.id?' — '+aiEsc(m.id):'')+'</option>'; }).join('')+'</select>'+
      '<div class="aic-btns"><button class="sm" data-aiact="aimodels" data-v="'+p+'" '+(key&&!aiLoading[p]?'':'disabled')+'>'+(aiLoading[p]?'Loading…':ml.length?'Refresh model list':'Load my models')+'</button>'+
        '<span class="note">'+(ml.length?ml.length+' models, updated '+aiRel(A.models[p].at):key?'Loads the models your key can use':'Add a key to load models')+'</span></div>'+
    '</div>';
  };
  var order=A.provider==='openai'?['openai','anthropic']:['anthropic','openai'];
  var used=Object.keys(A.usage.p).filter(function(p){ return A.usage.p[p].calls; });
  var jobs=AI_JOBS.length?AI_JOBS.map(function(j){
      return '<div class="srow"><div class="grow"><b>'+aiEsc(j.title)+'</b><small class="muted">'+aiEsc(j.text)+'</small></div>'+
        '<button class="switch '+(A.ai?'on':'')+'" data-aiact="aitoggle" aria-label="'+aiEsc(j.title)+'"></button></div>'; }).join('')
    :'<p class="muted pad">Nothing runs in the background: AI only runs when you tap ✨ Suggest.</p>';
  el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body">'+
    '<p class="hint">Keys stay in this iPhone’s Keychain. Only the provider marked “In use” is called.</p>'+
    order.map(card).join('')+
    '<h3 class="sec">What AI does</h3>'+jobs+
    '<h3 class="sec">Token usage</h3>'+
    (used.length?used.map(function(p){ return aiUsageBlock(p,A.usage.p[p]); }).join(''):'<p class="muted pad">No AI requests yet.</p>')+
    (used.length?'<div class="aic-btns"><span class="note">Counting since '+new Date(A.usage.since).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})+'</span>'+
      '<button class="sm danger '+(aiArmed==='reset'?'armed':'')+'" data-aiact="usagereset">'+(aiArmed==='reset'?'Confirm reset':'Reset counters')+'</button></div>':'')+
  '</div>';
  el.scrollTop=keep;   // re-renders must not jump the user back to the top
}
function aiClick(e){
  e.stopPropagation();   // the sheet's taps never reach the app's own click handler
  if(e.target.closest('select, option, input, textarea')) return;
  var t=e.target.closest('[data-aiact]'); if(!t||t.disabled) return;
  var act=t.getAttribute('data-aiact'), v=t.getAttribute('data-v');
  if(act==='aiclose'){ aiIsOpen=false; aiArmed=null; renderAI(); return; }
  if(act==='aikey'||act==='aitest'||act==='aiprov'||act==='aitoggle'){ if(act==='aitest') window.__aiToast('Testing '+AI_PN[v]+'…'); aiSend(act,{v:v}); return; }
  if(act==='aimodels'){ aiLoading[v]=1; renderAI(); aiSend('aimodels',{v:v}); return; }
  if(act==='airm'){ if(aiArmed==='rm'+v){ aiArmed=null; aiSend('airm',{v:v}); } else aiArm('rm'+v); return; }
  if(act==='usagereset'){ if(aiArmed==='reset'){ aiArmed=null; aiSend('usagereset',{}); } else aiArm('reset'); return; }
}
// Keys added or removed in AI settings show or hide the ✨ controls straight away.
window.__aiChanged=function(s){
  document.body.classList.toggle('nokey',!s.hasKey);
  var el=document.getElementById('s-aistatus'), P=s.usage.p[s.provider];
  if(el) el.textContent=s.hasKey?AI_PN[s.provider]+' — '+s.model[s.provider]+(P&&P.calls?' — '+aiFmtN(P.in+P.out)+' tokens used':''):'Add a Claude or OpenAI key for ✨ comment ideas';
};
// ── AI invitation (app-blueprints · ai-invitation) ── ES5, no backticks: this sits inside the page's template string.
// Never while the digest is reloading (a new page is on its way and would replace the card).
window.canInvite = function () { return !document.body.classList.contains("loading"); };
window.__aiInvite = function (c) {
  var tries = 0;
  (function wait() {
    // Never over the launch screen, another sheet, or a task the app says can't be interrupted.
    var busy = document.querySelector("#splash:not(.gone)") || document.getElementById("upd") || document.getElementById("aiinv") ||
      document.querySelector(".sheet.open, #cfgsheet.open, #aisheet.open") ||
      document.querySelector("#stylepop:not([hidden]), #csheet:not([hidden]), #msheet:not([hidden]), #det:not([hidden]), #sheet:not([hidden]), #lb:not([hidden]), #kov:not([hidden]), #sendov:not([hidden])") ||
      (window.canInvite && !window.canInvite());
    if (busy) { if (++tries < 40) setTimeout(wait, 500); return; }   // gives up after 20 s; it comes back another day
    setTimeout(function () { if (!document.getElementById("aiinv")) showInvite(c); }, 600);
  })();
};
function escI(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
function showInvite(c) {
  var el = document.createElement("div");
  el.id = "aiinv";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "aiinv-t");
  el.innerHTML = '<div class="aiinv-card">' +
    '<div class="aiinv-spark" aria-hidden="true">✦</div>' +
    '<h2 id="aiinv-t">' + escI(c.title) + '</h2>' +
    '<p class="aiinv-lead">Add an AI key and these switch on:</p>' +
    '<ul class="aiinv-perks">' + c.perks.slice(0, 3).map(function (p, i) {
      return '<li style="--i:' + i + '"><span class="aiinv-ico" aria-hidden="true">' + escI(p.icon) + '</span>' + escI(p.text) + '</li>';
    }).join("") + '</ul>' +
    '<ol class="aiinv-steps"><li>Get a key from Claude or OpenAI</li><li>Paste it in AI settings</li><li>That’s it: these turn on at once</li></ol>' +
    '<button class="aiinv-go" data-inv="open">Turn on AI</button>' +
    '<div class="aiinv-row"><button class="aiinv-later" data-inv="later">Later</button>' +
    '<button class="aiinv-never" data-inv="never">Don’t remind me again</button></div></div>';
  el.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-inv]") : null;
    if (!b && e.target !== el) return;      // taps inside the card do nothing
    closeInvite(b ? b.dataset.inv : "later");   // a tap on the dimmed backdrop counts as Later
  });
  document.body.appendChild(el);
  send("aiinvite", { v: "shown" });
  var go = el.querySelector(".aiinv-go"); if (go && go.focus) go.focus();
}
function closeInvite(what) {
  var el = document.getElementById("aiinv"); if (!el || el.classList.contains("out")) return;
  el.classList.add("out");
  setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  send("aiinvite", { v: what });
  if (what === "open") setTimeout(function () {
    window.__aiOpen();   // the same thing the Settings row's "ai-open" action does
    var n = 0;
    (function nudge() {   // this app's AI sheet draws its cards once its state arrives, so wait for Add key (at most 3 s)
      // The Add key of the provider in use: its card is the one marked .active (never "the first button", which
      // is the wrong provider in any app whose sheet doesn't put the provider in use first).
      var add = document.querySelector('#aisheet .aicard.active [data-aiact="aikey"]') || document.querySelector('#aisheet [data-aiact="aikey"]');
      if (!add) { if (++n < 20) setTimeout(nudge, 150); return; }
      add.classList.add("aiinv-nudge"); if (add.scrollIntoView) add.scrollIntoView({ block: "center" }); setTimeout(function () { add.classList.remove("aiinv-nudge"); }, 2600);
    })();
  }, 280);
}
// ── 🔔 notifications ──
var NOTES=null, NFILT='all', NKINDS=[['all','All',''],['kudos','Kudos','👍'],['comments','Comments','💬'],['likes','Likes','❤️'],['follows','Followers','👥'],['other','Other','✨']];
window.__bell=function(n){ var b=document.getElementById('belln'); if(!b) return; b.textContent=n>99?'99+':n; b.hidden=!n; b.parentNode.setAttribute('aria-label','Notifications'+(n?', '+n+' new':'')); };
function notesOpen(){
  var ov=document.getElementById('nsheet');
  if(!ov){ ov=document.createElement('div'); ov.id='nsheet'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Notifications');
    ov.innerHTML='<div class="msp"><div class="msgrab"></div><div class="msh"><div class="mtt"><b>Notifications</b><small id="nsub"></small></div><button class="mbtn" data-act="notes-close" aria-label="Close">✕</button></div><div class="msb"></div></div>';
    ov.addEventListener('click',function(e){ if(e.target===ov) notesClose(); }); document.body.appendChild(ov); }
  NFILT='all'; ov.hidden=false; document.body.style.overflow='hidden'; notesLoad();
}
function notesUp(){ var ov=document.getElementById('nsheet'); return !!ov&&!ov.hidden; }   // a sheet opened from it goes back to it
function notesClose(){ var ov=document.getElementById('nsheet'); if(ov) ov.hidden=true; document.body.style.overflow=''; }
function notesLoad(){
  var N=NOTES={busy:true,items:[],err:''}; notesRender(true);
  send('notes',{},function(ok,msg){
    if(NOTES!==N) return; var d={}; try{ d=JSON.parse(msg); }catch(e){}
    N.busy=false; N.items=d.items||[]; N.err=ok?'':(d.why||'unknown error'); notesRender(true);
  });
}
function noteDay(n){
  if(!n.at) return n.when&&!n.near?n.when:'Earlier';
  var a=new Date(), b=new Date(n.at), c=new Date(n.at); a.setHours(0,0,0,0); c.setHours(0,0,0,0); var d=Math.round((a-c)/864e5);
  return d<=0?'Today':d===1?'Yesterday':b.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
}
function noteWhen(n){ if(!n.at) return n.when||''; var d=new Date(n.at); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function notesRender(top){
  var ov=document.getElementById('nsheet'), N=NOTES; if(!ov||!N) return;
  var b=ov.querySelector('.msb'), fresh=N.items.filter(function(n){ return n.unread; }).length, count={};
  N.items.forEach(function(n){ count[n.kind]=(count[n.kind]||0)+1; });
  if(NFILT!=='all'&&!count[NFILT]) NFILT='all';
  document.getElementById('nsub').textContent=N.busy?'Asking Strava…':N.err?'Not up to date':fresh?fresh+' new':'You’re all caught up';
  var h='';
  if(N.busy) h='<p class="mnote">Loading your notifications…</p>';
  else{
    if(N.err) h+='<div class="mbox" id="nerr"><p>Strava didn’t send your notifications ('+escH(N.err)+').'+(N.items.length?' These are the ones kept from before.':'')+'</p><button class="sm" data-act="notes-retry">Try again</button></div>';
    if(N.items.length) h+='<div class="nfil" role="group" aria-label="Show">'+NKINDS.filter(function(k){ return k[0]==='all'||count[k[0]]; }).map(function(k){ return '<button data-act="notes-filter" data-v="'+k[0]+'" class="'+(NFILT===k[0]?'on':'')+'" aria-pressed="'+(NFILT===k[0])+'">'+(k[2]?k[2]+' ':'')+k[1]+' '+(k[0]==='all'?N.items.length:count[k[0]])+'</button>'; }).join('')+'</div>';
    else if(!N.err) h+='<p class="mnote">No notifications yet.</p>';
    var day='';
    N.items.forEach(function(n,i){
      if(NFILT!=='all'&&n.kind!==NFILT) return;
      var d=noteDay(n); if(d!==day){ day=d; h+='<h3 class="nday">'+escH(d)+'</h3>'; }
      var who=(n.parts.filter(function(p){ return p.b; })[0]||{}).t||'', ic=(NKINDS.filter(function(k){ return k[0]===n.kind; })[0]||[])[2]||'✨';
      h+='<button class="nrow" data-act="note-go" data-i="'+i+'"><span class="nav">'+avH({name:n.kind==='other'?'✨':who||'★',avatar:n.icon},42)+(n.kind==='other'&&!n.icon?'':'<i aria-hidden="true">'+ic+'</i>')+'</span><span class="ntx">'+
        n.parts.map(function(p){ return p.b?'<b>'+escH(p.t)+'</b>':escH(p.t); }).join('')+'</span><span class="ntm"><span>'+escH(noteWhen(n))+'</span>'+(n.unread?'<span class="ndot" role="img" aria-label="New"></span>':'')+'</span></button>';
    });
  }
  b.innerHTML=h; if(top) b.scrollTop=0;
}
// Your activity of these days, or a friend's on the page, opens here; anything else in Strava
function noteGo(n){
  var a=/^[/]activities[/]([0-9]+)/.exec(n.link||''), w=/^[/]athletes[/]([0-9]+)[/]?(?:$|[?#])/.exec(n.link||''), id=a&&CSS.escape(a[1]);
  if(a){
    var mine=document.querySelector('#mine [data-mine="'+id+'"]'); if(mine) return openMine(mine);
    if(document.querySelector('section.person .act[data-id="'+id+'"]')) return openDetail(a[1]);
    return send('activity',{id:a[1]});
  }
  if(w) return send('athlete',{id:w[1]});
  if(/^[/](?![/])/.test(n.link||'')) return send('open',{url:'https://www.strava.com'+n.link});
  toast('Strava gives no page for this one');
}
// ── your activities: kudos and comments, without leaving the digest ──
var MINE=null, MINEVIEW='main';
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
window.__patchMine=function(html){ var old=document.getElementById('mine'); if(!old) return; var t=document.createElement('template'); t.innerHTML=html.trim(); old.replaceWith(t.content.firstElementChild); };
function initialsOf(n){ return String(n||'?').split(' ').filter(Boolean).map(function(w){ return w.charAt(0); }).join('').slice(0,2).toUpperCase(); }
function avH(p,size){ return '<span class="mavw" style="width:'+size+'px;height:'+size+'px">'+escH(initialsOf(p.name))+(p.avatar?'<img src="'+escH(p.avatar)+'" alt="" onerror="this.remove()">':'')+'</span>'; }
function mineSheet(){
  var ov=document.getElementById('msheet');
  if(!ov){
    ov=document.createElement('div'); ov.id='msheet'; ov.hidden=true;
    ov.innerHTML='<div class="msp" role="dialog" aria-label="Your activity"><div class="msgrab"></div><div class="msh"></div><div class="msb"></div><div class="msf"><button class="ghost" data-act="mine-strava">Open in Strava</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',function(e){ if(e.target===ov) closeMine(); });
  }
  return ov;
}
function openMine(btn,view){   // view 'photo': the 📸 shortcut, straight to Photo with your stats in AI mode
  var ov=mineSheet(), id=btn.dataset.mine;
  MINE={ id:id, name:btn.dataset.name, emoji:btn.dataset.emoji, line:btn.dataset.line, kudos:+btn.dataset.kudos||0, commentCount:+btn.dataset.comments||0, kudoers:[], comments:[], loading:true, likeable:true };
  MINEVIEW=view||'main'; if(view==='photo'){ PHOTO=null; if(COMICDRAW) PHOTOMODE='ai'; }
  renderMine(); ov.hidden=false; document.body.style.overflow='hidden'; ov.querySelector('.msb').scrollTop=0;
  send('mine-open',{id:id},function(ok,msg){
    if(!MINE||MINE.id!==id) return;
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    if(ok&&d.ok){ d.loading=false; MINE=d; } else { MINE.loading=false; MINE.failed=true; }
    if(MINEVIEW==='photo'&&!PHOTO) return renderPhoto();   // the activity's own photos arrived: offer them
    if(MINEVIEW!=='main') return;
    renderMine();
  });
}
function closeMine(){ paKeep(); photoViewClose(); var ov=document.getElementById('msheet'); if(ov) ov.hidden=true; MINE=null; PHOTO=null; document.body.style.overflow=notesUp()?'hidden':''; }
function renderMine(){
  var ov=document.getElementById('msheet'); if(!ov||!MINE) return;
  if(MINEVIEW==='post') return renderPost();
  if(MINEVIEW==='photo') return renderPhoto();
  paFoot();
  var m=MINE, h=ov.querySelector('.msh'), b=ov.querySelector('.msb');
  if(MINEVIEW==='kudos'){
    h.innerHTML='<button class="mbtn" data-act="mine-back" aria-label="Back">‹</button><div class="mtt"><b>'+m.kudoers.length+' kudos</b><small>'+escH(m.name)+'</small></div>';
    b.innerHTML='<div>'+m.kudoers.map(function(p){
      var com=m.comments.some(function(c){ return (c.athleteId&&c.athleteId===p.id)||c.name===p.name; });
      return '<div class="mrow">'+avH(p,40)+'<span class="mname">'+escH(p.name)+'</span>'+(com?'<span class="mtag">💬 Commented</span>':'')+'</div>';
    }).join('')+'</div>';
    return;
  }
  h.innerHTML='<span class="mic" aria-hidden="true">'+escH(m.emoji||'')+'</span><div class="mtt"><b>'+escH(m.name)+'</b><small>'+escH(m.line||'')+'</small></div><button class="mbtn" data-act="mine-close" aria-label="Close">✕</button>';
  var html=paBlock()+'<div class="msec"><div class="msect">👍 <b>'+m.kudos+' kudos</b></div>';
  if(m.loading) html+='<div class="mbox muted">Loading who gave kudos…</div>';
  else if(m.kudoers.length){
    var names=m.kudoers.slice(0,2).map(function(p){ return '<b>'+escH(p.name)+'</b>'; }).join(', '), rest=m.kudos-Math.min(2,m.kudoers.length);
    html+='<button class="mbox" data-act="mine-all"><span class="mstack">'+m.kudoers.slice(0,5).map(function(p){ return avH(p,30); }).join('')+'</span><span class="mkt">'+names+(rest>0?' and '+rest+' other'+(rest>1?'s':''):'')+'</span><span class="mall">See all</span></button>';
  } else html+='<div class="mbox muted">'+(m.kudos?'Strava didn’t share who gave kudos here. Open the activity in Strava to see them.':'No kudos yet.')+'</div>';
  html+='</div><div class="msec"><div class="msect">💬 <b>'+m.commentCount+' comment'+(m.commentCount===1?'':'s')+'</b></div>';
  if(m.loading) html+='<div class="mbox muted">Loading comments…</div>';
  else if(m.comments.length) html+=m.comments.map(function(c,i){
    return '<div class="mcom">'+avH(c,36)+'<div class="mctx"><b>'+escH(c.name)+'</b><small>'+escH(c.ago||'')+'</small><p>'+escH(c.text)+'</p></div>'+
      '<button class="mheart'+(c.liked?' on':'')+'" data-clike="'+i+'"'+(m.likeable?'':' disabled')+' aria-pressed="'+(c.liked?'true':'false')+'" aria-label="'+(c.liked?'Unlike':'Like')+' comment by '+escH(c.name)+'">'+HEART+'<span>'+(c.likes||0)+'</span></button></div>';
  }).join('');
  else html+='<div class="mbox muted">'+(m.commentCount?'Strava didn’t share the comments here. Open the activity in Strava to read them.':'No comments yet.')+'</div>';
  html+='</div>';
  if(m.failed) html+='<p class="mnote">Couldn’t load the details from Strava. Pull to refresh, then try again.</p>';
  b.innerHTML=html;
}
function likeMine(btn){
  var c=MINE&&MINE.comments[+btn.dataset.clike]; if(!c||btn.disabled||c.busy) return;
  var on=!c.liked; c.liked=on; c.likes=Math.max(0,(c.likes||0)+(on?1:-1)); c.busy=true; renderMine();
  send('comment-like',{aid:MINE.id,cid:c.id||'',text:c.text,on:on?'1':'0'},function(ok,msg){
    c.busy=false;
    if(!ok){
      c.liked=!on; c.likes=Math.max(0,(c.likes||0)+(on?-1:1));
      if(msg==='UNSUPPORTED'){ if(MINE) MINE.likeable=false; toast('Strava doesn’t offer liking comments here, so the hearts are read-only.'); }
      else toast(paused(msg)?msg:'Like not sent: '+(msg||'unknown error'));
    }
    renderMine();
  });
}
// ── ✍️ Posting assistant on your own activity: title and description ideas saved to Strava, and your stats on a photo ──
var POST=null, PHOTO=null;
function paBlock(){
  return '<div class="msec"><div class="msect">✍️ <b>Posting assistant</b></div><div class="pabtns">'+
    '<button class="pabtn" data-act="post-open"><span class="paic" aria-hidden="true">✨</span><b>Title &amp; description</b><small>From your stats, photos and Strava’s own insights</small><i aria-hidden="true">›</i></button>'+
    '<button class="pabtn" data-act="photo-open"><span class="paic" aria-hidden="true">📸</span><b>Photo with your stats</b><small>AI repaints your photo into a poster of the activity, or adds clean stats</small><i aria-hidden="true">›</i></button></div></div>';
}
function paFoot(){
  var f=document.querySelector('#msheet .msf'); if(!f) return;
  if(MINEVIEW==='post') f.innerHTML='<div class="pafoot"><button class="ghost" data-act="post-copy"'+(POST&&!POST.loading?'':' disabled')+'>Copy</button><button data-act="post-save"'+(POST&&!POST.loading&&!POST.saving?'':' disabled')+'>'+(POST&&POST.saving?'Saving…':'Save to Strava')+'</button></div>';
  else if(MINEVIEW==='photo'){ var pr=PHOTO&&PHOTO.res&&PHOTO.res[photoMode()]; f.innerHTML='<div class="pafoot"><button class="ghost" data-act="photo-other">Other photo</button><button data-act="photo-share"'+(pr&&pr.out&&!PHOTO.busy?'':' disabled')+'>Save or share</button></div>'; }
  else f.innerHTML='<button class="ghost" data-act="mine-strava">Open in Strava</button>';
}
function paHead(title){
  var h=document.querySelector('#msheet .msh');
  h.innerHTML='<button class="mbtn" data-act="mine-back" aria-label="Back">‹</button><div class="mtt"><b>'+title+'</b><small>'+escH(MINE.name||'')+'</small></div><button class="mbtn" data-act="mine-close" aria-label="Close">✕</button>';
}
function paKeep(){
  var t=document.getElementById('patitle'), d=document.getElementById('padesc'), w=document.getElementById('patweak');
  if(POST){ if(t) POST.title=t.value; if(d) POST.desc=d.value; if(w) POST.tweak=w.value; }
  var pw=document.getElementById('phtweak'); if(PHOTO&&pw){ PHOTO.tw=PHOTO.tw||{}; PHOTO.tw[photoMode()]=pw.value; }   // your wishes, kept per mode
}
function renderPost(){
  var b=document.querySelector('#msheet .msb'); paHead('Title &amp; description'); paFoot();
  var P=POST, html='';
  if(P.loading) html+='<div class="paload"><span class="paspin" aria-hidden="true"></span><div><b>Reading your activity…</b><small>Stats, splits, weather, photos and Strava’s own insights, then writing as you</small></div></div>';
  if(P.needKey) html+='<p class="mnote">Title and description ideas need an AI key: Settings › AI.</p>';
  if(P.err) html+='<p class="mnote">'+escH(P.err)+'</p>';
  if(P.copied) html+='<div class="mbox pawarn"><span>Strava didn’t take the change from here, so it’s <b>copied</b>. Open the activity in Strava, tap Edit and paste.</span><button class="sm" data-act="mine-strava">Open</button></div>';
  if(P.insights&&P.insights.length) html+='<div class="painsight"><small>✦ Strava’s insight</small><p>'+escH(P.insights.slice(0,2).join(' '))+'</p></div>';
  if(!P.loading&&(P.titles||P.name!=null)){
    html+='<div><div class="msect">🏷 <b>Title</b></div><input id="patitle" class="pain" maxlength="255" value="'+escH(P.title||'')+'" aria-label="Title">'+
      '<div class="pachips">'+(P.titles||[]).map(function(t,i){ return '<button class="stchip'+(t===P.title?' on':'')+'" data-ptitle="'+i+'">'+escH(t)+'</button>'; }).join('')+'</div></div>';
    html+='<div><div class="msect">📝 <b>Description</b></div><textarea id="padesc" class="pain" rows="5" maxlength="5000" aria-label="Description">'+escH(P.desc||'')+'</textarea>'+
      (P.descriptions||[]).map(function(d,i){ return '<button class="padopt'+(d===P.desc?' on':'')+'" data-pdesc="'+i+'">'+escH(d)+'</button>'; }).join('')+'</div>';
    html+='<div class="patw"><input id="patweak" class="pain" maxlength="300" placeholder="Something different? e.g. funnier, mention the sunset" value="'+escH(P.tweak||'')+'" aria-label="What to change"><button class="sm" data-act="post-again"'+(P.loading?' disabled':'')+'>🔁 New ideas</button></div>';
    if(P.name!=null) html+='<p class="mnote">Now on Strava: <b>'+escH(P.name||'(no title)')+'</b>'+(P.description?'<br>'+escH(P.description.slice(0,240))+(P.description.length>240?'…':''):'')+'</p>';
    if(P.by) html+='<p class="mnote">Ideas by '+escH(P.by)+(P.photos?', '+P.photos+' photo'+(P.photos>1?'s':'')+' looked at':'')+'.</p>';
  }
  b.innerHTML=html;
}
function postIdeas(){
  paKeep(); var id=MINE.id, prev=POST&&POST.id===id?POST:null;
  POST={id:id,loading:true,title:prev?prev.title:'',desc:prev?prev.desc:'',tweak:prev?prev.tweak:'',insights:prev?prev.insights:null};
  renderPost();
  send('post-ideas',{id:id,lang:aiLang||'',tweak:POST.tweak||''},function(ok,msg){
    if(!POST||POST.id!==id) return;
    POST.loading=false;
    if(msg==='NEED_KEY') POST.needKey=true;
    else if(!ok) POST.err=msg||'No ideas came back. Try again.';
    else { var d={}; try{ d=JSON.parse(msg); }catch(e){}
      POST.titles=d.titles||[]; POST.descriptions=d.descriptions||[]; POST.name=d.name||''; POST.description=d.description||''; POST.insights=d.insights||[]; POST.by=d.by; POST.photos=d.photos||0;
      POST.title=POST.titles[0]||POST.title||POST.name; POST.desc=POST.descriptions[0]||POST.desc||POST.description; }
    if(MINEVIEW==='post') renderPost();
  });
}
function postSave(){
  paKeep(); if(!POST||POST.saving) return;
  if(!String(POST.title||'').trim()) return toast('Add a title first');
  POST.saving=true; POST.copied=false; paFoot();
  var id=POST.id;
  send('post-save',{id:id,name:POST.title,desc:POST.desc||''},function(ok,msg){
    if(!POST||POST.id!==id) return; POST.saving=false;
    if(ok){ POST.name=POST.title; POST.description=POST.desc; if(MINE&&MINE.id===id) MINE.name=POST.title; toast('Saved to Strava ✓'); }
    else if(msg==='COPIED') POST.copied=true;
    else toast('Not saved: '+(msg||'unknown error'));
    if(MINEVIEW==='post') renderPost();
  });
}
// 🎨 AI redesign (the image model repaints the whole photo from your instructions and every number) or 📊 Clean stats (drawn here)
var PHOTOMODE='';
// a picked photo waits in 🎨 AI redesign until you tap Redesign my photo, so you can write your wishes first
function photoMode(){ return PHOTOMODE||(COMICDRAW?'ai':'clean'); }
function paModes(){
  var m=photoMode();
  return '<div class="pamode" role="group" aria-label="How to decorate the photo">'+
    '<button data-act="photo-mode" data-mode="ai" class="'+(m==='ai'?'on':'')+'"'+(COMICDRAW?'':' disabled')+' aria-pressed="'+(m==='ai')+'">🎨 AI redesign</button>'+
    '<button data-act="photo-mode" data-mode="clean" class="'+(m==='clean'?'on':'')+'" aria-pressed="'+(m==='clean')+'">📊 Clean stats</button></div>'+
    '<p class="mnote">'+(m==='ai'?'The whole photo is repainted into a poster of the activity, with every number worth showing, the way your instructions say. About a minute.':(COMICDRAW?'Your numbers drawn on the photo as it is, placed and styled by your instructions.':'Your numbers drawn on the photo as it is. 🎨 AI redesign needs an OpenAI key: Settings › AI.'))+'</p>';
}
function photoRun(){ return photoMode()==='ai'?photoRedraw():photoDesign(); }
// Before and after: the original on the left, the result on the right, each whole (no cropping), the photo's own shape
function paCompare(P,r,ai){
  var ar=P.im&&P.im.naturalWidth?(P.im.naturalWidth+' / '+P.im.naturalHeight):'2 / 3';
  function cell(which,src,label){ return '<button class="pacell'+(which==='out'?' res':'')+'" data-act="photo-view" data-which="'+which+'" aria-label="'+label+', full screen"><span class="pabox" style="aspect-ratio:'+ar+'"><img src="'+src+'" alt="'+label+'"></span><b>'+label+'</b><i aria-hidden="true">⤢</i></button>'; }
  return '<div class="pacmp">'+cell('orig',P.src,'Original')+cell('out',r.out,ai?'Redesigned':'With stats')+'</div><p class="mnote pahint">Tap a picture to see it full screen.</p>';
}
// Full screen: the whole picture fitted to the screen, Original and Result one tap apart (tap the picture to flip)
function photoView(which){
  var P=PHOTO; if(!P||!P.src) return; var r=P.res&&P.res[photoMode()], has=!!(r&&r.out);
  if(which==='out'&&!has) which='orig';
  var ov=document.getElementById('paview');
  if(!ov){ ov=document.createElement('div'); ov.id='paview'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); document.body.appendChild(ov); }
  ov.dataset.which=which;
  ov.innerHTML='<div class="pvtop"><button class="mbtn" data-act="photo-view-close" aria-label="Close">✕</button>'+
    (has?'<div class="pamode"><button data-act="photo-view" data-which="orig" class="'+(which==='orig'?'on':'')+'">Original</button><button data-act="photo-view" data-which="out" class="'+(which==='out'?'on':'')+'">'+(photoMode()==='ai'?'Redesigned':'With stats')+'</button></div>':'<b>Original</b>')+'<span class="pvsp"></span></div>'+
    '<button class="pvimg" data-act="photo-view" data-which="'+(has?(which==='out'?'orig':'out'):'orig')+'" aria-label="'+(has?'Show the other one':'Your photo')+'"><img src="'+(which==='out'?r.out:P.src)+'" alt="'+(which==='out'?'Result':'Original')+'"></button>'+
    (has?'<div class="pvbot"><small>Tap the picture to compare</small><button data-act="photo-share">Save or share</button></div>':'');
  ov.hidden=false;
}
function photoViewClose(){ var ov=document.getElementById('paview'); if(ov){ ov.hidden=true; ov.innerHTML=''; } }
function photoStatsNote(by,stats){ return escH(by)+' · '+(stats||[]).map(function(s){ return escH(s.label); }).join(', '); }
function photoDesign(){
  paKeep(); var P=PHOTO; if(!P||!P.im) return;
  P.busy='Designing your stats…'; P.err=''; renderPhoto();
  send('post-design',{id:P.id,tweak:(P.tw||{}).clean||''},function(ok,msg){
    if(PHOTO!==P) return; P.busy='';
    if(!ok){ P.err=msg||'The design didn’t come back. Try again.'; return renderPhoto(); }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    var spec=d.spec||{};
    try{ P.res.clean={out:postCompose(P.im,spec,d.route||null),note:photoStatsNote(spec.by?'Designed by '+spec.by:'The standard design (add an AI key for designs that follow your instructions)',spec.stats)}; }
    catch(e){ P.err='Couldn’t draw the stats: '+(e&&e.message||e); }
    renderPhoto();
  });
}
var PA_IDEAS_CLEAN=[['↗️','Top right corner'],['🔢','One big hero number'],['🧮','Every stat in a grid'],['🤏','Minimal: just distance and pace'],['🗺','Add the route line'],['⬛','Dark panel behind the stats'],['🔠','Bigger text']];
var PA_IDEAS=[['📼','Retro 80s poster'],['🎞','Old film photo from the 1970s'],['🦸','Comic book hero'],['🖌','Watercolour painting'],['🌃','Neon night, synthwave'],['🏆','Epic movie poster'],['😂','Add a funny quote']];
function renderPhoto(){
  var b=document.querySelector('#msheet .msb'); paHead(photoMode()==='ai'?'Photo redesign':'Stats on a photo'); paFoot();
  var P=PHOTO||{}, r=P.res&&P.res[photoMode()], ai=photoMode()==='ai', html=P.busy&&P.studio?'':paModes();   // the studio gets the whole screen
  if(!P.src&&!P.busy){
    html+='<div class="pasrc"><button class="pabtn" data-act="photo-pick" data-src="library"><span class="paic">🖼</span><b>Photos</b></button><button class="pabtn" data-act="photo-pick" data-src="camera"><span class="paic">📷</span><b>Camera</b></button></div>';
    if((MINE.photos||[]).length) html+='<div class="msect">From this activity</div><div class="paths">'+MINE.photos.map(function(u,i){ return '<button data-act="photo-pick" data-src="activity" data-i="'+i+'" aria-label="Activity photo '+(i+1)+'"><img src="'+escH(u)+'" alt=""></button>'; }).join('')+'</div>';
  } else if(P.busy&&P.studio){
    html+=paStudioHTML(P);
  } else {
    if(r&&r.out&&!P.busy) html+=paCompare(P,r,ai);   // before and after, side by side, whole pictures; tap for full screen
    else html+='<div class="paprev'+(P.busy?' working':'')+(!P.busy?' small':'')+'">'+(P.src?'<button class="paview" data-act="photo-view" data-which="orig" aria-label="See the original full screen"><img src="'+P.src+'" alt="Your photo"></button>':'')+
      (P.busy?'<div class="pabusy"><span class="paspin"></span><b>'+escH(P.busy)+'</b></div>':'')+(!P.busy?'<span class="paorig">'+(P.list&&P.list.length>1?'Your '+P.list.length+' photos':'Original')+' · '+(ai?'not redesigned yet':'no stats yet')+'</span><span class="paexp" aria-hidden="true">⤢</span>':'')+'</div>';
    if(P.list&&P.list.length) html+=paStrip(P);   // up to 4 photos, one poster
    if(P.err) html+='<p class="mnote">'+escH(P.err)+'</p>';
    if(r&&r.note) html+='<p class="mnote">'+r.note+'</p>';
    if(P.src){   // both modes wait for your wishes and a tap; nothing is made until then
      var ideas=ai?PA_IDEAS:PA_IDEAS_CLEAN, tw=(P.tw||{})[photoMode()]||'';
      html+='<div class="paask"><div class="msect">'+(ai?'🎨':'📊')+' <b>'+(ai?'How should it look?':'How should the stats look?')+'</b></div>'+
        '<textarea id="phtweak" class="pain" rows="3" maxlength="300" placeholder="'+(ai?'Your wishes for this photo, e.g. a retro 1970s film photo with every stat and a funny quote.':'Your wishes for the stats, e.g. top right, one big distance, every stat in a grid.')+' Leave empty to use your instructions in Settings." aria-label="Your wishes for this photo">'+escH(tw)+'</textarea>'+
        '<button class="cpai pago" data-act="photo-again"'+(P.busy?' disabled':'')+'><span class="cpaiic" aria-hidden="true">'+(ai?'🎨':'📊')+'</span><span class="cpait"><b>'+(ai?(r?'Redesign again':'Redesign my photo'):(r?'Draw the stats again':'Draw my stats'))+'</b><small>'+(ai?'Repainted by AI with your wishes · about a minute':'On your photo as it is · a few seconds')+'</small></span><span class="cpaigo" aria-hidden="true">Go ›</span></button>'+
        '<small class="muted">Need ideas? Tap to add:</small><div class="pachips">'+ideas.map(function(x,i){ return '<button class="stchip" data-phidea="'+i+'">'+x[0]+' '+escH(x[1])+'</button>'; }).join('')+'</div></div>';
    }
  }
  b.innerHTML=html;
}
// One poster from up to 4 photos: the photos picked, and a collage of them (what Clean stats draws on, and the "original")
var PA_MAX=4;
function paCollage(list){
  var W=1080,H=1350,g=10,c=document.createElement('canvas'); c.width=W; c.height=H;
  var x=c.getContext('2d'); x.fillStyle='#111'; x.fillRect(0,0,W,H);
  var n=list.length, cells, tall=function(p){ return p.im.naturalHeight>p.im.naturalWidth; };
  if(n===2) cells=list.every(tall)?[[0,0,(W-g)/2,H],[(W+g)/2,0,(W-g)/2,H]]:[[0,0,W,(H-g)/2],[0,(H+g)/2,W,(H-g)/2]];
  else if(n===3){ var th=Math.round(H*0.58); cells=[[0,0,W,th],[0,th+g,(W-g)/2,H-th-g],[(W+g)/2,th+g,(W-g)/2,H-th-g]]; }
  else cells=[[0,0,(W-g)/2,(H-g)/2],[(W+g)/2,0,(W-g)/2,(H-g)/2],[0,(H+g)/2,(W-g)/2,(H-g)/2],[(W+g)/2,(H+g)/2,(W-g)/2,(H-g)/2]];
  list.slice(0,4).forEach(function(p,k){ var r=cells[k], iw=p.im.naturalWidth, ih=p.im.naturalHeight, s=Math.max(r[2]/iw,r[3]/ih), sw=r[2]/s, sh=r[3]/s;
    x.drawImage(p.im,(iw-sw)/2,(ih-sh)/2,sw,sh,r[0],r[1],r[2],r[3]); });   // each photo fills its panel, centred
  return c.toDataURL('image/jpeg',0.92);
}
function paBuild(P,after){
  P.res={}; P.err='';
  if(P.list.length===1){ P.src=P.list[0].src; P.im=P.list[0].im; window.__collageSmall=null; return after(); }
  var u=paCollage(P.list), im=new Image();
  im.onload=function(){
    P.src=u; P.im=im;
    var c=document.createElement('canvas'), k=640/Math.max(im.naturalWidth,im.naturalHeight); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); window.__collageSmall=c.toDataURL('image/jpeg',0.85).split(',')[1];   // what the AI looks at to place the stats
    after();
  };
  im.src=u;
}
function paStrip(P){
  var n=P.list.length;
  var h='<div class="palist"><div class="msect">🖼 <b>'+(n>1?'Your '+n+' photos, one poster':'More photos for one poster')+'</b> <small class="muted">'+n+' of '+PA_MAX+'</small></div><div class="pathumbs">'+
    P.list.map(function(p,k){ return '<span class="path"><img src="'+p.src+'" alt="Photo '+(k+1)+'"><button class="parm" data-act="photo-remove" data-i="'+k+'" aria-label="Remove photo '+(k+1)+'"'+(P.busy?' disabled':'')+'>✕</button></span>'; }).join('');
  if(n<PA_MAX&&!P.busy) h+='<button class="paadd" data-act="photo-pick" data-src="library" data-keep="1" aria-label="Add a photo from Photos"><b>＋</b><small>Photos</small></button>'+
    '<button class="paadd" data-act="photo-pick" data-src="camera" data-keep="1" aria-label="Add a photo from the camera"><b>＋</b><small>Camera</small></button>'+
    (MINE.photos||[]).map(function(u,i){ return '<button class="paadd pact" data-act="photo-pick" data-src="activity" data-i="'+i+'" data-keep="1" aria-label="Add activity photo '+(i+1)+'"><img src="'+escH(u)+'" alt=""><i>＋</i></button>'; }).join('');
  return h+'</div></div>';
}
function photoPick(src,i,keep){
  var id=MINE.id, P=keep&&PHOTO&&PHOTO.id===id&&PHOTO.list&&PHOTO.list.length?PHOTO:null;
  if(P){ if(P.busy||P.list.length>=PA_MAX) return; P.busy='Adding the photo…'; }
  else PHOTO=P={id:id,busy:'Opening the photo…',res:{},list:[]};
  renderPhoto();
  send('post-photo',{id:id,src:src,i:i||0,keep:P.list.length?'1':''},function(ok,msg){
    if(PHOTO!==P) return;
    if(!ok){ P.busy=''; if(!P.list.length) PHOTO=null; if(msg&&msg!=='CANCELLED') toast(msg); return renderPhoto(); }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    var im=new Image();
    im.onload=function(){ if(PHOTO!==P) return; P.list.push({src:d.img,im:im});
      paBuild(P,function(){ P.busy=''; renderPhoto(); var ta=document.getElementById('phtweak'); if(ta&&P.list.length===1) ta.scrollIntoView({block:'center',behavior:'smooth'}); }); };   // waits for your wishes and a tap, in both modes
    im.onerror=function(){ P.busy=''; if(!P.list.length) PHOTO=null; toast('Couldn’t open that photo'); renderPhoto(); };
    im.src=d.img;
  });
}
function photoRemove(k){
  var P=PHOTO; if(!P||P.busy||!P.list||!P.list[k]) return;
  P.list.splice(k,1); send('post-photo-remove',{id:P.id,i:k});
  if(!P.list.length){ PHOTO=null; return renderPhoto(); }
  paBuild(P,renderPhoto);
}
// ── The redesign studio: the photo goes through comic effects while the AI works, with a running commentary ──
var PA_FX=['sketch','sepia','pop','scan','glitch','halftone','neon','zoom'];
var PA_STAGES=[
  {k:'reading',t:'Reading the numbers',e:'🔎',lines:['Reading every number off your watch','Converting heartbeats into drama','Double-checking the kilometres, twice','Interviewing your splits']},
  {k:'directing',t:'Art direction',e:'🎬',lines:['The art director sips an espresso','Choosing between epic and very epic','Arguing about how much orange is too much','Finding your best side','Writing “dramatic clouds” on a napkin']},
  {k:'painting',t:'Painting',e:'🖌',lines:['Mixing pigments with a dash of lactic acid','Teaching the pixels to run negative splits','Sketching your outline, flattering angle only','Adding motion blur you definitely earned','Lettering {h} in heroic capitals','Polishing every one of your {d}','Rendering the sweat as glitter','Quietly removing the bit where you walked','Asking the clouds for a dramatic pose','Making the trees look like they were cheering']},
  {k:'done',t:'Varnish',e:'✨',lines:['Blowing on the paint to dry it']}
];
function paStageIdx(k){ for(var i=0;i<PA_STAGES.length;i++) if(PA_STAGES[i].k===k) return i; return 0; }
function paStudioHTML(P){
  var S=P.studio, si=paStageIdx(S.step);
  return '<div class="pastudio" data-fx="'+S.fx+'"><div class="pafxwrap"><img src="'+P.src+'" alt="Your photo, being repainted"><i class="pafx1"></i><i class="pafx2"></i><span class="pafxtag" id="pafxtag">'+escH(paFxName(S.fx))+'</span></div>'+
    '<div class="pacard"><div class="pasteps">'+PA_STAGES.slice(0,3).map(function(x,i){ return '<span class="'+(i<si?'done':i===si?'on':'')+'">'+(i<si?'✓':x.e)+' '+x.t+'</span>'; }).join('')+'</div>'+
    '<b class="paline" id="paline">'+escH(S.line||'')+'</b>'+
    '<div class="pabar"><i id="pabar" style="width:'+S.pct+'%"></i></div>'+
    '<small class="pameta" id="pameta">'+escH(paMeta(P))+'</small>'+
    (S.plan?'<div class="paplan"><small>The plan</small>'+(S.plan.headline?'<b>“'+escH(S.plan.headline)+'”</b>':'')+
      '<div class="paplst">'+(S.plan.stats||[]).map(function(s){ return '<span>'+escH(s.label)+' <b>'+escH(s.value)+'</b></span>'; }).join('')+'</div>'+
      (S.plan.style?'<p>'+escH(S.plan.style)+'…</p>':'')+'</div>':'')+
    '</div></div>';
}
function paFxName(fx){ return {sketch:'✏️ Pencil sketch',sepia:'🎞 Darkroom',pop:'💥 Pop art',scan:'📺 Scanning',glitch:'⚡ Glitch',halftone:'🗞 Halftone print',neon:'🌈 Neon',zoom:'🔍 Close-up'}[fx]||''; }
function paMeta(P){ var S=P.studio, s=Math.round((Date.now()-P.t0)/1000); return s+' s'+(S.model?' · '+S.model+(S.size?' at '+S.size:''):'')+(S.step==='painting'?' · usually about a minute':''); }
function paLine(P){
  var S=P.studio, st=PA_STAGES[paStageIdx(S.step)], l=st.lines[S.n++%st.lines.length];
  return l.replace('{h}',S.headline?'“'+S.headline+'”':'your headline').replace('{d}',S.dist||'kilometres');
}
function paTick(P){
  if(PHOTO!==P||!P.busy||!P.studio) return;
  var S=P.studio, t=(Date.now()-P.t0)/1000;
  if(S.step==='painting'){ var tp=(Date.now()-S.tPaint)/1000; S.pct=Math.min(96,30+66*(1-Math.exp(-tp/38))); }
  else if(S.step==='directing') S.pct=Math.min(28,S.pct+0.6); else S.pct=Math.min(12,S.pct+0.8);
  var bar=document.getElementById('pabar'); if(bar) bar.style.width=S.pct.toFixed(1)+'%';
  var mt=document.getElementById('pameta'); if(mt) mt.textContent=paMeta(P);
  if(t-S.lt>3.6){ S.lt=t; S.line=paLine(P); var el=document.getElementById('paline'); if(el){ el.classList.remove('in'); void el.offsetWidth; el.textContent=S.line; el.classList.add('in'); } }
  if(t-S.ft>4.2){ S.ft=t; S.fx=PA_FX[(PA_FX.indexOf(S.fx)+1)%PA_FX.length]; var st=document.querySelector('#msheet .pastudio'); if(st) st.dataset.fx=S.fx; var tg=document.getElementById('pafxtag'); if(tg) tg.textContent=paFxName(S.fx); }
}
function photoRedraw(){
  paKeep(); var P=PHOTO; if(!P||!P.im||P.busy) return;
  P.busy='studio'; P.err=''; P.t0=Date.now();
  P.studio={step:'reading',pct:2,n:0,lt:0,ft:0,fx:PA_FX[0],line:'',plan:null}; P.studio.line=paLine(P);
  renderPhoto(); var pb=document.querySelector('#msheet .msb'); if(pb) pb.scrollTop=0;
  clearInterval(P.tick); P.tick=setInterval(function(){ paTick(P); },250);
  window.__photoProgress=function(step,data){
    if(PHOTO!==P||!P.busy) return; var S=P.studio; data=data||{};
    if(step==='planned'){ S.plan=data; if(data.headline) S.headline=data.headline; S.pct=Math.max(S.pct,28); return renderPhoto(); }
    if(step==='painting'){ S.model=data.model||''; S.size=data.size||''; if(data.headline) S.headline=data.headline; S.dist=data.dist||''; S.tPaint=Date.now(); S.pct=Math.max(S.pct,30); }
    if(paStageIdx(step)>paStageIdx(S.step)){ S.step=step; S.n=0; S.line=paLine(P); S.lt=(Date.now()-P.t0)/1000; renderPhoto(); }
  };
  send('post-redraw',{id:P.id,tweak:(P.tw||{}).ai||''},function(ok,msg){
    window.__photoProgress=null;
    if(PHOTO!==P){ clearInterval(P.tick); return; }
    function finish(){ clearInterval(P.tick); P.busy=''; P.studio=null; renderPhoto(); }
    if(msg==='NEED_OPENAI'){ P.err='🎨 AI redesign needs an OpenAI key: Settings › AI.'; return finish(); }
    if(!ok){ P.err=msg||'The redesign didn’t come back. Try again.'; return finish(); }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    P.res.ai={out:d.img,note:photoStatsNote('Repainted by '+(d.model||'GPT Image')+(d.by?', art direction by '+d.by:''),d.stats)};
    var S=P.studio; S.step='done'; S.pct=100; S.line=paLine(P); renderPhoto();
    setTimeout(finish,900);
  });
}
function photoShare(){
  var r=PHOTO&&PHOTO.res&&PHOTO.res[photoMode()];
  if(!r||!r.out||PHOTO.busy) return;
  window.__postImg=r.out.split(',')[1];
  send('post-share',{id:PHOTO.id},function(ok,msg){ window.__postImg=null; if(!ok&&msg) toast(msg); });
}
var PA_FONTS={condensed:'"DIN Condensed","Avenir Next Condensed","Arial Narrow",Impact,sans-serif',sans:'"Avenir Next","Helvetica Neue",Arial,sans-serif',rounded:'"SF Pro Rounded","Arial Rounded MT Bold","Avenir Next",sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'Menlo,"Courier New",monospace',marker:'"Marker Felt","Chalkboard SE",cursive',futura:'Futura,"Avenir Next",sans-serif'};
function paRound(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
// Draws the design on the photo at full size: stats block (stack, row, grid or hero), an optional headline and the route line.
// Everything stays inside a 5% margin: rows wrap onto new lines, and the whole block shrinks until it fits the photo.
function postCompose(im,spec,route){
  var W=im.naturalWidth, H=im.naturalHeight, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  var c=cv.getContext('2d'); c.drawImage(im,0,0,W,H);
  var m=Math.round(Math.min(W,H)*0.05), u=Math.min(W,H)/1080*Math.max(0.6,Math.min(1.6,+spec.scale||1));
  var fam=PA_FONTS[spec.font]||PA_FONTS.condensed, wt=spec.weight==='black'?'900':spec.weight==='regular'?'500':'700', up=spec.uppercase!==false;
  var lay=spec.layout||'stack', txt=spec.text||'#ffffff', acc=spec.accent||'#fc4c02', stats=(spec.stats||[]).slice(0,12);
  var title=spec.title?String(spec.title):'', tt=up?title.toUpperCase():title, p=String(spec.position||'bottom-left');
  var al=p.indexOf('right')>=0?'right':(p.indexOf('left')>=0?'left':'center');
  function lab(s){ var l=String(s.label||''); return up?l.toUpperCase():l; }
  // the block at size u: lines of items, each line's width, and the block's size
  function plan(u){
    var gap=Math.round(18*u), pad=spec.panel?Math.round(26*u):0, maxW=W-2*m-2*pad, TS=Math.round(42*u);
    var items=stats.map(function(s,k){
      var vs=lay==='hero'?(k===0?Math.round(130*u):Math.round(46*u)):Math.round(70*u), ls=lay==='hero'&&k>0?Math.round(20*u):Math.round(25*u);
      c.font=wt+' '+vs+'px '+fam; var vw=c.measureText(String(s.value)).width; c.font='600 '+ls+'px '+fam; var lw=c.measureText(lab(s)).width;
      return {s:s,vs:vs,ls:ls,w:Math.ceil(Math.max(vw,lw)),h:ls+Math.round(6*u)+vs};
    });
    var lines=[], hg=gap*(lay==='hero'?1.6:2);
    function flow(list){ var cur=null; list.forEach(function(it){
      if(cur&&cur.w+hg+it.w<=maxW){ cur.items.push(it); cur.w+=hg+it.w; cur.h=Math.max(cur.h,it.h); }
      else { cur={items:[it],w:it.w,h:it.h}; lines.push(cur); } }); }
    if(lay==='row') flow(items);
    else if(lay==='hero'){ if(items.length) lines.push({items:[items[0]],w:items[0].w,h:items[0].h}); flow(items.slice(1)); }
    else if(lay==='grid'){ var cw=[0,0]; items.forEach(function(it,k){ cw[k%2]=Math.max(cw[k%2],it.w); });
      for(var i=0;i<items.length;i+=2){ var a=items[i], b=items[i+1]; lines.push({items:b?[a,b]:[a],w:b?cw[0]+hg+b.w:a.w,h:Math.max(a.h,b?b.h:0),cols:cw}); } }
    else items.forEach(function(it){ lines.push({items:[it],w:it.w,h:it.h}); });
    var bw=0, bh=0; lines.forEach(function(l,k){ bw=Math.max(bw,l.cols?l.cols[0]+(l.items.length>1||lines.some(function(x){ return x.items.length>1; })?hg+l.cols[1]:0):l.w); bh+=l.h+(k?gap:0); });
    var th=0, tw=0; if(title){ c.font=wt+' '+TS+'px '+fam; tw=Math.ceil(c.measureText(tt).width); th=Math.round(TS*1.15)+gap; }
    var rh=route&&spec.route?Math.round(Math.min(230*u,H*0.2)):0, rw=rh*2;
    var full=Math.max(bw,tw,rw), tot=th+(rh?rh+gap:0)+bh;
    return {u:u,gap:gap,hg:hg,pad:pad,TS:TS,lines:lines,bw:Math.min(full,maxW),need:full,tot:tot,th:th,rh:rh,rw:rw,maxW:maxW,maxH:H-2*m-2*pad};
  }
  var L=plan(u);
  for(var i=0;i<6&&(L.need>L.maxW||L.tot>L.maxH);i++) L=plan(L.u*Math.max(0.5,Math.min(L.maxW/L.need,L.maxH/L.tot)*0.97));
  u=L.u; var gap=L.gap, pad=L.pad, bw=L.bw, tot=Math.min(L.tot,L.maxH);
  var bx=al==='left'?m+pad:al==='right'?W-m-pad-bw:(W-bw)/2;
  var by=p.indexOf('top')===0?m+pad:p.indexOf('bottom')===0?H-m-pad-tot:(H-tot)/2;
  bx=Math.max(m+pad,Math.min(W-m-pad-bw,bx)); by=Math.max(m+pad,Math.min(H-m-pad-tot,by));
  if(spec.panel){ c.fillStyle=spec.panel; paRound(c,bx-pad,by-pad,bw+2*pad,tot+2*pad,Math.round(24*u)); c.fill(); }
  if(spec.shadow!==false){ c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=Math.round(16*u); c.shadowOffsetY=Math.round(2*u); }
  function ax(w){ w=Math.min(w,bw); return al==='left'?bx:al==='right'?bx+bw-w:bx+(bw-w)/2; }
  var yy=by; c.textBaseline='top';
  if(title){ c.font=wt+' '+L.TS+'px '+fam; c.fillStyle=acc; var tw=Math.min(bw,c.measureText(tt).width); c.fillText(tt,ax(tw),yy,bw); yy+=L.th; }
  if(L.rh){ c.save(); c.translate(ax(L.rw),yy); var k2=L.rw/600; c.scale(k2,k2); c.lineWidth=Math.max(5,9*u)/k2; c.lineJoin='round'; c.lineCap='round'; c.strokeStyle=spec.route_color||acc; c.stroke(new Path2D(route)); c.restore(); yy+=L.rh+gap; }
  var first=true, gridW=L.lines.length&&L.lines[0].cols?Math.min(bw,L.lines[0].cols[0]+L.hg+L.lines[0].cols[1]):0;
  L.lines.forEach(function(l){
    var x=l.cols?ax(gridW):ax(l.w);
    l.items.forEach(function(it,j){
      var x0=l.cols?x+(j?l.cols[0]+L.hg:0):x, right=lay==='stack'&&al==='right';
      c.font='600 '+it.ls+'px '+fam; c.fillStyle=spec.label||txt; c.globalAlpha=0.85; var lw=c.measureText(lab(it.s)).width;
      c.fillText(lab(it.s),right?x0+it.w-lw:x0,yy,bw); c.globalAlpha=1;
      c.font=wt+' '+it.vs+'px '+fam; c.fillStyle=lay==='hero'&&first?acc:txt; var v=String(it.s.value), vw=Math.min(bw,c.measureText(v).width);
      c.fillText(v,right?x0+it.w-vw:x0,yy+it.ls+Math.round(6*u),bw);
      first=false; if(!l.cols) x+=it.w+L.hg;
    });
    yy+=l.h+gap;
  });
  return cv.toDataURL('image/jpeg',0.92);
}
function paInput(e){ if(e.target&&(e.target.id==='patitle'||e.target.id==='padesc')){ paKeep(); if(!POST) return;
  [].forEach.call(document.querySelectorAll('#msheet [data-ptitle]'),function(b){ b.classList.toggle('on',(POST.titles||[])[+b.dataset.ptitle]===POST.title); });
  [].forEach.call(document.querySelectorAll('#msheet [data-pdesc]'),function(b){ b.classList.toggle('on',(POST.descriptions||[])[+b.dataset.pdesc]===POST.desc); }); } }
document.addEventListener('input',paInput);
// ── The day's story ──
var STORYTWEAKS=${JSON.stringify(STORY_TWEAKS.map(t => ({ key: t.key, label: t.label })))}, STORYTWEAK='';
var STORY=null, STORYBUSY=false, STORYLANG='${esc(settings.storyLang || '')}', STORYLANGS=${JSON.stringify(DIGEST.AI.LANGUAGES)};
function storyLang(){ return STORYLANG||aiLang||'${esc(settings.aiLang)}'; }
function storyLangs(){
  var cur=(STORY&&STORY.lang)||storyLang();
  return '<div class="lngs stlngs" role="group" aria-label="Story language">'+STORYLANGS.map(function(l){
    return '<button class="lng'+(l[1]===cur?' on':'')+'" data-slang="'+escH(l[1])+'" aria-pressed="'+(l[1]===cur)+'" aria-label="'+(l[1]==='Auto'?'Same language as most activity titles':escH(l[1]))+'"'+(STORYBUSY?' disabled':'')+'>'+escH(l[0])+'</button>';
  }).join('')+'</div>';
}
function paintStoryLangs(){ var w=document.querySelector('#storysheet .stlw'); if(w) w.innerHTML=storyLangs(); }
var STORY_LINES=['Gathering everyone’s adventures…','Interviewing the early birds…','Counting the kudos, and the kudos still owed…','Polishing the punchlines…','Checking the facts, mostly…'];
function storyKey(){ var h=document.querySelector('.top h1'); return h?h.textContent:''; }
function storySheet(){
  var ov=document.getElementById('storysheet');
  if(!ov){
    ov=document.createElement('div'); ov.id='storysheet'; ov.hidden=true;
    ov.innerHTML='<div class="msp" role="dialog" aria-label="The day’s story"><div class="msgrab"></div><div class="msh"><span class="mic" aria-hidden="true">📖</span><div class="mtt"><b>The day’s story</b><small class="stday"></small></div><div class="stlw"></div><button class="mbtn" data-act="story-close" aria-label="Close">✕</button></div><div class="msb stb" aria-live="polite"></div><div class="msf stf"><button class="ghost" data-act="story-again">🔁 Another take</button><button class="ghost" data-act="story-image">💥 Comic</button><button data-act="story-share">Share</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',function(e){ if(e.target===ov) closeStory(); });
  }
  return ov;
}
function openStory(again){
  var ov=storySheet(); ov.querySelector('.stday').textContent=storyKey();
  if(again||!STORY||STORY.key!==storyKey()){ COMICREADY=null; window.__storyImgs=null; var cs=ov.querySelector('.shrow'); if(cs) cs.remove(); }   // a new story: the old comic goes
  ov.hidden=false; document.body.style.overflow='hidden';
  if(!again&&STORY&&STORY.key===storyKey()&&STORY.paragraphs&&STORY.lang===storyLang()) return renderStory();
  writeStory();
}
function writeStory(){
  if(STORYBUSY) return; STORYBUSY=true;
  var ov=storySheet(), body=ov.querySelector('.stb'), n=document.querySelectorAll('section.person').length, pct=0, creep=null;
  ov.querySelector('.stf').hidden=true;
  body.innerHTML='<div class="stwait"><div class="stquill" aria-hidden="true">✍️</div><b>Writing the story of '+n+' '+(n===1?'friend':'friends')+'</b>'+
    '<div class="stbar" role="progressbar" aria-label="Story progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>'+
    '<ul class="ststeps"><li data-s="people"><span class="sti">○</span>Athletes</li><li data-s="photos"><span class="sti">○</span><span class="stt">Photos</span></li><li data-s="writing"><span class="sti">○</span>Looking at the photos and writing</li></ul></div>';
  var bar=body.querySelector('.stbar'), fill=bar.querySelector('i');
  function set(v){ pct=Math.max(pct,Math.min(100,v)); fill.style.width=pct+'%'; bar.setAttribute('aria-valuenow',Math.round(pct)); }
  function mark(step,state,text){ var li=body.querySelector('.ststeps [data-s="'+step+'"]'); if(!li) return; li.className=state; li.querySelector('.sti').textContent=state==='done'?'✓':(state==='now'?'●':'○'); if(text){ var t=li.querySelector('.stt'); if(t) t.textContent=text; } }
  window.__storyProgress=function(p){
    if(p.step==='people'){ mark('people','done'); mark('photos','now'); set(10); }
    if(p.step==='photos'){
      if(!p.total){ mark('photos','done','No photos today'); set(55); return; }
      var done=p.done>=p.total; mark('photos',done?'done':'now','Photos: '+Math.min(p.done+(done?0:1),p.total)+' of '+p.total+(done?' loaded':''));
      set(10+45*(p.done/p.total));
    }
    if(p.step==='writing'){ mark('photos','done'); mark('writing','now'); set(55); if(!creep) creep=setInterval(function(){ set(pct+(92-pct)*0.05); },400); }
  };
  mark('people','now'); set(3);
  var key=storyKey(), lang=storyLang();
  paintStoryLangs();
  var lb=body.querySelector('.stwait b'); if(lb) lb.textContent+=' in '+(lang==='Auto'?'the titles’ language':lang);
  var tweak=STORYTWEAK; STORYTWEAK='';
  if(tweak){ var tl=STORYTWEAKS.filter(function(x){ return x.key===tweak; })[0]; var lb2=body.querySelector('.stwait b'); if(lb2&&tl) lb2.textContent='Rewriting it: '+tl.label; }
  send('story',{lang:lang,tweak:tweak},function(ok,msg){
    if(creep) clearInterval(creep); STORYBUSY=false; window.__storyProgress=null; paintStoryLangs();
    if(!ok&&msg==='NEED_KEY'){ body.innerHTML='<p class="keyhelp">✨ The day’s story is written by AI. Add a Claude or OpenAI key in Settings › AI settings.</p><button class="small" data-act="ai-open">AI settings</button>'; return; }
    if(!ok){ body.innerHTML='<p class="mnote">'+escH(msg||'The story couldn’t be written.')+'</p><button class="small" data-act="story-again">Try again</button>'; return; }
    var d={}; try{ d=JSON.parse(msg); }catch(e){}
    mark('writing','done'); set(100);
    STORY={key:key,tweak:tweak,lang:d.lang||lang,title:d.title||'',paragraphs:d.paragraphs||[],cast:d.cast||[],by:d.by||'AI',photos:d.photos||0,photosRead:d.photosRead||0};
    paintStoryLangs();
    setTimeout(renderStory,350);
  });
}
function storyText(){ return (STORY.title?STORY.title+'\\n\\n':'')+STORY.paragraphs.map(function(x){ return x.text; }).join('\\n\\n'); }
function renderStory(){
  var ov=document.getElementById('storysheet'); if(!ov||!STORY) return;
  var cast='<div class="stcast" aria-label="Starring">'+STORY.cast.map(function(p){
    return '<span class="stc">'+avH(p,44).replace('class="mavw"','class="mavw'+(p.kudoed?' got':' wait')+'"')+'<small>'+escH(String(p.name||'').split(' ')[0])+'</small></span>';
  }).join('')+'</div>';
  var html=cast+(STORY.title?'<h2 class="sttitle">'+escH(STORY.title)+'</h2>':'');
  STORY.paragraphs.forEach(function(x){
    html+='<p class="stp">'+escH(x.text)+'</p>';
    if(x.photos&&x.photos.length) html+='<div class="stph n'+Math.min(3,x.photos.length)+'">'+x.photos.slice(0,3).map(function(u){ return '<img src="'+escH(u)+'" data-photo="1" alt="Photo from the day" loading="lazy" onerror="this.remove()">'; }).join('')+'</div>';
  });
  var note=STORY.photos&&!STORY.photosRead?' · this AI model couldn’t look at the photos':'';
  html+='<div class="sttw" role="group" aria-label="Rewrite this story"><small>Rewrite it</small><div class="sttwr">'+STORYTWEAKS.map(function(t){ return '<button class="stchip'+(STORY.tweak===t.key?' on':'')+'" data-stw="'+escH(t.key)+'">'+escH(t.label)+'</button>'; }).join('')+'</div></div>';
  html+='<span class="badge-ai">✨ Written by '+escH(STORY.by)+(STORY.photosRead?' · looked at '+STORY.photosRead+' photo'+(STORY.photosRead===1?'':'s'):'')+escH(note)+'</span>';
  ov.querySelector('.stb').innerHTML=html;
  ov.querySelector('.stf').hidden=false; ov.querySelector('.stb').scrollTop=0;
  paintStoryLangs();
}
// ── Shared drawing helpers for the story's comic pages, with the app's mark and a QR code to its GitHub page ──
var QR_REPO='${QR_REPO}', REPO_LABEL='github.com/gadominas/StravaFeed';
function loadImg(src){ return new Promise(function(res){ if(!src) return res(null); var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src=src; }); }
function wrapLines(ctx,text,maxW){
  var words=String(text).split(' '), lines=[], line='';
  words.forEach(function(w){ if(!w) return; var t=line?line+' '+w:w; if(line&&ctx.measureText(t).width>maxW){ lines.push(line); line=w; } else line=t; });
  if(line) lines.push(line); return lines;
}
function rrect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function cover(ctx,img,x,y,w,h){ var k=Math.max(w/img.width,h/img.height), sw=w/k, sh=h/k; ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h); }
function drawQR(ctx,x,y,size){
  var rows=QR_REPO.split('|'), n=rows.length, m=Math.floor(size/(n+4)), q=Math.round((size-m*n)/2);
  ctx.fillStyle='#ffffff'; rrect(ctx,x,y,size,size,18); ctx.fill(); ctx.fillStyle='#000000';
  rows.forEach(function(r,j){ for(var i=0;i<n;i++) if(r.charAt(i)==='1') ctx.fillRect(x+q+i*m,y+q+j*m,m,m); });
}
var FONT='-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
// the app logo (route digest), drawn from the same shapes as the header logo, on its dark tile
function drawLogo(ctx,x,y,size){
  var k=size/240; ctx.save(); ctx.translate(x,y); ctx.scale(k,k);
  ctx.fillStyle='#0E1116'; rrect(ctx,0,0,240,240,54); ctx.fill();
  ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.strokeStyle='rgba(246,247,249,.35)'; ctx.lineWidth=7; ctx.stroke(new Path2D('M140 162 H196 M152 186 H196'));
  ctx.strokeStyle='#F6F7F9'; ctx.lineWidth=13; ctx.stroke(new Path2D('M62 184 C62 138 112 150 120 120 C128 90 176 102 176 58'));
  ctx.fillStyle='#FB7185'; ctx.strokeStyle='#0E1116'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(176,56,20,0,Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#2DD4BF'; ctx.beginPath(); ctx.arc(62,184,12,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// ── The story as comic pages, 1080×1350 each (a cover, panels, the end), to save as photos and share ──
// Three looks: 💥 Pop (bright Sunday comic), 😎 Cool (dark, neon ink) and 📜 Old paper (a yellowed strip from the 1950s).
var COMIC_THEMES={
  pop:{ label:'💥 Pop', paper:'#fff8e4', paperDots:'rgba(120,80,0,.07)', line:'#111', ink:'#111', cap:'#fff3a3', capText:'#111',
    panels:['#7fd3ff','#ffb3c7','#b5f28c','#ffd36b','#c9b6ff','#ffa77a'], panelDots:'rgba(0,0,0,.13)', photoPanel:'#ffffff',
    rays:['#ff8a3d','#ffb13d'], coverBg:'#ff6b3d', title:'#ffffff', ribbon:'#111', ribbonText:'#ffe45c', star:'#4fb3ff', starLabel:'#ffe45c',
    end:'#ff3d6e', burst:'#ffe45c', sfx:'#ff3d2e', tag:'#ffe45c', foot:'#6b5a3a', link:'#d4380d', box:'#ffffff',
    font:'"Chalkboard SE","Comic Sans MS","Marker Felt",cursive', tfont:'"Marker Felt","Chalkboard SE","Comic Sans MS",cursive', weight:'600' },
  cool:{ label:'😎 Cool', paper:'#0f1424', paperDots:'rgba(120,200,255,.06)', line:'#e8f4ff', ink:'#05060c', cap:'#05060c', capText:'#e8f4ff',
    panels:['#1d2b6b','#4a1f6e','#0f4a5c','#5c1a3a','#22335c','#123d2e'], panelDots:'rgba(0,229,255,.14)', photoPanel:'#05060c',
    rays:['#ff2fb3','#7b2ff7'], coverBg:'#3a0ca3', title:'#00e5ff', ribbon:'#00e5ff', ribbonText:'#05060c', star:'#111a3a', starLabel:'#ff2fb3',
    end:'#7b2ff7', burst:'#00e5ff', sfx:'#ff2fb3', tag:'#00e5ff', foot:'#8fa3c7', link:'#ff2fb3', box:'#e8f4ff',
    font:'"Avenir Next","Helvetica Neue",Arial,sans-serif', tfont:'"Avenir Next Condensed","Futura","Impact",sans-serif', weight:'600', italicTitle:true },
  paper:{ label:'📜 Old paper', paper:'#e8d6ae', paperDots:'rgba(90,60,20,.10)', line:'#3b2a1a', ink:'#2b1d10', cap:'#f4e7c5', capText:'#2b1d10',
    panels:['#cdb78b','#b9c5a5','#d6ad8c','#aebcc6','#d9c27e','#c4a5a0'], panelDots:'rgba(60,35,10,.16)', photoPanel:'#f1e3bf',
    rays:['#c98a4b','#ddb173'], coverBg:'#b9733f', title:'#f6ecd2', ribbon:'#3b2a1a', ribbonText:'#f0dcae', star:'#8fa6a8', starLabel:'#f6ecd2',
    end:'#9b4a3a', burst:'#e3c46a', sfx:'#8b2a1a', tag:'#e3c46a', foot:'#6b5233', link:'#8b2a1a', box:'#f4e7c5',
    font:'"American Typewriter","Courier New",serif', tfont:'"Rockwell","American Typewriter",Georgia,serif', weight:'500', sepia:true, aged:true }
};
var T=COMIC_THEMES.pop, CW=1080, CH=1350, CM=40, CG=20;
var SFX=[[['rain','liet','lyja','lijo','šlap','splash'],'SPLASH!'],[['swim','plauk'],'SPLOSH!'],[['ride','dvirat','bike','cycl'],'WHIRR!'],[['run','bėg'],'ZOOM!'],[['hike','walk','žyg','ėjim','pasivaik'],'STOMP!'],[['kudos'],'POW!'],[['early','sunrise','ryto','auš'],'YAWN!'],[['record','rekord'],'BOOM!']];
var SFX_ANY=['BAM!','WHAM!','KAPOW!','ZING!','WOW!'];
function sfxFor(t,i){ t=String(t).toLowerCase(); for(var k=0;k<SFX.length;k++){ if(SFX[k][0].some(function(w){ return t.indexOf(w)>=0; })) return SFX[k][1]; } return SFX_ANY[i%SFX_ANY.length]; }
function dotsPattern(ctx,color,step,r){ var p=document.createElement('canvas'); p.width=p.height=step; var c=p.getContext('2d'); c.fillStyle=color; c.beginPath(); c.arc(step/2,step/2,r,0,Math.PI*2); c.fill(); return ctx.createPattern(p,'repeat'); }
function tf(w,size){ return (T.italicTitle?'italic ':'')+w+' '+size+'px '+T.tfont; }
function inked(ctx,txt,x,y,fill,lw){ ctx.lineJoin='round'; ctx.miterLimit=2; ctx.lineWidth=lw; ctx.strokeStyle=T.ink; ctx.strokeText(txt,x,y); ctx.fillStyle=fill; ctx.fillText(txt,x,y); }
function boxed(ctx,x,y,w,h,fill,lw){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); ctx.lineWidth=lw||7; ctx.strokeStyle=T.line; ctx.strokeRect(x,y,w,h); }
function dotted(ctx,x,y,w,h,color,step,r){ ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip(); ctx.fillStyle=dotsPattern(ctx,color,step,r); ctx.fillRect(x,y,w,h); ctx.restore(); }
function comicBurst(ctx,cx,cy,r,n,fill){   // not burst(): that name is the comment overlay's confetti
  ctx.beginPath(); for(var i=0;i<n*2;i++){ var a=Math.PI*i/n-Math.PI/2, rr=i%2?r*0.66:r; ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.82); } ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle=T.ink; ctx.stroke(); }
function sfxBurst(ctx,cx,cy,word,size){
  ctx.save(); comicBurst(ctx,cx,cy,size,12,T.burst); ctx.translate(cx,cy); ctx.rotate(-0.14);
  var fs=Math.round(size*0.5); ctx.font=tf('900',fs); while(ctx.measureText(word).width>size*1.12&&fs>18){ fs-=2; ctx.font=tf('900',fs); }
  ctx.textAlign='center'; ctx.textBaseline='middle'; inked(ctx,word,0,2,T.sfx,Math.max(4,fs/7)); ctx.restore();
}
// a photo in the page's look: old paper turns it sepia and a little faded
function photoIn(ctx,img,x,y,w,h){
  ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip(); cover(ctx,img,x,y,w,h);
  if(T.sepia){ ctx.globalCompositeOperation='color'; ctx.fillStyle='#7a5230'; ctx.fillRect(x,y,w,h); ctx.globalCompositeOperation='source-over'; ctx.fillStyle='rgba(240,220,170,.22)'; ctx.fillRect(x,y,w,h); }
  ctx.fillStyle=dotsPattern(ctx,T.sepia?'rgba(60,35,10,.10)':'rgba(0,0,0,.07)',8,1.6); ctx.fillRect(x,y,w,h); ctx.restore();
}
function face(ctx,img,name,cx,cy,d){
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,d/2,0,Math.PI*2); ctx.clip();
  if(img) photoIn(ctx,img,cx-d/2,cy-d/2,d,d); else { ctx.fillStyle=T.box; ctx.fillRect(cx-d/2,cy-d/2,d,d); ctx.font=tf('900',Math.round(d*0.36)); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=T===COMIC_THEMES.cool?'#05060c':T.ink; ctx.fillText(initialsOf(name),cx,cy+2); }
  ctx.restore(); ctx.lineWidth=6; ctx.strokeStyle=T.line; ctx.beginPath(); ctx.arc(cx,cy,d/2,0,Math.PI*2); ctx.stroke();
}
function nameTag(ctx,name,cx,y,fs){
  ctx.font='800 '+fs+'px '+T.font; var w=ctx.measureText(name).width+22;
  boxed(ctx,cx-w/2,y,w,fs+16,T.cap,4); ctx.fillStyle=T.capText; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(name,cx,y+(fs+16)/2+1); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
}
function firstName(c){ return String(c.name||'').split(' ')[0]; }
// who a paragraph is about: first names, matched on the stem so Lithuanian endings (Mindaugas, Mindaugui) count
function castIn(text,faces){
  var t=String(text);
  return STORY.cast.map(function(c,k){ return {c:c,f:faces[k]}; }).filter(function(x){ var n=firstName(x.c); if(n.length<3) return false; var stem=n.length>5?n.slice(0,n.length-2):n; return t.indexOf(stem)>=0; }).slice(0,4);
}
var CAP_FS=36, CAP_LH=48, CAP_PAD=22;
function capFont(){ return T.weight+' '+CAP_FS+'px '+T.font; }
function comicBlocks(ctx,photoBy,faces){
  ctx.font=capFont();
  var innerW=CW-2*CM-2*16-2*CAP_PAD, out=[];
  STORY.paragraphs.forEach(function(p,i){
    var ims=(p.photos||[]).map(function(u){ return photoBy[u]; }).filter(Boolean).slice(0,3);
    out.push({lines:wrapLines(ctx,String(p.text||'').replace(/\\[(?:PANEL|PAGE|VISUAL|SCENE)[^\\]]*\\]\\s*/gi,''),innerW),ims:ims,who:castIn(p.text,faces),sfx:sfxFor(p.text,i),bg:T.panels[i%T.panels.length],i:i});
  });
  return out;
}
function capH(n){ return n*CAP_LH+2*CAP_PAD; }
function artMin(b){ return b.ims.length?(b.ims.length===1?380:300):(b.who.length?200:120); }
// lay the panels out over pages: a long paragraph continues in the next panel; spare room goes to the pictures
function comicPages(blocks,coverH){
  var top=CM+56, bottom=CH-CM-50, pages=[], cur={cover:true,y0:CM+coverH+CG,items:[]}, y=cur.y0;
  function room(){ return bottom-y; }
  function newPage(){ pages.push(cur); cur={cover:false,y0:top,items:[]}; y=top; }
  blocks.forEach(function(b){
    var lines=b.lines.slice();
    while(lines.length){
      var need=16+capH(lines.length)+12+artMin(b)+16;
      if(need<=room()){ cur.items.push({b:b,lines:lines,art:artMin(b)}); y+=need+CG; lines=[]; break; }
      var fit=Math.floor((room()-16-12-16-2*CAP_PAD-60)/CAP_LH);   // what fits with a strip of picture under it
      if(fit>=3&&fit<lines.length){ cur.items.push({b:b,lines:lines.slice(0,fit),art:60,cont:true}); lines=lines.slice(fit); newPage(); continue; }
      if(cur.items.length||cur.cover) newPage(); else { cur.items.push({b:b,lines:lines,art:artMin(b)}); lines=[]; }
    }
  });
  var endH=330; if(room()<endH) newPage();
  cur.end=true; pages.push(cur);
  if(pages[0].cover&&!pages[0].items.length&&!pages[0].end) pages[0].fill=bottom-CM;   // a cover with no panel: the title takes the whole page
  // stretch each page's pictures so the panels fill it to the bottom
  pages.forEach(function(pg){
    var used=0; pg.items.forEach(function(it){ used+=16+capH(it.lines.length)+12+it.art+16+CG; });
    var avail=bottom-pg.y0-(pg.end?endH+CG:0)+CG, spare=avail-used; if(spare<=0||!pg.items.length) return;
    var w=0; pg.items.forEach(function(it){ it.wt=it.b.ims.length?3:1; w+=it.wt; });
    pg.items.forEach(function(it){ it.art+=Math.floor(spare*it.wt/w); });
  });
  return pages;
}
function drawPanel(ctx,it,y){
  var b=it.b, x=CM, w=CW-2*CM, ch=capH(it.lines.length), h=16+ch+12+it.art+16;
  boxed(ctx,x,y,w,h,b.ims.length?T.photoPanel:b.bg,7);
  if(!b.ims.length) dotted(ctx,x,y,w,h,T.panelDots,14,3);
  boxed(ctx,x+16,y+16,w-32,ch,T.cap,4);
  ctx.fillStyle=T.capText; ctx.font=capFont(); ctx.textBaseline='alphabetic'; ctx.textAlign='left';
  it.lines.forEach(function(l,k){ ctx.fillText(l,x+16+CAP_PAD,y+16+CAP_PAD+CAP_FS+k*CAP_LH-4); });
  if(it.cont){ ctx.font='800 22px '+T.font; ctx.textAlign='right'; ctx.fillText('CONTINUED…',x+w-16-12,y+16+ch-10); ctx.textAlign='left'; }
  var ay=y+16+ch+12, ah=it.art, aw=w-32, ax=x+16;
  if(it.cont) return h;
  if(b.ims.length){
    var gw=(aw-(b.ims.length-1)*12)/b.ims.length;
    b.ims.forEach(function(im,k){ var px=ax+k*(gw+12); photoIn(ctx,im,px,ay,gw,ah); ctx.lineWidth=5; ctx.strokeStyle=T.line; ctx.strokeRect(px,ay,gw,ah); });
    if(b.i%2===0&&ah>=220) sfxBurst(ctx,ax+aw-90,ay+70,b.sfx,82);
  } else {
    var d=Math.min(ah-24,170);
    b.who.forEach(function(x2,k){ var cx=ax+14+d/2+k*(d+26); face(ctx,x2.f,x2.c.name,cx,ay+ah/2,d); });
    var r=Math.min(ah/2-6,110); if(r>=50) sfxBurst(ctx,ax+aw-r-10,ay+ah/2,b.sfx,r);
  }
  return h;
}
function drawCover(ctx,faces,coverH){
  var x=CM, w=CW-2*CM, th=coverH-300-CG, y=CM;
  boxed(ctx,x,y,w,th,T.coverBg,7);
  ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,th); ctx.clip();
  var cx=x+w/2, cy=y+th*0.58;
  for(var i=0;i<28;i++){ var a0=i*Math.PI*2/28, a1=a0+Math.PI/28; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a0)*1400,cy+Math.sin(a0)*1400); ctx.lineTo(cx+Math.cos(a1)*1400,cy+Math.sin(a1)*1400); ctx.closePath(); ctx.fillStyle=T.rays[i%2]; ctx.fill(); }
  ctx.fillStyle=dotsPattern(ctx,T.panelDots,14,3); ctx.fillRect(x,y,w,th); ctx.restore();
  ctx.save(); ctx.translate(x+40,y+38); ctx.rotate(-0.04); boxed(ctx,0,0,430,62,T.ribbon,4);
  ctx.font=tf('900',34); ctx.fillStyle=T.ribbonText; ctx.textBaseline='middle'; ctx.fillText('THE DAY’S STORY',22,33); ctx.restore();
  ctx.font='800 28px '+T.font; ctx.textAlign='right'; ctx.textBaseline='middle'; inked(ctx,STORY.key||'',x+w-30,y+70,T.title,6); ctx.textAlign='left';
  var fs=104, tl; do{ ctx.font=tf('900',fs); tl=wrapLines(ctx,STORY.title||'',w-90); fs-=6; } while((tl.length>3||tl.length*fs*1.08>th-170)&&fs>44);
  fs+=6; ctx.font=tf('900',fs); ctx.textAlign='center'; ctx.textBaseline='middle';
  var lh=Math.round(fs*1.08), ty=cy-(tl.length-1)*lh/2;
  tl.forEach(function(l,k){ inked(ctx,l,cx,ty+k*lh,T.title,Math.round(fs/6)); });
  ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  var sy=y+th+CG, sh=300; boxed(ctx,x,sy,w,sh,T.star,7); dotted(ctx,x,sy,w,sh,T.panelDots,14,3);
  ctx.font=tf('900',34); ctx.textBaseline='middle'; inked(ctx,'STARRING',x+24,sy+38,T.starLabel,7);
  var cast=STORY.cast.slice(0,8), n=Math.max(1,cast.length), d=Math.min(150,Math.floor((w-48-(n-1)*18)/n)), gap=n>1?Math.min(40,(w-48-n*d)/(n-1)):0, rowW=n*d+(n-1)*gap, sx=x+(w-rowW)/2;
  cast.forEach(function(c,k){ var fx=sx+k*(d+gap)+d/2; face(ctx,faces[k],c.name,fx,sy+80+d/2,d); ctx.save(); ctx.strokeStyle=c.kudoed?'#2fbf71':'#fc4c02'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(fx,sy+80+d/2,d/2+6,0,Math.PI*2); ctx.stroke(); ctx.restore(); nameTag(ctx,firstName(c).slice(0,10),fx,sy+80+d+10,Math.max(18,Math.min(26,Math.round(d/5)))); });
  ctx.textBaseline='alphabetic';
}
function drawEnd(ctx,y){
  var x=CM, w=CW-2*CM, h=330;
  boxed(ctx,x,y,w,h,T.end,7); dotted(ctx,x,y,w,h,T.panelDots,14,3);
  comicBurst(ctx,x+250,y+h/2,190,14,T.burst);
  ctx.save(); ctx.translate(x+250,y+h/2); ctx.rotate(-0.1); ctx.font=tf('900',78); ctx.textAlign='center'; ctx.textBaseline='middle'; inked(ctx,'THE END',0,0,T===COMIC_THEMES.cool?'#ffffff':T.title,12); ctx.restore();
  var bx=x+w/2-20, by=y+26, bw=x+w-24-bx, bh=h-52, qs=200, tx=bx+22, dark=T===COMIC_THEMES.cool?'#05060c':T.ink;
  boxed(ctx,bx,by,bw,bh,T.box,5); drawQR(ctx,bx+bw-qs-18,by+(bh-qs)/2-10,qs);
  ctx.fillStyle=dark; ctx.textBaseline='alphabetic'; ctx.font='800 24px '+T.font; ctx.fillText('Made with',tx,by+46);
  drawLogo(ctx,tx,by+64,46); ctx.font=tf('900',30); ctx.fillText('Daily Digest',tx+58,by+96); ctx.font='700 22px '+T.font; ctx.fillText('for Strava',tx+58,by+124);
  ctx.fillStyle=T.link; ctx.font='800 22px '+T.font; ctx.fillText('Scan for the app →',tx,by+180);
  ctx.fillStyle=dark; ctx.globalAlpha=.7; ctx.font='600 17px '+T.font; ctx.fillText(REPO_LABEL,tx,by+bh-18); ctx.globalAlpha=1;
}
// old paper: yellowed edges, a few coffee-ring stains and foxing spots, the same on every run of a day's story
function agePaper(ctx,seed){
  var v=ctx.createRadialGradient(CW/2,CH/2,CH*0.35,CW/2,CH/2,CH*0.78); v.addColorStop(0,'rgba(120,80,30,0)'); v.addColorStop(1,'rgba(110,70,25,.38)'); ctx.fillStyle=v; ctx.fillRect(0,0,CW,CH);
  var r=seed; function rnd(){ r=(r*9301+49297)%233280; return r/233280; }
  for(var i=0;i<26;i++){ var sx=rnd()*CW, sy=rnd()*CH, sr=2+rnd()*7; ctx.fillStyle='rgba(120,75,25,'+(0.08+rnd()*0.12)+')'; ctx.beginPath(); ctx.arc(sx,sy,sr,0,Math.PI*2); ctx.fill(); }
  var rx=CW*(0.6+rnd()*0.3), ry=CH*(0.08+rnd()*0.2), rr=70+rnd()*40; ctx.strokeStyle='rgba(120,75,25,.16)'; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(rx,ry,rr,0.3,Math.PI*1.8); ctx.stroke();
}
function pageChrome(ctx,k,n,cover){
  ctx.fillStyle=T.paper; ctx.fillRect(0,0,CW,CH); ctx.fillStyle=dotsPattern(ctx,T.paperDots,12,2.2); ctx.fillRect(0,0,CW,CH);
  ctx.textBaseline='middle';
  var head=T===COMIC_THEMES.cool?T.line:T.ink;
  if(!cover){ ctx.font=tf('900',30); ctx.fillStyle=head; ctx.fillText('THE DAY’S STORY',CM,CM+22); ctx.font='700 24px '+T.font; ctx.textAlign='right'; ctx.fillText(STORY.key||'',CW-CM,CM+22); ctx.textAlign='left'; }
  ctx.font='700 22px '+T.font; ctx.fillStyle=T.foot; ctx.fillText('Daily Digest · '+(STORY.by?'written by '+STORY.by:''),CM,CH-CM-16);
  var t=k+' / '+n; ctx.font=tf('900',26); var tw=ctx.measureText(t).width+28; boxed(ctx,CW-CM-tw,CH-CM-36,tw,40,T.tag,4);
  ctx.fillStyle=T===COMIC_THEMES.cool?'#05060c':T.ink; ctx.textAlign='center'; ctx.fillText(t,CW-CM-tw/2,CH-CM-15); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
}
function drawStoryPages(assets,style){
  T=COMIC_THEMES[style]||COMIC_THEMES.pop;
  var urls=storyPhotoUrls(), cast=STORY.cast.slice(0,8);
  return Promise.all([Promise.all(urls.map(function(u){ return loadImg((assets.photos||{})[u]); })), Promise.all(cast.map(function(c){ return loadImg((assets.avatars||{})[c.avatar]); }))]).then(function(res){
    var photoBy={}; urls.forEach(function(u,k){ if(res[0][k]) photoBy[u]=res[0][k]; }); var faces=res[1];
    var cv=document.createElement('canvas'); cv.width=CW; cv.height=CH; var ctx=cv.getContext('2d');
    var coverH=760, blocks=comicBlocks(ctx,photoBy,faces), pages=comicPages(blocks,coverH), out=[], seed=String(STORY.title||'x').length*977+7;
    pages.forEach(function(pg,k){
      ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='source-over'; pageChrome(ctx,k+1,pages.length,pg.cover);
      if(pg.cover) drawCover(ctx,faces,pg.fill||coverH);
      var y=pg.y0; pg.items.forEach(function(it){ y+=drawPanel(ctx,it,y)+CG; });
      if(pg.end) drawEnd(ctx,y);
      if(T.aged) agePaper(ctx,seed+k*131);
      out.push(cv.toDataURL('image/jpeg',0.9).split(',')[1]);
    });
    return out;
  });
}
function storyPhotoUrls(){ var urls=[]; STORY.paragraphs.forEach(function(x){ (x.photos||[]).forEach(function(u){ if(urls.length<9&&urls.indexOf(u)<0) urls.push(u); }); }); return urls; }
// 💥 Comic first asks for the look; the last one picked is remembered
var COMICSTYLE='${esc(settings.comicStyle || 'pop')}', COMICDRAW=${keyFor('openai') ? 'true' : 'false'}, COMICLOOK='pop';
var EMOJIAI=${aiKey() ? 'true' : 'false'}, EMOJISHARE=${Number(cfg('emojiShare')) || 50}, EMOJIWAIT=${Number(cfg('emojiWait')) || 0};
var EMOP=${JSON.stringify(peopleNotes).replace(/</g, '\\u003c')};
function comicPicker(btn){
  if(!STORY||btn.disabled) return;
  var f=btn.closest('.stf'), old=document.getElementById('cpick'); if(old){ old.remove(); return; }
  var el=document.createElement('div'); el.id='cpick'; el.setAttribute('role','group'); el.setAttribute('aria-label','Comic style');
  el.innerHTML='<button class="cpai" data-cstyle="ai"'+(COMICDRAW?'':' disabled')+'><span class="cpaiic" aria-hidden="true">✨</span><span class="cpait"><b>Drawn by AI</b><small>'+(COMICDRAW?'Real comic pages in your story’s style · about 1 min a page':'Needs an OpenAI key in Settings › AI')+'</small></span><span class="cpaigo" aria-hidden="true">'+(COMICDRAW?'Draw ›':'No key')+'</span></button>'+
    '<p>Or a quick template</p><div class="cprow">'+Object.keys(COMIC_THEMES).map(function(k){ var t=COMIC_THEMES[k];
    return '<button class="cpb'+(k===COMICSTYLE?' on':'')+'" data-cstyle="'+k+'"><span class="cpsw" style="background:'+t.paper+';border-color:'+t.line+'"><i style="background:'+t.coverBg+'"></i><i style="background:'+t.cap+'"></i><i style="background:'+t.panels[0]+'"></i></span>'+escH(t.label)+'</button>'; }).join('')+'</div>';
  f.parentNode.insertBefore(el,f);
}
function storyImage(btn,style){
  if(style==='ai') return comicDraw();
  var b=document.querySelector('#storysheet [data-act="story-image"]'); if(!STORY||!b||b.disabled) return;
  var pk=document.getElementById('cpick'); if(pk) pk.remove();
  COMICSTYLE=style||COMICSTYLE; send('setcomicstyle',{style:COMICSTYLE});
  var was=b.textContent; b.disabled=true; b.textContent='Drawing pages…';
  var avs=STORY.cast.slice(0,8).map(function(c){ return c.avatar; }).filter(Boolean);
  function done(err){ b.disabled=false; b.textContent=was; if(err) toast(err); }
  send('story-assets',{urls:JSON.stringify(storyPhotoUrls()),avs:JSON.stringify(avs)},function(ok,msg){
    var a={}; try{ a=JSON.parse(msg); }catch(e){}
    drawStoryPages(a,COMICSTYLE).then(function(pages){
      window.__storyImgs=pages; done(''); comicReadyShow('local',pages.length);   // shared only on the user's tap
    }).catch(function(e){ done('Couldn’t draw the pages: '+(e&&e.message||e)); });
  });
}
// ✨ Drawn by AI runs as a "comic factory" over the whole screen: the cast walks on, the locations fly in, the script types
// itself, the storyboard fills with the real lettering, then each page is inked and flips over as the real page arrives.
var CF=null, CF_STATIONS=[['cast','🎭','Casting'],['scout','📸','Locations'],['script','✍️','Script'],['board','🎞','Storyboard'],['ink','🎨','Ink'],['print','🖨','Print']];
var CF_QUIPS={
  cast:['Fitting {n} for a cape','Handing {n} the lead role','Checking everyone’s good side','Polishing {n}’s helmet'],
  scout:['Scouting today’s locations','Framing the best shots','Moving the sunset a bit left','Asking the clouds to hold still'],
  script:['The writers argue about the title','Counting kudos for the plot twist','Cutting a joke about {n}','Sharpening the punchlines'],
  board:['Pinning up the storyboard','Fitting words into bubbles','Deciding who gets the last line'],
  ink:['Inking {n}’s best side','Colouring inside the lines, mostly','Adding speed lines to {n}','The colourist wants more orange','Lettering every accent by hand'],
  print:['Hot off the press','Stacking the pages','Opening the share sheet']
};
function cfEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function cfFirst(n){ return String(n||'').split(' ')[0]; }
function cfFace(c,k){
  var nm=cfFirst(c.name), ini=nm.charAt(0).toUpperCase()+(String(c.name||'').split(' ')[1]||'').charAt(0).toUpperCase();
  var img=c.avatar&&!/avatar.athlete|default/i.test(c.avatar)?' style="background-image:url(&quot;'+cfEsc(c.avatar)+'&quot;)"':'';
  return '<div class="cfstar" style="animation-delay:'+(k*0.16)+'s"><span class="cff"'+img+'>'+(img?'':cfEsc(ini))+'</span><b>'+cfEsc(nm)+'</b></div>';
}
function cfOpen(){
  cfClose(true);
  var ov=document.createElement('div'); ov.id='cfab'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Drawing the comic');
  ov.innerHTML='<div class="cfreel"></div><div class="cfhead"><span class="cfclap" aria-hidden="true">🎬</span><div><b>COMIC FACTORY</b><small id="cfsub">'+cfEsc(STORY.title||'The day’s story')+'</small></div><span class="cftime" id="cftime">0:00</span></div>'+
    '<ol class="cfline">'+CF_STATIONS.map(function(s){ return '<li data-st="'+s[0]+'"><i>'+s[1]+'</i><span>'+s[2]+'</span></li>'; }).join('')+'</ol>'+
    '<div class="cfstage" id="cfstage" aria-live="polite"></div><p class="cfquip" id="cfquip"></p><div class="cfbar"><i id="cfbar"></i></div>'+
    '<p class="cfnote">Drawing takes about a minute per page. Keep the app open.</p><div class="cfreel"></div>';
  document.body.appendChild(ov); document.body.style.overflow='hidden';
  CF={st:'',t0:Date.now(),timers:[],pages:[],total:0,done:0,type:null,quip:0};
  CF.timers.push(setInterval(function(){ var s=Math.floor((Date.now()-CF.t0)/1000), el=document.getElementById('cftime'); if(el) el.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2); },1000));
  CF.timers.push(setInterval(cfQuip,3200));
  cfGo('cast');
  CF.timers.push(setTimeout(function(){ cfGo('scout'); },2800));
  CF.timers.push(setTimeout(function(){ cfGo('script'); },5800));
}
function cfClose(now){
  if(!CF&&!document.getElementById('cfab')) return;
  if(CF){ CF.timers.forEach(function(t){ clearInterval(t); clearTimeout(t); }); clearInterval(CF.type); }
  CF=null; var ov=document.getElementById('cfab'); if(ov) ov.remove(); document.body.style.overflow='';
}
function cfIdx(st){ for(var i=0;i<CF_STATIONS.length;i++) if(CF_STATIONS[i][0]===st) return i; return -1; }
function cfGo(st){
  if(!CF||cfIdx(st)<=cfIdx(CF.st)) return;
  CF.st=st; var on=cfIdx(st);
  [].forEach.call(document.querySelectorAll('#cfab .cfline li'),function(li,k){ li.classList.toggle('on',k===on); li.classList.toggle('done',k<on); });
  clearInterval(CF.type); cfQuip(); cfBar();
  var stage=document.getElementById('cfstage'); if(!stage) return;
  if(st==='cast') stage.innerHTML='<div class="cfscene"><h4>Starring</h4>'+STORY.cast.slice(0,12).map(cfFace).join('')+'</div>';
  else if(st==='scout'){
    var urls=storyPhotoUrls();
    stage.innerHTML='<div class="cfscene"><h4>On location</h4>'+(urls.length?urls.map(function(u,k){ return '<div class="cfpol" style="animation-delay:'+(k*0.22)+'s;transform:rotate('+((k%2?1:-1)*(3+k%4*2))+'deg)"><img src="'+cfEsc(u)+'" alt=""></div>'; }).join(''):'<div class="cfpaper"><b>No photos today</b><p>The scenes come straight from the story.</p></div>')+'</div>';
  }
  else if(st==='script'){
    stage.innerHTML='<div class="cfpaper"><b>'+cfEsc(STORY.title||'The day’s story')+'</b><p id="cftype"></p></div>';
    var paras=STORY.paragraphs.map(function(x){ return String(x.text||'').replace(/\\[[^\\]]*\\]\\s*/g,''); }).filter(Boolean), pi=0, ci=0;
    CF.type=setInterval(function(){
      var el=document.getElementById('cftype'); if(!el||!paras.length) return;
      var t=paras[pi%paras.length]; ci+=2; el.textContent=t.slice(Math.max(0,ci-220),ci);
      if(ci>=t.length+30){ pi++; ci=0; }
    },45);
  }
  else if(st==='board'||st==='ink') cfPages(true);
  else if(st==='print'){ var sb=document.getElementById('cfsub'), ok=CF.pages.filter(function(p){ return p.thumb; }).length; if(sb) sb.textContent=(ok||CF.total)+' page'+((ok||CF.total)===1?'':'s')+' ready'; cfPages(false); stage.insertAdjacentHTML('beforeend','<div class="cfstamp">PRINTED</div>'); }
}
function cfQuip(){
  if(!CF) return; var list=CF_QUIPS[CF.st]||[]; if(!list.length) return;
  var names=STORY.cast.map(function(c){ return cfFirst(c.name); }).filter(Boolean), q=list[CF.quip++%list.length].replace('{n}',names[CF.quip%Math.max(1,names.length)]||'the hero');
  var el=document.getElementById('cfquip'); if(el){ el.style.opacity=0; setTimeout(function(){ el.textContent=q+'…'; el.style.opacity=1; },250); }
  var sub=document.getElementById('cfsub'); if(sub&&CF.st==='ink'&&CF.total) sub.textContent='Drawing page '+Math.min(CF.total,CF.done+1)+' of '+CF.total;
}
function cfBar(){
  if(!CF) return; var base={cast:5,scout:10,script:18,board:34,ink:38,print:100}[CF.st]||0;
  if(CF.st==='ink'&&CF.total) base=38+Math.round(58*CF.done/CF.total);
  var el=document.getElementById('cfbar'); if(el) el.style.width=base+'%';
}
function cfPages(build){
  var stage=document.getElementById('cfstage'); if(!stage||!CF) return;
  var wrap=document.getElementById('cfpages');
  if(build||!wrap){ stage.innerHTML='<div class="cfscene"><h4>'+(CF.st==='board'?'Storyboard':CF.st==='print'?'Printed':'Ink & colour')+'</h4><div class="cfpages" id="cfpages"></div></div>'; wrap=document.getElementById('cfpages'); }
  wrap.innerHTML=CF.pages.map(function(p,k){
    if(p.thumb) return '<div class="cfpage ready">'+(p.thumb==='ok'?'<span class="cfpn">PAGE '+(k+1)+'</span>':'<img src="'+p.thumb+'" alt="Page '+(k+1)+'">')+'</div>';
    if(p.failed) return '<div class="cfpage failed">Page '+(k+1)+'<br>didn’t come out</div>';
    return '<div class="cfpage'+(CF.st==='ink'?' inking':'')+'" style="animation-delay:'+(k*0.15)+'s"><span class="cfpn">PAGE '+(k+1)+'</span>'+(p.lines||[]).slice(0,3).map(function(l,j){ return '<span class="cfbub" style="animation-delay:'+(0.3+k*0.15+j*0.25)+'s">'+(l.who?'<b>'+cfEsc(l.who)+':</b> ':'')+cfEsc(l.text)+'</span>'; }).join('')+'</div>';
  }).join('');
  var h=wrap.parentNode.querySelector('h4'); if(h) h.textContent=CF.st==='board'?'Storyboard':CF.st==='print'?'Printed':'Ink & colour';
}
// what the app reports while it works: plan (the pages and their lettering), page (one drawn), printing
function cfProgress(p){
  if(!CF) return;
  if(p.step==='plan'){
    CF.pages=(p.pages||[]).map(function(x){ return {lines:x.lines||[]}; }); CF.total=CF.pages.length;
    var sub=document.getElementById('cfsub'); if(sub&&p.title) sub.textContent=p.title;
    cfGo('board'); CF.timers.push(setTimeout(function(){ cfGo('ink'); cfPages(true); },3200));
  } else if(p.step==='page'){
    if(!CF.pages[p.i]) CF.pages[p.i]={};
    if(p.ok===false) CF.pages[p.i].failed=true; else CF.pages[p.i].thumb=p.thumb||'ok';
    CF.done=p.done||CF.done+1; CF.total=p.total||CF.total;
    if(cfIdx(CF.st)<cfIdx('ink')) cfGo('ink'); cfPages(false); cfBar(); cfQuip();
  } else if(p.step==='printing') cfGo('print');
}
// ✨ Drawn by AI: the app plans the pages with the story's AI and has OpenAI's image model draw each one in full
// ✨ Drawn by AI asks first: your wishes for this comic (a genre, a plot, who's the hero), on top of the story instructions
var COMICWISH=${JSON.stringify(String(settings.comicWishes || '')).replace(/</g, '\\u003c')};
var CW_IDEAS=[['🕵️','Detective noir: who stole the kudos?'],['🦸','Superhero team-up against the Couch'],['🚀','Space mission to the finish line'],['🐾','Everyone as animals'],['🎬','Action movie trailer'],['📺','Sitcom episode with a laugh track'],['😈','Make me the villain']];
function comicWishes(){
  var pk=document.getElementById('cpick'); if(!pk) return;
  pk.innerHTML='<div class="cwh"><b>✨ How should the comic go?</b><small>Your wishes for this comic, on top of the story instructions. Leave empty to follow the story.</small></div>'+
    '<textarea id="cwish" class="pain" rows="3" maxlength="1000" placeholder="e.g. a detective story where the kudos went missing, and I solve it in the last panel" aria-label="Your wishes for the comic">'+escH(COMICWISH)+'</textarea>'+
    '<div class="pachips">'+CW_IDEAS.map(function(x,i){ return '<button class="stchip" data-cwidea="'+i+'">'+x[0]+' '+escH(x[1])+'</button>'; }).join('')+'</div>'+
    '<button class="cpai pago" data-act="comic-go"><span class="cpaiic" aria-hidden="true">✨</span><span class="cpait"><b>Draw the comic</b><small>Pages drawn by AI with your wishes · about a minute a page</small></span><span class="cpaigo" aria-hidden="true">Go ›</span></button>'+
    '<button class="ghost small cwback" data-act="comic-back">‹ Or a quick template</button>';
  var ta=document.getElementById('cwish'); if(ta) ta.focus();
}
function comicDraw(go){
  var b=document.querySelector('#storysheet [data-act="story-image"]'); if(!STORY||!b||b.disabled) return;
  if(!go) return comicWishes();
  var ta=document.getElementById('cwish'); if(ta){ COMICWISH=ta.value.trim(); send('setcomicwishes',{v:COMICWISH}); }
  var pk=document.getElementById('cpick'); if(pk) pk.remove();
  if(COMICSTYLE!=='ai'){ COMICLOOK=COMIC_THEMES[COMICSTYLE]?COMICSTYLE:COMICLOOK; COMICSTYLE='ai'; send('setcomicstyle',{style:'ai'}); }
  b.disabled=true; cfOpen();
  window.__comicProgress=cfProgress;
  send('story-ai-comic',{look:COMICLOOK,wishes:COMICWISH},function(ok,msg){
    window.__comicProgress=null; cfClose(); b.disabled=false;
    if(msg==='NEED_OPENAI') return toast('Drawing needs an OpenAI key: Settings › AI');
    if(!ok) return toast(msg||'The pages couldn’t be drawn');
    var r={}; try{ r=JSON.parse(msg); }catch(e){}
    comicReadyShow('ai',r.pages||0,r.note);
  });
}
// A drawn comic opens the share sheet straight away; "📤 Share comic" in the story's footer keeps pulsing until it's shared
var COMICREADY=null;
function comicReadyShow(kind,n,note){
  COMICREADY={kind:kind,n:n,note:note||''};
  var f=document.querySelector('#storysheet .stf'); if(!f) return;
  var row=document.querySelector('#storysheet .shrow'), b=row&&row.querySelector('[data-act="story-comic-share"]');
  if(!b){ row=document.createElement('div'); row.className='shrow'; b=document.createElement('button'); b.setAttribute('data-act','story-comic-share'); row.appendChild(b); f.parentNode.insertBefore(row,f); }   // its own full-width row above the footer
  b.innerHTML='<span class="shic" aria-hidden="true">📤</span> Share comic'+(n?' ('+n+' page'+(n===1?'':'s')+')':'');
  b.classList.add('pulse'); b.classList.remove('shared');
  var nt=row.querySelector('.shnote'); if(nt) nt.remove();
  if(note){ nt=document.createElement('p'); nt.className='shnote'; nt.textContent=note; row.appendChild(nt); }   // a missing page is said under the button, where nothing covers it
  toast('Your comic is ready');
  setTimeout(function(){ comicShare(b,true); },450);   // straight to sharing
}
function comicShare(b,auto){
  if(!COMICREADY||b.disabled) return;
  b.disabled=true;
  var fin=function(ok,m){ b.disabled=false; if(!ok&&m) return toast(m);
    if(m==='SHARED'){ b.classList.remove('pulse'); b.classList.add('shared'); }   // shared: it stops asking
    };   // not shared yet: the button keeps pulsing
  if(COMICREADY.kind==='ai') send('story-comic-share',{auto:auto?'1':''},fin);
  else send('story-image',{n:(window.__storyImgs||[]).length,style:COMICSTYLE},fin);
}
function closeStory(){ var ov=document.getElementById('storysheet'); if(ov) ov.hidden=true; document.body.style.overflow=''; }
function closeDetail(){ var det=document.getElementById('det'); det.hidden=true; det.querySelector('.detb').innerHTML=''; document.body.style.overflow=notesUp()?'hidden':''; }
document.addEventListener('click',function(e){ if(e.target.id==='det') closeDetail(); });
(function(){
  var hdr=document.querySelector('.hdr'); if(!hdr) return;
  function upd(){ hdr.classList.toggle('stuck', window.scrollY>4); }
  window.addEventListener('scroll',upd,{passive:true}); upd();
})();
var lbN=0;
function lbIndex(){ var sc=document.querySelector('#lb .lbs'); return Math.max(0,Math.min(lbN-1,Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth)))); }
function lbCount(){
  var i=lbIndex(); document.getElementById('lbc').textContent=lbN>1?(i+1)+' / '+lbN:'';
  var strip=document.querySelector('#lb .lbthumbs'), on=null;
  [].forEach.call(strip.children,function(b,k){ b.classList.toggle('on',k===i); if(k===i) on=b; });
  if(on){ var want=on.offsetLeft-(strip.clientWidth-on.offsetWidth)/2; if(Math.abs(strip.scrollLeft-want)>4) strip.scrollLeft=want; }
}
function lbGo(i){
  var sc=document.querySelector('#lb .lbs'); zReset(false);
  sc.scrollTo({left:i*sc.clientWidth,behavior:'smooth'});
}
function openPhotos(img,set){   // set: photos to swipe through instead of the ones around img
  var box=img.closest('.stb')||img.closest('.photos');   // the story's photos swipe as one set
  var imgs=set||[].slice.call(box.querySelectorAll('img[data-photo]'));
  var i=Math.max(0,imgs.indexOf(img)), lb=document.getElementById('lb'), sc=lb.querySelector('.lbs');
  sc.innerHTML='';
  var opened=0, bad=[];
  // a link that doesn't open: left out as soon as another photo proves the connection works, else it says so
  var settle=function(){ if(!opened) return; bad.splice(0).forEach(function(b){ if(b.d.parentNode===sc) lbDrop(b.d); photoGone(b.src,b.id); }); };
  imgs.forEach(function(x){
    var d=document.createElement('div'); d.className='lbi'; var im=document.createElement('img'), art=x.closest('.act');
    im.onload=function(){ opened++; settle(); };
    im.onerror=function(){ d.classList.add('bad'); bad.push({d:d,src:x.src,id:art?art.dataset.id:''}); settle(); };
    im.alt='Activity photo'; im.src=x.src; d.appendChild(im); sc.appendChild(d);
  });
  Z.img=null; Z.s=1; Z.x=0; Z.y=0; lb.classList.remove('zoomed'); sc.style.overflowX='';
  var strip=lb.querySelector('.lbthumbs'); strip.innerHTML='';
  if(imgs.length>1) imgs.forEach(function(x,k){ var b=document.createElement('button'); b.dataset.lbi=k; b.setAttribute('aria-label','Photo '+(k+1)); var im=document.createElement('img'); im.src=x.src; im.alt=''; b.appendChild(im); strip.appendChild(b); });
  lbN=imgs.length; lb.hidden=false; document.body.style.overflow='hidden';
  sc.scrollLeft=i*sc.clientWidth; requestAnimationFrame(function(){ sc.scrollLeft=i*sc.clientWidth; lbCount(); });
}
function lbDrop(d){
  var lb=document.getElementById('lb'), sc=lb.querySelector('.lbs'), strip=lb.querySelector('.lbthumbs'), cur=lbIndex(), k=[].indexOf.call(sc.children,d);
  if(k<0||lbN<2) return;
  sc.removeChild(d); if(strip.children[k]) strip.removeChild(strip.children[k]);
  lbN--; if(lbN<2) strip.innerHTML='';
  [].forEach.call(strip.children,function(b,i){ b.dataset.lbi=i; b.setAttribute('aria-label','Photo '+(i+1)); });
  sc.scrollLeft=Math.min(lbN-1,k<cur?cur-1:cur)*sc.clientWidth; lbCount();
}
// The same photo elsewhere on the page, and the number on the Tiny preview
function photoGone(src,id){
  [].forEach.call(document.querySelectorAll('img[data-photo]'),function(im){
    if(im.src!==src) return;
    var sec=im.closest('section.person'); im.remove(); if(!sec) return;
    var b=sec.querySelector('.tph'), left=sec.querySelectorAll('.tacts img[data-photo]'); if(!b) return;
    if(!left.length) return b.remove();
    var n=b.querySelector('i'), th=b.querySelector('img');
    if(n){ if(left.length>1) n.textContent=left.length; else n.remove(); }
    if(!th||th.src===src){ if(th) th.remove(); th=document.createElement('img'); th.alt=''; th.src=left[0].src; b.insertBefore(th,b.firstChild); }
    b.setAttribute('aria-label','See '+(left.length===1?'the photo':left.length+' photos'));
  });
  send('photo-dead',{url:src,id:id||''});
}
function closePhotos(){ zReset(false); Z.img=null; document.getElementById('lb').hidden=true; document.body.style.overflow=''; }
// ── photo zoom: pinch, double-tap, and drag while zoomed ──
var Z={s:1,x:0,y:0,img:null};
function zSc(){ return document.querySelector('#lb .lbs'); }
function zCurrent(){ var sc=zSc(); var i=Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth)); return sc.querySelectorAll('.lbi img')[i]||null; }
function zApply(anim){
  if(!Z.img) return;
  Z.img.style.transition=anim?'transform .22s ease-out':'none';
  Z.img.style.transform='translate('+Z.x+'px,'+Z.y+'px) scale('+Z.s+')';
  var zoomed=Z.s>1.01; zSc().style.overflowX=zoomed?'hidden':''; document.getElementById('lb').classList.toggle('zoomed',zoomed);
}
function zClamp(){ if(!Z.img) return; var mx=(Z.s-1)*Z.img.clientWidth/2, my=(Z.s-1)*Z.img.clientHeight/2; Z.x=Math.max(-mx,Math.min(mx,Z.x)); Z.y=Math.max(-my,Math.min(my,Z.y)); }
function zReset(anim){ Z.s=1; Z.x=0; Z.y=0; zApply(anim); }
function zToggleAt(px,py){
  Z.img=zCurrent(); if(!Z.img) return;
  if(Z.s>1.01){ zReset(true); return; }
  var r=Z.img.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, s=2.5;
  Z.s=s; Z.x=(px-cx)*(1-s); Z.y=(py-cy)*(1-s); zClamp(); zApply(true);
}
(function(){
  var lb=document.getElementById('lb'), sc=lb.querySelector('.lbs');
  var P=null, T=null, pinched=false, lastTap=0, lastX=0, lastY=0;
  sc.addEventListener('scroll',function(){ lbCount(); if(Z.img&&Z.s>1.01&&zCurrent()!==Z.img) zReset(false); },{passive:true});
  sc.addEventListener('touchstart',function(e){
    Z.img=zCurrent(); if(!Z.img) return;
    if(e.touches.length===2){
      var a=e.touches[0], b=e.touches[1], r=Z.img.getBoundingClientRect();
      P={d0:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1, s0:Z.s, x0:Z.x, y0:Z.y,
         cx:r.left+r.width/2-Z.x, cy:r.top+r.height/2-Z.y, mx:(a.clientX+b.clientX)/2, my:(a.clientY+b.clientY)/2};
      pinched=true; T=null;
    } else if(e.touches.length===1){
      var t=e.touches[0]; T={x:t.clientX,y:t.clientY,x0:Z.x,y0:Z.y,moved:false}; pinched=false;
    }
  },{passive:true});
  sc.addEventListener('touchmove',function(e){
    if(P&&e.touches.length===2){
      e.preventDefault();
      var a=e.touches[0], b=e.touches[1], d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      var s=Math.max(1,Math.min(4,P.s0*d/P.d0)), mx=(a.clientX+b.clientX)/2, my=(a.clientY+b.clientY)/2;
      var px=(P.mx-P.cx-P.x0)/P.s0, py=(P.my-P.cy-P.y0)/P.s0;
      Z.s=s; Z.x=mx-P.cx-s*px; Z.y=my-P.cy-s*py; zClamp(); zApply(false); return;
    }
    if(T&&e.touches.length===1){
      var t=e.touches[0], dx=t.clientX-T.x, dy=t.clientY-T.y;
      if(Math.abs(dx)>8||Math.abs(dy)>8) T.moved=true;
      if(Z.s>1.01){ e.preventDefault(); Z.x=T.x0+dx; Z.y=T.y0+dy; zClamp(); zApply(false); }
    }
  },{passive:false});
  sc.addEventListener('touchend',function(e){
    if(P){ if(e.touches.length<2){ P=null; if(Z.s<1.05) zReset(true); } return; }
    if(!T) return;
    var t=e.changedTouches[0], now=Date.now(), dy=t.clientY-T.y, dx=t.clientX-T.x;
    if(!T.moved&&!pinched){
      if(now-lastTap<300&&Math.abs(t.clientX-lastX)<30&&Math.abs(t.clientY-lastY)<30){ zToggleAt(t.clientX,t.clientY); lastTap=0; }
      else { lastTap=now; lastX=t.clientX; lastY=t.clientY; }
    } else if(Z.s<=1.01&&!pinched&&dy>110&&Math.abs(dx)<60) closePhotos();   // swipe down closes when not zoomed
    T=null;
  },{passive:true});
  sc.addEventListener('dblclick',function(e){ zToggleAt(e.clientX,e.clientY); });
})();
document.addEventListener('click',function(e){
  var fx=e.target.closest('[data-expand],[data-expandp]');
  if(fx&&!e.target.closest('button,[data-photo],[data-athlete],input,textarea,select')){
    if(fx.dataset.expand!==undefined){ var art=fx.closest('.act'); var on=art.classList.toggle('open'); var hd=art.querySelector('.ah'); if(hd) hd.setAttribute('aria-expanded',on); }
    else { var sec=fx.closest('section.person'), box=sec.querySelector('.tacts'); box.hidden=!box.hidden; sec.classList.toggle('open',!box.hidden); var pn=sec.querySelector('.pn'); if(pn) pn.setAttribute('aria-expanded',!box.hidden); }
    return;
  }
  var t=e.target.closest('button,[data-open],[data-photo],[data-athlete],[data-detail]'); if(!t) return;
  if(t.dataset.tphotos){ var tset=[].slice.call(t.closest('section.person').querySelectorAll('.tacts img[data-photo]')); if(tset.length) openPhotos(tset[0],tset); return; }
  if(t.dataset.tcomment){ var tart=document.querySelector('.act[data-id="'+CSS.escape(t.dataset.tcomment)+'"]'); if(tart) openComposer(tart); return; }
  if(t.dataset.act==='sp-open') return openStylePop();
  if(t.dataset.act==='sp-hide'||t.dataset.act==='sp-close') return hideStylePop();
  if(t.dataset.act==='sp-stop') return styleStop();
  if(t.dataset.detail) return openDetail(t.dataset.detail);
  if(t.dataset.mine) return openMine(t);
  if(t.dataset.act==='mine-photo') return openMine(t.parentNode.querySelector('.mt'),'photo');
  if(t.dataset.clike!==undefined) return likeMine(t);
  if(t.dataset.act==='mine-close') return closeMine();
  if(t.dataset.act==='usage-yes'||t.dataset.act==='usage-no'){ send('usage-consent',{on:t.dataset.act==='usage-yes'?'1':'0'}); var ua=document.getElementById('usageask'); if(ua) ua.remove(); toast(t.dataset.act==='usage-yes'?'Thank you! Change it any time in Settings.':'No problem. Nothing is shared.'); return; }
  if(t.dataset.act==='story') return openStory(false);
  if(t.dataset.act==='story-again') return openStory(true);
  if(t.dataset.stw){ if(STORYBUSY) return; STORYTWEAK=t.dataset.stw; return openStory(true); }   // one rewrite with that tweak; Settings keeps the instructions
  if(t.dataset.slang){   // the story in another language: remembered, and written straight away
    if(STORYBUSY||t.classList.contains('on')) return;
    STORYLANG=t.dataset.slang; send('setstorylang',{lang:STORYLANG}); return openStory(true);
  }
  if(t.dataset.act==='story-close') return closeStory();
  if(t.dataset.act==='story-share'){ if(STORY) send('share',{text:storyText()}); return; }
  if(t.dataset.act==='story-comic-share') return comicShare(t);
  if(t.dataset.act==='story-image') return comicPicker(t);
  if(t.dataset.cstyle) return storyImage(t,t.dataset.cstyle);
  if(t.dataset.act==='comic-go') return comicDraw(true);
  if(t.dataset.act==='comic-back'){ var cpb=document.querySelector('#storysheet [data-act="story-image"]'), cpo=document.getElementById('cpick'); if(cpo) cpo.remove(); if(cpb) comicPicker(cpb); return; }
  if(t.dataset.cwidea!=null){ var cw=document.getElementById('cwish'), idea=CW_IDEAS[+t.dataset.cwidea]; if(cw&&idea){ var cur=cw.value.trim(); cw.value=cur?(cur.indexOf(idea[1])>=0?cur:cur+'. '+idea[1]):idea[1]; } return; }
  if(t.dataset.act==='mine-all'){ MINEVIEW='kudos'; renderMine(); var sb=document.querySelector('#msheet .msb'); if(sb) sb.scrollTop=0; return; }
  if(t.dataset.act==='mine-back'){ paKeep(); MINEVIEW='main'; renderMine(); return; }
  if(t.dataset.act==='post-open'){ MINEVIEW='post'; if(POST&&MINE&&POST.id===MINE.id&&!POST.err&&!POST.needKey) renderPost(); else postIdeas(); var pb=document.querySelector('#msheet .msb'); if(pb) pb.scrollTop=0; return; }
  if(t.dataset.act==='post-again') return postIdeas();
  if(t.dataset.act==='post-save') return postSave();
  if(t.dataset.act==='post-copy'){ paKeep(); if(POST) send('post-copy',{text:(POST.title||'')+(POST.desc?'\\n\\n'+POST.desc:'')},function(ok){ if(ok) toast('Copied'); }); return; }
  if(t.dataset.ptitle!=null){ paKeep(); if(POST){ POST.title=(POST.titles||[])[+t.dataset.ptitle]||POST.title; renderPost(); } return; }
  if(t.dataset.pdesc!=null){ paKeep(); if(POST){ POST.desc=(POST.descriptions||[])[+t.dataset.pdesc]||POST.desc; renderPost(); } return; }
  if(t.dataset.act==='photo-open'){ MINEVIEW='photo'; if(PHOTO&&MINE&&PHOTO.id!==MINE.id) PHOTO=null; renderPhoto(); var qb=document.querySelector('#msheet .msb'); if(qb) qb.scrollTop=0; return; }
  if(t.dataset.act==='photo-pick') return photoPick(t.dataset.src,+t.dataset.i||0,t.dataset.keep==='1');
  if(t.dataset.act==='photo-remove') return photoRemove(+t.dataset.i||0);
  if(t.dataset.act==='photo-again') return photoRun();
  if(t.dataset.act==='photo-mode'){ if(PHOTO&&PHOTO.busy) return; paKeep(); PHOTOMODE=t.dataset.mode; return renderPhoto(); }   // nothing is made until you tap the button
  if(t.dataset.phidea!=null){ paKeep(); var idea=(photoMode()==='ai'?PA_IDEAS:PA_IDEAS_CLEAN)[+t.dataset.phidea]; if(PHOTO&&idea){ PHOTO.tw=PHOTO.tw||{}; var md=photoMode(), cur=String(PHOTO.tw[md]||'').trim(); PHOTO.tw[md]=cur?(cur.indexOf(idea[1])>=0?cur:cur+', '+idea[1].toLowerCase()):idea[1]; renderPhoto(); } return; }
  if(t.dataset.act==='photo-other'){ if(PHOTO&&PHOTO.busy) return; PHOTO=null; return renderPhoto(); }
  if(t.dataset.act==='photo-share') return photoShare();
  if(t.dataset.act==='photo-view') return photoView(t.dataset.which||'orig');
  if(t.dataset.act==='photo-view-close') return photoViewClose();
  if(t.dataset.act==='mine-strava'){ if(MINE) send('activity',{id:MINE.id}); return; }
  if(t.dataset.act==='det-close') return closeDetail();
  if(t.dataset.act==='det-app') return send('activity',{id:document.getElementById('det').dataset.id});
  if(t.dataset.act==='det-web'){ var did=document.getElementById('det').dataset.id; closeDetail(); return send('view',{id:did,y:Math.round(window.scrollY)}); }
  if(t.dataset.act==='open-here'||t.dataset.act==='open-app'||t.dataset.act==='sheet-close'){
    var sh2=document.getElementById('sheet'), aid=sh2.dataset.id; sh2.hidden=true;
    if(t.dataset.act==='open-here') send('view',{id:aid,y:Math.round(window.scrollY)});
    if(t.dataset.act==='open-app') send('activity',{id:aid});
    return;
  }
  if(t.dataset.athlete) return send('athlete',{id:t.dataset.athlete});
  if(t.dataset.photo) return openPhotos(t);
  if(t.dataset.lbi!==undefined) return lbGo(+t.dataset.lbi);
  if(t.dataset.day!==undefined){
    if(t.classList.contains('on')) return;
    document.querySelectorAll('.day').forEach(function(b){ b.classList.toggle('on', b===t); });
    document.body.classList.add('loading'); toast('Loading '+t.textContent);
    return send('day',{back:t.dataset.day});
  }
  if(t.dataset.kudo) return kudo(t);
  if(t.dataset.open) return send('open',{url:t.dataset.open});
  if(t.dataset.lang){
    var langSame=aiLang===t.dataset.lang;
    document.querySelectorAll('.lng[data-lang]').forEach(function(b){ b.classList.toggle('on', b.dataset.lang===t.dataset.lang); });
    aiLang=t.dataset.lang; send('setlang',{lang:aiLang});
    if(!langSame) reshape(t);
    return;
  }
  if(t.dataset.act==='emoji-ideas') return emojiIdeas(t);
  if(t.dataset.suggest) return t.classList.contains('again')&&t.closest('.aiz.emo')?emojiIdeas(t):suggest(t);
  if(t.dataset.act==='cs-close') return closeComposer();
  if(t.dataset.mode) return setMode(t.dataset.mode, t);
  if(t.dataset.sug!==undefined){
    var ta=t.closest('.cbox').querySelector('textarea'); pick=t.textContent;
    if(t.classList.contains('em')){ var typed=ta.value.trim(); if(typed!==ta.dataset.picked) ta.dataset.draft=typed; if(ta.dataset.draft) pick=ta.dataset.draft+' '+pick; }   // added to what you typed
    ta.value=pick; ta.dataset.picked=pick;
    t.parentNode.querySelectorAll('.sug').forEach(function(b){ b.classList.toggle('picked', b===t); });
    var cpost=document.querySelector('#csheet .cpost'); if(cpost&&cpost.textContent==='Post') cpost.disabled=false;
    ta.focus(); return;
  }
  if(t.dataset.comment){
    var box=t.closest('.cbox')||(t.closest('#csheet')&&t.closest('#csheet').querySelector('.csb .cbox')),ta=box.querySelector('textarea'),text=ta.value.trim(),id=t.dataset.comment;
    if(!text) return;
    t.disabled=true; t.textContent='…';
    if(document.activeElement) document.activeElement.blur();
    var det=document.getElementById('det');
    var cso=t.closest('#csheet');
    var who=t.closest('section.person')||(cso&&cso.dataset.pid?document.querySelector('section.person[data-pid="'+CSS.escape(cso.dataset.pid)+'"]'):null)||(t.closest('#det')&&det.dataset.pid?document.querySelector('section.person[data-pid="'+CSS.escape(det.dataset.pid)+'"]'):null);
    var flight=showSending(who, text);
    send('comment',{id:id,text:text},function(ok,msg){
      t.disabled=false; t.textContent='Post';
      if(ok){ ta.value=''; if(cso) closeComposer(true); else box.hidden=true; document.querySelectorAll('.act[data-id="'+CSS.escape(id)+'"] .cc').forEach(function(cc){ cc.textContent=(+cc.textContent||0)+1; }); }
      flight.finish(ok,msg);
    });
    return;
  }
  var act=t.dataset.act;
  if(act==='toggle-comment') openComposer(t.closest('.act'));
  if(act==='kudo-all') kudoAll(t);
  if(act==='emoji-open') emoOpen();
  if(act==='emo-close') emoClose();
  if(act==='emo-new'&&EMO&&!EMO.busy&&!EMO.sending) emoLoad();
  if(act==='emo-wait'&&EMO&&!EMO.sending){ EMO.wait=emoNextWait(EMO.wait); EMOJIWAIT=EMO.wait; if(SET&&SET.cfg) SET.cfg.emojiWait=EMO.wait; send('cfg',{k:'emojiWait',v:EMO.wait}); emoLoad(900); }
  if(act==='person') personOpen(t.dataset.epid,t.dataset.name);
  if(act==='notes') notesOpen();
  if(act==='notes-close') notesClose();
  if(act==='notes-retry') notesLoad();
  if(act==='notes-filter'){ NFILT=t.dataset.v; notesRender(true); }
  if(act==='note-go'&&NOTES&&NOTES.items[+t.dataset.i]) noteGo(NOTES.items[+t.dataset.i]);
  if(act==='person-close') personClose();
  if(act==='person-sent') personSent();
  if(act==='person-rule') personRuleSet(t.dataset.v);
  if(act==='emo-share'&&EMO&&!EMO.busy&&!EMO.sending){ EMO.share=+t.dataset.v; EMOJISHARE=EMO.share; if(SET&&SET.cfg) SET.cfg.emojiShare=EMO.share; send('cfg',{k:'emojiShare',v:EMO.share}); emoLoad(); }
  if(act==='emo-all'&&EMO&&!EMO.sending) emoSendAll();
  if(act==='emo-send'&&EMO&&!EMO.sending){ var er=emoRow(t.dataset.eid); if(er&&er.state!=='sending'&&er.state!=='sent') emoSendOne(er); }
  if(act==='emo-re'&&EMO&&!EMO.sending){ var eq=emoRow(t.dataset.eid); if(eq) emoAgain(eq); }
  if(act==='emo-rm'&&EMO&&!EMO.sending){ EMO.rows=EMO.rows.filter(function(r){ return r.id!==t.dataset.eid; }); EMO.armed=false; emoRender(); }
  if(act==='upd-now') updNow(t);
  if(act==='upd-later') updLater();
  if(act==='upd-close'){ var uo=document.getElementById('upd'); if(uo) uo.remove(); }
  if(act==='settings') openSettings();
  if(act==='cfgclose') closeSettings();
  if(act==='ai-open') window.__aiOpen();
  if(['look','toggle','cfgreset','cfgstep','cfgall','updcheck','bpabout','startlog','rules-reset','story-rules-reset','post-rules-reset','overlay-rules-reset','logout','cookie-paste','cookie-remove','story-tweak','style-clear','style-learn','style-stop','usage-test'].indexOf(act)>=0) cfgAction(t,act);
  if(act==='send-close') closeSending();
  if(act==='lb-close') closePhotos();
  if(act==='refresh'){ document.body.classList.add('loading'); toast('Refreshing'); send('refresh',{}); }
  // the login and error pages: "Log in to Strava" / "Open Strava" and "Try again" are handled by the app itself
  if(act==='login'||act==='retry'){ t.disabled=true; send(act,{}); setTimeout(function(){ t.disabled=false; },4000); }
});
// Safe start-up (app-blueprints · recipes/safe-startup). The page goes on screen first; Scriptable hands over the data
// once it has read it. The digest loads a new page for every screen: only the run's first page (the boot page, with the
// launch screen) waits for __boot; every later page is built inside the visible window and counts as booted.
window.__parts = [];
window.__booted = ${splash ? 'false' : 'true'};
window.__bootNote = function (title, detail) {
  var b = document.querySelector(".booting, .boot"); if (!b) return;   // the boot page's runner is this app's placeholder
  b.className = "booting note";
  b.innerHTML = "<b></b><span></span>" + (detail ? "<pre></pre>" : "");
  b.querySelector("b").textContent = title;
  b.querySelector("span").textContent = "Close Daily Digest and open it again. If it keeps happening, run the installer once more.";
  if (detail) b.querySelector("pre").textContent = detail;
};
setTimeout(function () { if (!window.__booted) window.__bootNote("Still loading…"); }, 25000);
document.addEventListener("visibilitychange", function () {   // coming back into view: redraw
  if (document.visibilityState !== "visible") return;
  var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight; d.style.transform = "";
});
window.__boot = function (st) {
  if (window.__booted) return;
  window.__parts = [];   // nothing comes in pieces here: the digest arrives as its own page
  window.__booted = true; window.__INIT = st;
  requestAnimationFrame(function () {   // make WebKit draw again once the data is in (helps if the window came up blank)
    var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight;
    requestAnimationFrame(function () { d.style.transform = ""; });
  });
  if (st && st.status) window.setStatus(st.status);
};
</script></body></html>`;
}

// ---------- run ----------
// A run marks itself as open while its window is on screen. A new run waits at most 1.5 s for an older
// window to close, then opens anyway: quick taps on the widget don't stack up copies (safe-startup).
const lockFm = FileManager.local();
const RUN_LOCK = lockFm.joinPath(lockFm.temporaryDirectory(), APP_ID + '-running');
let lockTimer = null;
const lockAge = () => { try { return lockFm.fileExists(RUN_LOCK) ? Date.now() - Number(lockFm.readString(RUN_LOCK)) : Infinity; } catch (e) { return Infinity; } };
const pause = ms => new Promise(r => Timer.schedule(ms, false, r));
async function waitForOtherWindow() { for (let waited = 0; lockAge() < 2500 && waited < 1500; waited += 300) await pause(300); }
function holdLock() {
  const beat = () => { try { lockFm.writeString(RUN_LOCK, String(Date.now())); } catch (e) {} };
  beat(); lockTimer = Timer.schedule(1000, true, beat);
}
function releaseLock() {
  if (lockTimer) { lockTimer.invalidate(); lockTimer = null; }
  try { if (lockFm.fileExists(RUN_LOCK)) lockFm.remove(RUN_LOCK); } catch (e) {}
}
// main() (the digest, its bridge and bootApp) is at the top of the script, under "main flow".

// ───────────── entry point (last, so every const above is initialised) ─────────────

await loadSettings();   // before every branch: app, widget and Shortcuts runs all use the saved choices
const wantsRefreshOnly = !!(qp.refresh || args.shortcutParameter === 'refresh');
// Settings are loaded above, before every branch; data is read in each branch that uses it.
if (config.runsInWidget || config.runsInAccessoryWidget) {
  await loadData();
  await runWidget();             // never builds or presents a WebView, Alert or QuickLook
} else if (wantsRefreshOnly) {
  // Reads no data file (the feed comes from Strava, the widget snapshot is local) and writes none, so no loadData().
  try { await refreshOnly(); } catch (e) { console.error(e); }
} else {
  aiMigrate(['strava-digest-openai-key'], LEGACY_AI_MODEL);   // 1.8.x kept one OpenAI key and model elsewhere
  try { await main(); }          // the widget's logo tile is cached 6 s after the first screen (bootApp)
  catch (e) {
    releaseLock();
    startLog('start-up failed: ' + (e.message || e));
    const a = new Alert(); a.title = 'Strava digest'; a.message = String(e.message || e);
    a.addAction('OK'); await a.present();
  }
}
Script.complete();
