<!-- header:start: repo-site/tools/header.js writes this block from docs/site/header.json -->
<div align="center">

<a href="#install"><img src="docs/banner.png" width="100%" alt="Strava Daily Digest: Catch up. Cheer. Move on. Your Strava following feed goes in, one tidy page per day with one-tap kudos and comment ideas comes out. Two iPhone screens show the daily digest and the day as a comic, with a route from a teal start dot to a rose finish dot."></a>

<h2>Your whole Strava feed, caught up in one page a day</h2>

Log in to Strava. Open today's page. Cheer your friends.

<a href="#install"><img src="docs/button-install.png" height="48" alt="Install Strava Daily Digest free"></a>&nbsp;&nbsp;<a href="CHANGELOG.md"><img src="docs/button-whats-new.png" height="48" alt="See what's new in Strava Daily Digest"></a>

<sub>Free · iPhone and iPad · Runs in the free Scriptable app · Needs a Strava account · AI is optional, with your own Claude or OpenAI key</sub>

[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fgadominas%2FStravaFeed%2Fmain%2Freleases.json&query=%24.releases%5B0%5D.version&label=version&color=FB7185&labelColor=0E1116&style=flat-square)](CHANGELOG.md)
[![Platform](https://img.shields.io/badge/iOS-Scriptable-171B22?style=flat-square&labelColor=0E1116)](https://apps.apple.com/app/scriptable/id1405459188)
[![AI](https://img.shields.io/badge/AI-Claude%20%7C%20OpenAI-171B22?style=flat-square&labelColor=0E1116)](#ai)
[![Blueprints](https://img.shields.io/badge/built%20with-app--blueprints-171B22?style=flat-square&labelColor=0E1116)](docs/BLUEPRINTS.md)
[![Last commit](https://img.shields.io/github/last-commit/gadominas/StravaFeed?style=flat-square&labelColor=0E1116&color=171B22&label=updated)](https://github.com/gadominas/StravaFeed/commits)
[![License](https://img.shields.io/badge/license-MIT-171B22?style=flat-square&labelColor=0E1116)](LICENSE)

</div>
<!-- header:end -->

> [!NOTE]
> Screenshots are rendered from the app's real interface with invented sample data. The athletes, activities, comments, weather and story are invented, the avatars are drawn initials, and the photos and route maps are drawn illustrations. The comic pages are the app's own output for that story. The video is recorded from the real script in the Scriptable emulator, not on a phone, with the same invented data and the AI's answers scripted, so every recording is the same.

> [!IMPORTANT]
> **Unofficial.** Not affiliated with Strava, Inc. Automated access may not be permitted by Strava's terms, so use it with your own account and at your own risk. See [Disclaimer](#disclaimer).

## See it in action

<p align="center">
  <a href="docs/media/intro.mp4"><img src="docs/media/intro-card.webp" width="31%" alt="Strava Daily Digest in action: the day's digest, emoji comments picked by AI for three people, kudos to everyone in two taps, AI comment ideas for one run, then the day's story"></a>
</p>
<p align="center"><a href="docs/media/intro.mp4"><b>▶ Watch the full intro</b></a> (0:45)</p>
<p align="center">Or take the tour, with a feed you can cheer yourself, on the <a href="https://gadominas.github.io/StravaFeed/"><b>Strava Daily Digest site</b></a>.</p>

## Screenshots

<p align="center">
  <img src="docs/screenshots/01-daily-digest.png" width="31%" alt="The digest for today: a header with the day switcher, a kudos-to-all button and the 😀 emoji comments button, your own activities on top with a 📸 on each, then the first athlete waiting for kudos with 😀 3d (her last emoji comment from you), stats, heart rate, weather, PRs and photos, and her 21.3 km highlighted with a 10K+ tag as a long run">
  <img src="docs/screenshots/02-ai-comment-ideas.png" width="31%" alt="The comment sheet for a friend's sunrise run, Post in its header, a 😀 Emoji button, three ideas by Claude with the emojis it spotted, and the tone, language and new-ideas row below">
  <img src="docs/screenshots/03-story-comic.png" width="31%" alt="The day's story as comic pages: a sun-burst cover titled The Great Thursday Relay with everyone starring, then a page with a caption box, a sunrise photo and a BAM! burst">
</p>
<p align="center">
  <img src="docs/screenshots/04-kudos-to-everyone.png" width="31%" alt="Kudos to everyone: six athletes' avatars in a circle around a big thumbs-up, each with a green check, and the title Kudos sent to 6">
  <img src="docs/screenshots/05-photo-scan.png" width="31%" alt="Comment ideas being written: the sun holds the photo being read, emojis for what was found rise up the screen and collect under the progress bar">
  <img src="docs/screenshots/06-days-story.png" width="31%" alt="The day's story sheet: Auto, EN and LT at the top, the cast with kudos rings, the title The Great Thursday Relay, the first paragraphs and a coast photo">
</p>
<p align="center">
  <img src="docs/screenshots/07-comic-looks.png" width="31%" alt="The end of the story with the Rewrite it buttons, and the comic picker: Drawn by AI, which needs an OpenAI key, and the quick templates Pop, Cool and Old paper">
  <img src="docs/screenshots/08-activity-details.png" width="31%" alt="The activity details sheet: stats, heart rate, the weather badge, PRs, the description, the route map and photos, with Open in Strava app and Strava website buttons">
  <img src="docs/screenshots/09-launch-screen.png" width="31%" alt="The launch screen: the route logo on a dark ground, the name Daily Digest and the tagline Catch up. Cheer. Move on.">
</p>
<p align="center">
  <img src="docs/screenshots/10-settings.png" width="31%" alt="Settings: Appearance with colour palettes, layout, text size and headline font, then the Digest switches">
  <img src="docs/screenshots/11-story-settings.png" width="31%" alt="Settings, The day's story: the instructions for the story with a character count, and the one-tap tweak buttons below">
  <img src="docs/screenshots/12-ai-settings.png" width="31%" alt="AI settings: the Claude key in use shown masked, the model picker, the OpenAI card without a key, and the start of token usage">
</p>
<p align="center">
  <img src="docs/screenshots/13-update-offer.png" width="31%" alt="The update sheet for version 1.50.0, Emojis, photo previews and staying logged in, with three highlights, Update now and Later, remind me in 2 days">
  <img src="docs/screenshots/14-dark-mode.png" width="31%" alt="The digest in dark mode with the Tiny layout: one line per athlete with a country flag, the weather, a comment button with the days since your last emoji comment, a photo preview with its count and a round kudos button; runs of 10 km or more have their distance highlighted">
  <img src="docs/screenshots/15-kudos-widget.png" width="31%" alt="The medium kudos widget: 6 people waiting, with Jonas, Tomas and Ada listed with their sports">
</p>
<p align="center">
  <img src="docs/screenshots/16-posting-assistant.png" width="31%" alt="The posting assistant on your Morning Run: five title ideas with River path, sub 5 picked, three description ideas, and Save to Strava">
  <img src="docs/screenshots/17-clean-stats.png" width="31%" alt="Stats on a photo: Clean stats chosen, the original lake photo beside the same photo with distance, pace and time, and a box for your wishes">
  <img src="docs/screenshots/18-comic-wishes.png" width="31%" alt="Drawn by AI asks how the comic should go: Detective noir: who stole the kudos? typed in, more ideas to tap, and Draw the comic">
</p>
<p align="center">
  <img src="docs/screenshots/19-emoji-comments.png" width="31%" alt="Emoji comments: 3 of 6 people waiting for your kudos picked at random, with 🕓 No emoji for 2d, each with emojis chosen by Claude for their activity and when they last got an emoji from you, buttons to swap, leave out or send one, and Send all 3">
  <img src="docs/screenshots/20-ai-photo.png" width="31%" alt="Photo redesign opened from the 📸 on your Morning Run: a photo picked, the wish Retro 80s poster, add a funny quote, Redesign my photo with Go, and more ideas to tap">
</p>

## Highlights

- **One page per day.** Each person you follow appears once, with all of that day's activities underneath and the numbers that matter at the top: distance, pace or speed, time, elevation, heart rate, weather, PRs, achievements and photos.
- **AI comment ideas.** 💬 opens a composer with one **✨ Suggest comments** button. Ideas are built from everything the activity page knows: stats and telemetry (elapsed time, climbing, cadence, power, calories, race or not), the weather, the description and the comments already on it, plus up to three photos. While they are written, what was spotted rises up the screen as emojis (🐕 🌧️ 🌅). Then a tone (✨ My style, Funny, Energetic, Serious, Funky) or language (Auto, EN, LT) reshapes them in one tap.
- **😀 Emoji ideas for one activity.** Next to **✨ Suggest comments**, **😀 Emoji** picks six emoji-only comments for that activity, also when it already has your kudos. ↻ brings others; what you've typed stays in front of the emoji.
- **📷 Photos in Tiny.** In the Tiny layout, whoever shared photos has a small preview on their line; tap it to see them all full screen.
- **😀 Emoji comments.** Next to **👍 All**, **😀** gives a random share (half by default) of the people still waiting for your kudos an emoji-only comment picked by AI from each activity: sport, time of day, weather, distance, climbing, PRs and photos. Review the queue (change an emoji, ask for another, leave someone out), then send one by one or all at once.
- **🔔 Notifications.** The bell in the header shows how many are new. Tap it to see who gave you kudos, who commented, who liked your comments and who started following you, by day, with a filter for each kind. Tap one to open the activity. Opening the list marks them read on Strava too. The digest keeps the last 400 it has seen in its own folder (`notifications.json`), so the list grows beyond what Strava shows; logging out clears it.
- **🕓 Not the same people every day.** Each person's line shows when they last got an emoji comment from you (😀 2d). In the emoji sheet, 🕓 leaves out whoever had one in the last 1, 2, 3 or 5 days (2 to start with; the last tap is anyone). Emoji comments you sent from the Strava app are found too: once a day the digest quietly reads the comments on the last five days. If it misses one, tap the 😀 and **I already sent one today**.
- **🏃 Long runs stand out.** The distance of a run of 10 km or more is highlighted, with a 10K+ tag next to the 5 AM club. **Settings › Highlight runs from** sets your own number; 0 turns it off.
- **🚫 People you leave out.** Tap the 😀 by someone's name (in Tiny: unfold their line), or a name in the emoji sheet, and choose *Kudos and emojis*, *Kudos only* or *Neither*. Whoever gets neither moves to a **Left out** group and isn't part of 👍 All, the emoji sheet or the widget's count; their own 👍 and 💬 still work. **Settings › People** lists them. Names, dates and choices are kept only in the app's own folder (`people.json`).
- **Posting assistant for your own activities.** Tap one of **Your activities** › **✨ Title & description** for title and description ideas written as you, from everything the activity page knows (stats, splits, weather, photos and Strava's own insights such as Athlete Intelligence), then **Save to Strava**. **📸 Photo with your stats** (also one tap away: the 📸 on each of your activities) takes up to 4 photos from Photos, the camera or the activity (they become one poster) and either **🎨 redesigns it with AI** (OpenAI's image model repaints the whole photo into a poster of the activity with every number worth showing) or adds **📊 clean stats** on top, the way your instructions in **Settings › Posting assistant** and your wishes for this photo say. Nothing is drawn until you tap the big button; the original and the result then show side by side (tap one for full screen, tap again to compare), and you can ask for changes, then save or share it.
- **The day's story, as a comic.** Tap **📖** before **Today** and the AI writes one funny story starring everyone in the day's digest, those waiting for your kudos and those who already have it. It looks at up to three photos per person and weaves them in. Tap **💥 Comic** › **✨ Drawn by AI**, say how the comic should go first (tap an idea or write your own; your wishes drive the plot and every page, and are kept for next time), then **Draw the comic**: the pages are drawn in full by OpenAI's GPT Image model, planned from the story, your wishes and your story instructions: panels, cartoon friends based on their profile pictures, the day's photos redrawn as scenes, speech bubbles and lettering (needs an OpenAI key; about a minute per page). While it works, a full-screen comic factory shows the cast, the locations, the script and the storyboard, and each page flips over as it is drawn. Or pick a quick template look (**💥 Pop**, **😎 Cool** or **📜 Old paper**) and it becomes comic pages (1080×1350 each): a cover with the title and the cast, panels with caption boxes, photos and sound effects, and THE END with a QR code back to this page. When the pages are ready, the share sheet opens by itself, to save them all to Photos in one go or share them anywhere; **📤 Share comic** opens it again.
- **The story your way.** It is written in the language set in Settings; tap **Auto**, **EN** or **LT** at the top of the story to rewrite it in another. Its tone, length and style follow your own instructions in **Settings › The day's story**, with one-tap lines (⚡ More energetic, 🎯 More specific, 😂 Funnier, 💬 More dialogue, ✂️ Shorter, 📖 Longer, 🫶 Gentler); the same buttons under a story rewrite just that one.
- **Kudos to everyone, in two taps.** **👍 All** sits in the pinned header. Tap it, then **Send?**, and each person in the day's digest gets one kudos, with a small celebration as Strava confirms each one.
- **Waiting for kudos first, early risers on top.** Each day is split into people still waiting for your kudos and people you've already cheered, each with a count. In both, early risers come first (earliest first), then people who posted photos, then everyone else, newest first.
- **One kudos per person.** When someone logs several activities, only their main one gets the kudos, so you never spam a friend's notifications. You can still give kudos to any activity on its own.
- **Comments that sound like you.** Write your instructions once in Settings, and let **Learn my style** study your own past comments. Your learned style and your latest posted comments go into every idea: ✨ My style writes the way you do, and the other tones keep your habits. It opens friends' activities one by one until it has the number you set, up to 50, so it can take a few minutes. It runs in a window you can hide (a small ✍️ pill brings it back) while the words and emojis it finds float up; keep the app open until it is done.
- **Weather and country.** Each activity shows the weather it was done in (Strava's own, or from Open-Meteo for the hour it started) and the Tiny layout adds the country with its flag and a 💬 to comment straight from the line.
- **Early-riser badges.** The 🦉 4 AM, 🌙 5 AM and 🌅 6 AM clubs get a 4 AM, 5 AM or 6 AM tag on their profile photo and a badge on the activity, and the day's summary counts the early risers.
- **Photos and details in place.** Full-screen photos with swipe and zoom, and a details sheet with the route map (drawn from Strava's route line when there's no map picture), every stat, PRs, the weather, the description and photos.
- **Your activities on top.** Your latest activities sit above everyone else's, side by side (three across; swipe for more), and never in the feed itself. Tap one to see who gave kudos, read the comments and like them.
- **Kudos widget, launch screen, settings, updates.** A Home Screen and Lock Screen widget shows who is still waiting for your kudos; the digest opens on its logo; colours, layout and text size are in Settings; new versions are offered in the app.

## Install

1. Get **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)** (free) on your iPhone or iPad.
2. In Scriptable, tap **+**, paste these two lines, name the script *Strava Daily Digest Installer*, and tap **▶**:
   ```js
   const code = await new Request("https://raw.githubusercontent.com/gadominas/StravaFeed/main/install.js").loadString();
   await eval("(async () => {" + code + "\n})()");
   ```
3. Tap **Open Strava Daily Digest** and log in to Strava once (see [First run](#first-run)).

To update, tap **Update now** when Strava Daily Digest offers a new version, or run *Strava Daily Digest Installer* again. Your settings are kept.

<details>
<summary><b>Install by hand</b></summary>

Rather not use the loader? Paste [`install.js`](install.js) or [`Strava Daily Digest.js`](Strava%20Daily%20Digest.js) into a new script in Scriptable yourself.

</details>

What else you need:

- **A Strava account** that follows other athletes. A free account is enough; no Strava subscription is needed.
- **Optional: the Strava app**, if you want to open posts there.

## How to use it

### First run

1. Run **Strava Daily Digest**.
2. If you aren't logged in yet, tap **Log in to Strava** and sign in with your email and password, or with the code Strava emails you. Google and Apple sign-in usually don't work inside embedded browsers.
3. The digest opens by itself once you're logged in. Later runs go straight to your feed for as long as Strava keeps you logged in; Strava's login currently ends when iOS closes Scriptable in the background, and then you log in again (your email is filled in).

### Everyday use

| To… | Do this |
|---|---|
| Switch day | Tap **Today** or **Yesterday** in the header, which stays at the top while you scroll (Settings › Digest › Days in the header adds earlier days) |
| Give kudos to one person | Tap **👍 Kudos** on their card. Only their main activity gets it. |
| Give kudos to everyone | Tap **👍 All** in the header, then **Send?** to confirm |
| Give kudos to a specific activity | Tap 👍 on that activity |
| Comment | Tap 💬, write a comment, then tap **Post** |
| Get comment ideas | Tap 💬, then **✨ Suggest comments**. Tap an idea, edit it and **Post**. To reshape the ideas, tap a tone (✨ 😂 ⚡ 🎯 🕺) or a language (**Auto** follows the activity title, **EN**, **LT**), or ↻ for a fresh set. Text already in the box is used as your idea. |
| Read the day's story | Tap **📖** at the left of the day switcher; tap **🔁 Another take** for a new one, **EN** or **LT** at the top to rewrite it in that language, or **Share** to send it |
| See photos | Tap a photo, then swipe left or right or tap a thumbnail. Double-tap or pinch to zoom, and tap **✕ Close photo** to go back. |
| See activity details | Tap the activity title or **↗** |
| Open in Strava | In the details sheet, tap **Open in Strava app** or **Strava website** (the website opens inside the digest, with **‹ Back to digest**) |
| See your own kudos and comments | Tap one of **Your activities** at the top; tap **See all** for everyone who gave kudos, or a heart to like a comment |
| Expand a line | In the Compact and Tiny layouts, tap a line to open the full activity in place |
| Reload | Pull the page down at the top, or tap **↻** |
| Change settings | Tap the sliders icon in the header and change what you need; it applies at once. Tap **Done** to close |

<details>
<summary><b>Why a digest</b></summary>

Once you follow more than a handful of people, the Strava feed turns into an endless scroll. The same friend shows up three times, the posts you care about are buried between them, and giving kudos means tapping your way through every single card.

Strava Daily Digest turns that feed into **one page per day**:

- Each person appears once, with all of that day's activities underneath.
- The numbers that matter sit at the top of each activity.
- Kudos and comments are a tap away.

The bigger your feed, the more time it saves.

</details>

<details>
<summary><b>Every feature, in detail</b></summary>

- **👍 Kudos to everyone, in two taps.** The **👍 All** button sits in the pinned header, so it's always within reach. Tap it, then tap **Send?** to give one kudos to each person in the day's digest. A little celebration follows: thumbs fly from the centre to each athlete's photo in a circle, and a ✓ appears on each one as Strava confirms.
- **📥 Waiting for kudos first.** Each day is split into two sections: people still waiting for your kudos at the top, and people you've already given kudos to below, each with a count.
- **☝️ One kudos per person.** When someone logs several activities, only their main one gets the kudos, so you never spam a friend's notifications. The main one is picked by most PRs first, then an early start, then achievements and distance. You can still give kudos to any activity individually.
- **✨ AI comment ideas.** Comment ideas built from the activity's real details: distance, pace, heart rate, PRs, early start, title and description. Pick ✨ My style or a mood (Funny, Energetic, Serious or Funky), choose English or Lithuanian, tweak the text, then post. Weather, telemetry and the comments already on the activity are read too. Settings › Comments sets how many ideas come back per tap (1 to 5, default 3).
- **💬 Comments that sound like you.** 💬 opens a composer with your draft and AI ideas. **Settings › Comment writing › Instructions for every AI comment** holds the rules every idea follows (the default: short, casual, specific comments as if typed on your phone, in the title's language), and **Learn my style** reads your own past comments so ✨ My style writes like you.
- **📅 One day at a time.** Pick Today or Yesterday from the header that stays pinned at the top while you scroll. Only the day you open is loaded.
- **👥 Grouped by athlete.** Each person gets one card holding all of their activities for that day, with totals.
- **📊 Key numbers up front.** Distance, pace or speed, time, elevation, heart rate, PRs and achievements, start date and time, and photos.
- **🌅 Early-riser badges.** Special badges for the 🦉 4 AM, 🌙 5 AM and 🌅 6 AM clubs, plus a daily count of early risers.
- **🖼 Photo viewer.** Tap a photo to view it full-screen without leaving the digest. Swipe left and right, or jump with the thumbnail strip. Double-tap or pinch to zoom, and close with the big **Close photo** button.
- **💬 Comment in place.** Write or pick a comment and post it without opening Strava. The screen locks while it's sending, with a little animation of your comment flying to your friend, and confetti when it lands.
- **🗺 Activity details.** Tap an activity's title or **↗** for a details sheet: route map, all stats, PRs, description, larger photos, kudos and comments. From there you can also open it in the Strava app or on Strava's website.
- **🏃 Your activities on top.** Your latest activities (up to three, from today and yesterday) sit above everyone else's, with the kudos and comments you received. Tap one to see who gave kudos, read the comments and like them, without opening the Strava app.
- **🔎 Peek, then expand.** In the Compact and Tiny layouts, every line shows distance, pace, trophies and photo counts. Tap to open the full activity in place. Tiny lines also have a 💬 that opens the comment sheet straight away, with the weather above it (🌧️ 8°) when Strava has it, and the country after the activity title (🇱🇹 Lithuania, or just the flag when the title is long).
- **⬇️ Pull to refresh.** Drag the digest down at the top to reload today's feed.
- **🏃 Fun loading screen.** While the feed loads, a runner collects posts onto a reading pile and a counter ticks up to the number of posts read.
- **⚡ Fast.** The window opens immediately and the day appears within seconds. Extra details such as heart rate and PRs fill in while you read.

</details>

## Widget

The kudos widget shows how many people are still waiting for your kudos today, under the Daily Digest logo on its dark tile. The medium size also lists up to three of them with their sport and early-riser badge; the large size lists more and adds the day's PRs and early risers. Lock Screen widgets come in inline, circular and rectangular kinds. Tapping it opens the digest. It is the shared [widgets](https://github.com/gadominas/app-blueprints/blob/main/blueprints/widgets.md) blueprint, so all the apps' widgets look alike.

1. Long-press the Home Screen, tap **Edit › Add Widget**, choose **Scriptable** and a size.
2. Long-press the widget, tap **Edit Widget**, set **Script** to *Strava Daily Digest* and **When Interacting** to *Run Script*.

Lock Screen widgets are added the same way under **Customize › Lock Screen**. Widgets can't use your Strava login, so the widget shows the summary the digest saves on this iPhone each time it loads today's feed and each time you give kudos. It never shows an error and works offline; when the summary is older than the time set in **Settings › Widget**, the bottom line turns amber and says when it was updated. **Settings › Digest › Names on the widget** turns the first names off.

To update it automatically, create a Shortcuts automation, for example at 8:00 and 18:00, with Scriptable's **Run Script** action. Choose *Strava Daily Digest*, set the parameter to `refresh`, and turn **Run In App** on.

## AI

AI is used for one thing: comment ideas. 💬 › **✨ Suggest comments** first has the AI name what is in the photos (one call, shown as emojis), then sends the activity's details to your provider and shows the ideas labelled **✨ Suggestions by Claude** (or OpenAI). **Learn my style** in Settings › Comment writing asks it once to describe how you write, from your own comments. Nothing runs in the background.

- **Your own key.** Open **Settings › AI settings**, add a [Claude](https://console.anthropic.com/settings/keys) or [OpenAI](https://platform.openai.com/api-keys) key, pick any model the key can use and tap **Test connection**. Each suggestion costs a tiny fraction of a cent.
- **Kept safe.** The key is typed into a native iOS prompt, stored in the iOS Keychain and sent only to its own provider. The app's page never sees it.
- **You see the cost.** **AI settings › Token usage** shows tokens per day, feature and model. API use is billed by the provider, separately from any chat subscription.
- **Optional.** Without a key the digest works as usual: the moods and ✨ buttons stay hidden and you write comments yourself.

## Settings

Tap the sliders icon at the top. Changes apply at once and are saved in `settings.json` in iCloud Drive › Scriptable › StravaFeed, so updates never reset them.

| Section | What you can change |
| --- | --- |
| Appearance | Colours (Auto or Ink, Sepia, Mint, Contrast, Slate, Night), layout (Comfortable, Compact, Tiny), text size (Small, Default, Large, Larger), headline font (Sans serif or Serif) |
| Digest | Load extra details (heart rate, PRs, start times, route maps), names on the widget |
| AI comments | AI settings (keys, models, token usage), default mood, language |
| Comment writing | Instructions for every AI comment (with Reset to default), comments read to learn your style, ✨ comment ideas per tap, Learn my style |
| Updates | Offer new versions, check now |
| Reading the feed, Digest, Widget, Account | Feed pages read for today, extra pages per earlier day, activities opened at once, time limits, days in the header, widget refresh and when it counts as out of date, your Strava athlete ID; each with Reset. **Log out of Strava** (two taps) signs the app out and forgets the account, keeping your settings, AI keys and learned style |
| Built with | The shared blueprints this app follows, with links (read-only) |

Two values stay in code, in the `DIGEST` block at the top of `Strava Daily Digest.js`: `DAYS_BACK` (the day shown first; you can also run the script with `?days=1`) and `DEBUG_DUMP` (saves the raw feed for troubleshooting).

## Updates and what's new

Strava Daily Digest checks this repository for a new version each time it opens. When one is out, a sheet shows its three best features with **Update now** and **Later**; Later hides the offer for two days. Your data and settings are kept. Every release is in [CHANGELOG.md](CHANGELOG.md). Tapping outside the sheet counts as Later, **Settings › Updates › Check for updates now** looks right away, and running the installer again also updates.

## Privacy and security

- **Everything runs on your phone.** There is no server in between, and nothing is collected unless you agree to share anonymous usage (below). Settings live in iCloud Drive › Scriptable › StravaFeed; the widget summary, AI settings and token usage stay in Scriptable's local storage on this iPhone.
- **Your Strava login** stays in Scriptable's private browser storage, exactly as if you had logged in to strava.com. **Settings › Account › Log out of Strava** ends it and forgets the account on this phone (its athlete ID and the widget's names); you can then log in with the same or another account.
- **Keep me logged in (experimental, off by default).** iOS ends the Strava login when it closes Scriptable. In **Settings › Account** you can paste Strava's login cookie (`_strava4_session`), copied from a computer, and the app puts it back when that happens. It gives full access to your Strava account, so treat it like a password. It is kept in the iOS Keychain, sent only to Strava, and never shown, logged or written to a file; once put back it sits among strava.com's cookies in Scriptable's browser storage, where scripts on Strava's own pages could read it until Strava renews it. **Remove** or **Log out of Strava** deletes it.
- **✨ Suggest** sends that one activity's details (title, stats, telemetry, weather, PRs, description, start time, the comments already on it with commenters' first names) and the athlete's first name, with your instructions, learned style and up to six of your latest posted comments as examples, to the provider marked “In use”, and only when you tap it. **Learn my style** sends only your own comments. Comments you post through the digest are kept (the latest 50) in `sent-comments.json` next to `settings.json` as examples of your style.
- AI keys stay in the iOS Keychain and are only sent to their own provider.
- **Weather.** When Strava has no weather for an activity, the app asks [Open-Meteo](https://open-meteo.com) (free, no account) for the hour it started. Only the start point rounded to about 1 km and the date are sent. It is part of **Load extra details**; turn that off and no weather is fetched.
- The update check only downloads `releases.json` from this repository.
- **Anonymous usage, only if you agree.** A one-time question (and **Settings › Privacy › Share anonymous usage**) decides whether the app sends anonymous counts to PostHog's US cloud: app opens, kudos given, comments posted, AI features used, stories made, the app version and a few display settings. Each event carries a random install ID made on your phone, not linked to Strava. Never sent: names, athlete IDs, comments, descriptions, photos or anything else from your feed. Turning it off stops sending and deletes the install ID.

## How it works

Strava's official API doesn't provide the feed of the people you follow, and it doesn't allow giving kudos or posting comments. So the digest uses your own logged-in strava.com session in a hidden browser view, making the same requests the Strava website makes when you use it. Comments are posted through Strava's own comment box on the activity page.

## Troubleshooting

| Problem | Try this |
|---|---|
| Login keeps being asked for | Log in with email and password or the emailed code, and wait until the Strava page finishes loading. If it worked and you're asked again later, iOS probably closed Scriptable in the background, which ends Strava's login; **Settings › Updates › Start-up log** says why. **Settings › Account › Keep me logged in** can bring the login back |
| A day shows nobody | Read the grey note under **Check again**: it shows how far the feed was read and why it stopped |
| An activity shows only a date, no time | Strava didn't share a start time; it usually appears once details finish loading |
| The Strava app says "Something went wrong" | Use the details sheet (tap the title or **↗**) instead. This is an issue in the Strava app when it's opened from a link. |
| The widget says "Open to load today" | Open the digest once today; the widget updates from it |
| "Comment not posted" | Check the activity in Strava before retrying, to avoid posting twice |
| ✨ Suggest fails or asks for a key | Open **Settings › AI settings**, tap **Test connection**, and replace the key with **Change key** if it was rejected |
| Learn my style finds too few comments | It says how many comments it read and whose name it looked for; comment a few more times, then try again |

If something breaks, open an issue with a screenshot of the error. Set `DEBUG_DUMP: true` to save the raw feed data, and attach it only after removing any names.

## Built with

- **[Scriptable](https://scriptable.app)** by Simon Støvring: one JavaScript file, a WebView for the interface.
- **[app-blueprints](https://github.com/gadominas/app-blueprints)**: the shared in-app updates, settings, AI configuration, launch screen and widgets that every one of these apps uses, so they look and behave alike. **Settings › Built with** lists the versions; [docs/BLUEPRINTS.md](docs/BLUEPRINTS.md) adds the deviations.
- **Your own Strava web feed**, read through your logged-in session (see [How it works](#how-it-works)). Header icons from [Feather](https://feathericons.com) (MIT).

Maintainers: release notes live in [`releases.json`](releases.json); see [docs/RELEASING.md](docs/RELEASING.md). Screenshots are regenerated with [repo-site](https://github.com/gadominas/app-blueprints/tree/main/repo-site) from [`docs/site/scenario.js`](docs/site/scenario.js).

## Disclaimer

- **Unofficial.** This project isn't affiliated with, endorsed by, or supported by Strava, Inc. "Strava" is a trademark of Strava, Inc.
- **It can break** when Strava changes its website. Updates will follow when that happens.
- **Intended for personal use.** Every kudos and comment is something you tap yourself; the script never acts on its own. Automated access may not be permitted by Strava's terms, so use it at your own risk.
- **Missing details.** Heart rate and other details only appear when the athlete shares them.

A personal project, provided as is, without warranty.

## More apps like this

<p>
  <a href="https://github.com/gadominas/StravaFeed"><img src="https://raw.githubusercontent.com/gadominas/StravaFeed/main/docs/icon-1024.png" width="44" alt="Strava Daily Digest"></a>&nbsp;
  <a href="https://github.com/gadominas/BlogPulse"><img src="https://raw.githubusercontent.com/gadominas/BlogPulse/main/docs/icon-1024.png" width="44" alt="BlogPulse"></a>&nbsp;
  <a href="https://github.com/gadominas/VisionX"><img src="https://raw.githubusercontent.com/gadominas/VisionX/main/docs/icon-1024.png" width="44" alt="VisionX"></a>&nbsp;
  <a href="https://github.com/gadominas/Go2FGym"><img src="https://raw.githubusercontent.com/gadominas/Go2FGym/main/docs/icon-1024.png" width="44" alt="Go2FGym"></a>&nbsp;
  <a href="https://github.com/gadominas/Tamo-"><img src="https://raw.githubusercontent.com/gadominas/Tamo-/master/docs/icon-1024.png" width="44" alt="Dienynas+"></a>&nbsp;
  <a href="https://github.com/gadominas/Reading-Stars"><img src="https://raw.githubusercontent.com/gadominas/Reading-Stars/main/docs/icon-1024.png" width="44" alt="Reading Stars"></a>
</p>

<sub>Strava Daily Digest · BlogPulse · VisionX · Go2FGym · Dienynas+ · Reading Stars, all single-file Scriptable apps built on the same blueprints.</sub>

## License

[MIT](LICENSE) © 2026 Gediminas Siutilas. Issues and pull requests are welcome: keep everything in a single Scriptable file, with no build step, and test on a real device.
