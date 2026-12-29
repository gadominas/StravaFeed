// Strava Daily Digest's one-minute promo film (app-blueprints repo-site PROMO.md): Jonas, from the site's story, runs at
// six and follows a club that runs earlier; he'd rather not scroll past the same names all morning or write "nice run"
// again. The digest, 😀 emoji comments for half the people waiting, kudos to everyone, a comment idea, the day's story. The app's part is the real script in the Scriptable emulator with scenario.js's invented athletes and
// activities and its scripted AI answers; video.js's shot, with the photo scan held back a little so its sky shows.
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const video = require('./video');
const sc = require('./scenario');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// The scenario's own answer for Claude, with the photo scan held back as long as the take wants (SLOW.scan, ms)
const SLOW = { scan: 0 };
const claude = sc.fixtures(Object.assign({}, video.shot)).routes.find((r) => r.match === 'api.anthropic.com/v1/messages').respond;
const MARTA = '.act[data-id="9100107"]';

module.exports = {
  voice: 'af_heart',
  say: [['\\bJonas\\b', 'Yonas']],   // spelled for the voice; captions keep the real name
  tagline: ['Catch up.', 'Cheer.', 'Move on.'],
  shot: video.shot,
  settle: video.settle,
  routes: [{ match: 'api.anthropic.com/v1/messages', respond: async (req) => {
    if (SLOW.scan && /list what is in them/.test(String((req.json() || {}).system || ''))) await sleep(SLOW.scan);
    return claude(req);
  } }],
  site: {
    headline: 'Jonas catches up with his club in a minute',
    length: '1:04',   // the film is 63.9 s
    lead: 'He runs at six and follows a club that runs earlier. Everyone once on one page, an emoji comment for half of them, kudos in two taps, a comment better than “nice run”, and the day as a story.',
    label: 'Jonas opens the day\'s digest, sends emoji comments picked by AI to three friends, gives everyone kudos in two taps, picks an AI comment idea for Marta\'s sunrise run, and reads the day as a story',
    note: 'Strava Daily Digest\'s real screens, recorded in the Scriptable emulator with invented athletes and activities and the AI\'s answers scripted. The voice is synthetic. Not affiliated with Strava, Anthropic or OpenAI.',
  },
  intro: { question: 'Following a lot of people on Strava,<br>and no time to keep up?', vo: 'Following a lot of people on Strava, and no time to keep up? Meet Strava Daily Digest.', cue: 'Meet' },
  problem: {
    title: 'Meet Jonas.', line: 'He runs at six, and follows a club that runs earlier.',
    vo: 'Jonas runs at six. The forty people he follows start even earlier. Keeping up means scrolling past the same names, and thinking of something better than nice run. He\'d rather not.',
    props: [{ emoji: '🏃', label: 'Forty runners and riders', cue: 'forty' }, { emoji: '🌅', label: 'Up even earlier', cue: 'earlier' }],
    chores: [{ icon: '📜', text: 'Scrolling past the same names', cue: 'scrolling' }, { icon: '💬', text: 'Something better than “nice run”', cue: 'thinking' }],
    strike: 'not',
  },
  chapters: [
    { id: 'digest', kick: 'Catch up', title: 'Everyone, once.', line: 'One page a day: each person once, with the day\'s stats and photos.', min: 7,
      vo: 'He opens the day\'s digest: everyone he follows, once, with their stats and photos.',
      run: async (h) => {
        await h.wait(1600);
        await h.scrollTo(380, 2200);                                   // back to the top as the next chapter starts
      } },
    { id: 'emoji', kick: 'Cheer', title: 'An emoji for each.', line: '😀 Claude picks an emoji comment for half the people waiting. He checks, then sends.', min: 9,
      vo: 'Six still wait for his kudos. For three of them, Claude picks an emoji comment that fits each activity. He checks, and sends them all.',
      run: async (h) => {
        await h.scrollTo(0, 1000);
        await h.at(1700);
        await h.tap('[data-act="emoji-open"]', 0);                   // "For three of them, Claude picks…"
        await h.until(`document.querySelectorAll('#esheet .emrow').length > 0 && !document.querySelector('#esheet .emrow.load')`, 15000);
        await h.at(h.hold - 3300);                                     // "He checks, and sends them all"
        await h.tap('#esheet [data-act="emo-all"]', 600);
        await h.tap('#esheet [data-act="emo-all"]', 0);
        await h.until(`/sent/.test((document.querySelector('#esheet .msf') || {}).textContent || '')`, 15000);
      } },
    { id: 'kudos', kick: 'Cheer', title: 'Kudos to everyone.', line: 'Two taps: one kudos each, and a little celebration.', min: 6,   // long enough for "Kudos sent to 6!"
      vo: 'Then two taps, and all six get kudos.',
      run: async (h) => {
        await h.tap('#esheet [data-act="emo-close"]', 500);
        await h.tap('.allk:not(.emo)', 450);
        await h.tap('.allk:not(.emo)', 0);
      } },
    { id: 'ideas', kick: 'Comment', title: 'Better than “nice run”.', line: '✦ AI comment ideas from her stats, the weather and her photos.', min: 8,
      vo: 'Marta set two PRs at sunrise. Claude writes comment ideas from her stats, the weather and her photos. He picks one.',
      run: async (h) => {
        SLOW.scan = 1400;
        if (await h.page.evaluate(() => { const k = document.getElementById('kov'); return !!k && !k.hidden; })) await h.tap('#kov', 250);   // the celebration closes on a tap
        const y = await h.page.evaluate((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY - 160 : 600; }, MARTA);
        await h.scrollTo(y, 1100);
        await h.at(2300);
        await h.tap(`${MARTA} [data-act="toggle-comment"]`, 0);
        await h.at(3150);
        await h.tap('#csheet .sgo', 0);
        await h.until(`!!document.querySelector('#csheet .sug')`, 30000);
        SLOW.scan = 0;
        await h.at(h.hold - 1500);
        await h.tap('#csheet .sug', 300);
        await h.page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
      } },
    { id: 'story', kick: 'Move on', title: 'The day\'s story.', line: 'Everyone he follows, starring in one short story.', min: 7,
      vo: 'And the day comes back as one short story, starring everyone.',
      run: async (h) => {
        await h.tap('#csheet [data-act="cs-close"]', 600);
        await h.tap('[data-act="story"]', 0);
        await h.until(`!!document.querySelector('#storysheet .stb .sttitle')`, 30000);
        await h.at(4900);                                              // the cast stays in view while the voice says who stars
        await h.page.evaluate(() => { const b = document.querySelector('#storysheet .stb'); if (b) b.scrollTo({ top: 420, behavior: 'smooth' }); });
      } },
  ],
  cover: { shots: [{ id: 'emoji', at: 0.45 }, 'ideas'] },   // front: the emoji queue to check; back: the comment ideas
  outro: {
    vo: 'Strava Daily Digest. Catch up, cheer, move on. Free and open source, for your iPhone.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'Needs a Strava account · AI is optional, with your own Claude or OpenAI key'],
    url: 'gadominas.github.io/StravaFeed',
    fine: 'Invented athletes and activities, with the AI\'s answers scripted. Strava Daily Digest is not affiliated with Strava, Anthropic or OpenAI.',
  },
};
