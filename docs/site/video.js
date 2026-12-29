// Strava Daily Digest's intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the
// scenario's invented athletes and activities. The day's digest, emoji comments for half the people waiting, kudos to
// everyone, AI comment ideas for one run, then the day's story. The AI answers come from docs/site/scenario.js, so every
// recording is the same.
'use strict';
module.exports = {
  emulator: true,
  caption: "The day's digest, emoji comments, kudos to everyone, comment ideas for one run, then the day's story, sped up.",
  shot: { id: 'video' },
  settle: 3600,
  run: async (h) => {
    await h.wait(2400);
    await h.scrollTo(380, 2200); await h.wait(1600);
    await h.scrollTo(0, 1400); await h.wait(600);
    // 😀 emoji comments: a random half of the people waiting, picked by AI, checked, then sent all at once
    await h.tap('[data-act="emoji-open"]', 0);
    await h.until(`document.querySelectorAll('#esheet .emrow').length > 0 && !document.querySelector('#esheet .emrow.load')`, 15000);
    await h.wait(2600);
    await h.tap('#esheet [data-act="emo-all"]', 900);
    await h.tap('#esheet [data-act="emo-all"]', 0);
    await h.until(`/sent/.test((document.querySelector('#esheet .msf') || {}).textContent || '')`, 15000);
    await h.wait(1400);
    await h.tap('#esheet [data-act="emo-close"]', 700);
    // 👍 kudos to everyone
    await h.tap('.allk:not(.emo)', 450); await h.tap('.allk:not(.emo)', 0); await h.wait(3600);
    await h.tap('.act[data-id="9100107"] [data-act="toggle-comment"]', 900);
    await h.tap('#csheet .sgo', 0); await h.wait(5200);
    await h.tap('#csheet [data-act="cs-close"]', 900);
    await h.tap('[data-act="story"]', 0); await h.wait(3800);
    await h.scrollTo(420, 2400); await h.wait(3200);
  },
};
