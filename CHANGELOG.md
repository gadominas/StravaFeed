# Changelog

All notable changes to Strava Daily Digest. Generated from `releases.json`; edit that file, not this one.

## 1.53.3 (2027-01-02): A slimmer long-run badge

- 🏃 **One line**: The green distance of a long run no longer breaks over two lines.
- 📏 **Level with the rest**: It's as tall as the pace and time beside it, so the numbers line up.
- 🔠 **At every text size**: Also with larger text, on small phones, and for 100 km and more.

**Changes**

- The highlighted distance uses slightly smaller text and less padding
- With larger text, the columns of numbers get wider too

**Fixes**

- On larger iPhones, “10.00 km” broke over two lines and pushed its label down

## 1.53.2 (2027-01-01): When Strava says too many

- ⏸ **Stops when Strava does**: After too many comments or kudos in a short time, sending stops, and the app says when to try again.
- 😀 **Your emojis stay ready**: Those not sent keep their emojis while the sheet is open, so you don't pick them again.
- 📷 **Missing photos are back**: Photos the app took for broken links show again.

**Changes**

- Strava's limit (HTTP 429) on comments, kudos and comment likes is explained in words; nothing more is asked for a minute
- Send all and 👍 All stop at the limit instead of trying everyone
- The start-up log notes how many people got an emoji comment before the limit
- Longer messages stay on screen longer

**Fixes**

- Each comment Strava refused for being too many was tried a second time through its page
- Photo links in encoded data on Strava's activity pages ran into each other and were left out as broken

## 1.53.1 (2026-12-31): Notifications you can read

- 📐 **Nothing overlaps any more**: Every notification takes the room its text needs, however long the list is.
- 🕗 **The time has its own place**: On the right of each notification, with the dot for new ones under it.
- 📏 **Easier to scan**: A thin line between notifications, at every text size and on small phones.

**Changes**

- Notifications: the time moved from under the text to a column on the right
- Notifications: a line between rows, and the filters scroll to the edge of the screen

**Fixes**

- With a long list, two-line notifications ran into the next one and covered the time
- The same squeeze can't happen in the app's other sheets

## 1.53.0 (2026-12-31): Your notifications, one tap away

- 🔔 **A bell for your notifications**: Who gave you kudos, commented, liked your comments or followed you, with the number of new ones.
- 🗂️ **Sorted for you**: By day, with a filter for kudos, comments, likes and followers.
- 👆 **Straight to it**: Tap one to open the activity it's about.

**Changes**

- 🔔 in the header, next to Settings, with the number of new notifications
- The list comes from Strava's own bell; opening it marks them read on Strava too
- The last 400 it has seen are kept in the app's folder, so the list grows beyond what Strava shows; logging out clears them
- Your activities of today and yesterday, and friends' on the page, open in the digest; everything else opens in Strava
- When Strava doesn't answer, the kept ones show, with Try again

## 1.52.0 (2026-12-30): Long runs, and emojis it missed

- 🏃 **Long runs stand out**: Runs of 10 km or more get their distance highlighted. Set your own number in Settings.
- 😀 **Finds emojis it missed**: Emoji comments sent before, or from the Strava app, now show on people's lines.
- 👆 **Sent one already?**: If one is still missing, tap the 😀 and choose I already sent one today.

**Changes**

- The distance of a run of 10 km or more is highlighted in every layout, with a 10K+ tag; Settings › Highlight runs from takes 1 to 100 km, 0 turns it off
- Emoji dates: the comments on the last five days' activities are read quietly once a day, and new ones each time you open the digest
- Someone found to have had an emoji lately leaves the emoji sheet while it's open
- “I already sent one today” in a person's 😀 sheet
- The start-up log says how many activities' comments could be read

**Fixes**

- The 😀 mark said “None yet” for people whose emoji was sent before 1.51.0 or from the Strava app
- The 💬 number could be too low when Strava's feed leaves comments out
- Emoji comments with a “!” or another punctuation mark count as emoji comments

## 1.51.0 (2026-12-30): Emojis, but not every day

- 😀 **When was the last one?**: Each person's line shows how many days ago they got an emoji from you.
- 🕓 **Give it a rest**: Tap 🕓 for 1, 2, 3 or 5 days: only people without an emoji for that long are picked.
- 🚫 **Leave people out**: Tap the 😀 by a name: kudos only, or no kudos and no emojis.

**Changes**

- The app remembers when each person last got an emoji comment from you, sent here or seen in the feed, and shows it on their line and in the emoji sheet
- 🕓 in the emoji sheet goes 1, 2, 3, 5 days, then anyone, and picks again; it starts at 2 days. Settings › Days between emoji comments takes any number up to 14
- Per person: Kudos and emojis, Kudos only, or Neither. Neither moves them to a “Left out” group, outside 👍 All, the emoji sheet and the widget's count; their own 👍 and 💬 still work
- Settings › People lists who is left out, and can add someone
- The emoji sheet says how many people were not picked, and why

## 1.50.1 (2026-12-28): No more broken photos

- 📷 **Only photos that open**: Photo links that lead nowhere are left out of the viewer.
- 🔢 **The right number**: The number on a Tiny preview counts only photos you can see.
- 📶 **Clear when offline**: If nothing loads, the viewer says so instead of showing a broken picture.

**Changes**

- Photo links are checked once in the background (headers only); dead ones are left out of the counts, the viewer, the story and what the AI looks at
- A link counts as dead only when another photo on the same server opened, so a bad connection never hides anyone's photos
- The start-up log notes the links left out and their shape, without what identifies the photo

**Fixes**

- The photo viewer could end on a broken picture (“?”), most often from the Tiny preview

## 1.50.0 (2026-12-28): Emojis, photo previews and staying logged in

- 😀 **Emoji ideas for anyone**: In the comment sheet, 😀 Emoji picks six emoji-only comments made for that activity.
- 📷 **Photos in Tiny**: See a friend's photo right on their line, and tap it to open them all full screen.
- 🍪 **Keep me logged in**: Experimental: save Strava's login cookie once and get your login back when iOS drops it.

**Changes**

- 😀 Emoji next to ✨ Suggest comments: six emoji-only ideas for one activity, with or without your kudos; ↻ brings others, and what you've typed stays in front of the emoji
- Tiny layout: a small photo preview with the number of photos, in place of the 📷 count; one tap opens them all full screen without unfolding the line
- Settings › Account › Keep me logged in (experimental, off by default): paste Strava's login cookie, copied from a computer; it's kept in the iOS Keychain and put back when iOS closed Scriptable. Remove and Log out of Strava delete it
- With a saved cookie, the app asks Strava every few hours whether it still works and keeps the renewed one when Strava sends it; the start-up log notes how long it lasts
- Comments made only of emoji no longer count towards Learn my style, wherever you write them
- New app tests 21 (Tiny photos) and 22 (emoji ideas), and more in 20 (staying logged in)

## 1.49.0 (2026-12-28): AI photo in one tap

- 📸 **AI photo in one tap**: The 📸 on each of your activities goes straight to Photo with your stats.
- 🎨 **Ready to redesign**: It opens in AI redesign: pick a photo, add a wish, tap Go.
- 🔎 **Why you were logged out**: The login page and the Start-up log now say why your Strava login ended.

**Changes**

- 📸 on every tile in Your activities opens Photo with your stats directly, in 🎨 AI redesign (📊 Clean stats without an OpenAI key); tapping the rest of the tile still opens the activity
- With two activities, the tiles are stacked like with three, so the button never covers the counts
- The start-up log says why a login ended: iOS closed Scriptable, Strava ended it, or the last login wasn't finished; the login page says so when it was iOS

**Fixes**

- Session notes: cookies are listed by name only on iOS, which doesn't tell how long they last (all of them were wrongly shown as “session”)
- Session notes: the first run after updating no longer claims that cookies were lost

## 1.48.1 (2026-12-28): Staying logged in

- 🔑 **Remember me, ticked**: On Strava's login page the app ticks “Remember me” or “Keep me signed in” when Strava offers it.
- ✉️ **Your email, filled in**: The email you typed last time is already in the box: a re-login is just the code.
- 🧾 **Session notes**: Settings › Updates › Start-up log now says when a session ended and which cookies survived.

**Changes**

- The start-up log notes every session: when you logged in, when it was last seen working, and whether the web view's session cookies and long-lived cookies survived since the last run (session cookies vanish when iOS closes Scriptable in the background)
- After logging in, it lists the login cookies Strava left readable and how long they last (names only, never values; needs iOS 18.4 or later)
- The email you type on Strava's login page is kept in the Keychain and filled in next time; logging out keeps it

## 1.48.0 (2026-12-28): Emoji comments

- 😀 **Emoji comments**: The 😀 button next to 👍 All gives a random half of the people waiting for your kudos an emoji comment picked by AI.
- 👀 **You review first**: Change any emoji, ask for another idea, leave someone out, then send one by one or all at once.
- 🎯 **Made for each activity**: Sport, time of day, weather, distance, climbing, PRs, photos and the title decide the emoji.

**Changes**

- 😀 next to 👍 All: picks a random share of the people waiting for your kudos (50% by default; 25, 50, 75 or 100% in the sheet, kept for next time, and in Settings › Comments) and asks the AI for one emoji-only comment for each
- Only activities without your kudos and without a comment from you are ever in the queue; anything that isn't an emoji is dropped from the AI's answer, and a missing one gets a fallback from the activity
- The queue: edit an emoji, 🔁 for a different idea, ✕ to leave someone out, ➤ to send one; 😀 Send all asks first, then sends one at a time and marks any Strava refuses so you can try again; 🎲 New pick picks other people
- Emoji comments don't count towards Learn my style; AI settings › Token usage lists them as Emoji comments
- New app test (19) covers the pick, the cleaning, editing, sending one and all, a refused comment, 100% and no AI key

## 1.47.0 (2026-11-22): A night run to open with

- 🏃 **A real runner**: The opening screens now show a runner with proper proportions and a full stride, kit and all.
- 🐕 **Company on the road**: A dog that won't give up, a pigeon that does, and a moon in a sweatband.
- 👍 **Kudos from the windows**: While your feed loads, neighbours hand out kudos and posts fly into the pile.

**Changes**

- Launch screen: under the logo and tagline, a night street rises in; the runner jogs in, the dog catches up and the lamp's pigeon flies off, all within the usual 2.4 seconds (tap still skips it)
- Loading screen: the stick figure is replaced by the same street; the runner carries a coffee, the skyline scrolls by, windows switch on and off, and kudos float up from them
- The runner: headband, tank top, shorts, socks and running shoes, with hips, knees, ankles, shoulders and elbows moving through a real running stride
- Reduce Motion keeps everything still

## 1.46.1 (2026-11-15): Comments read right

- 💬 **Comments read right**: Comments on your activities show their words again instead of “[object Object]”.

**Changes**

- Comment text is read in any shape Strava sends it: plain text, rich text, or parts with @mentions joined into one sentence
- A new app test (18) covers plain, rich and mention comments

**Fixes**

- Comments on your own activity showed “[object Object]” after Strava started sending comment text as rich text

## 1.46.0 (2026-11-09): Several photos, one poster

- 🖼 **Up to 4 photos**: Add more photos with ＋ and they become one poster of your activity.
- 🎨 **AI makes one poster**: 🎨 AI redesign gets every photo and arranges them as panels, a collage or one scene.
- 📊 **Clean stats on a collage**: 📊 Clean stats lays your photos out as a 1080 × 1350 collage and puts the numbers on it.

**Changes**

- 📸 Photo with your stats: after the first photo, a strip shows the poster's photos with ✕ to take one out, and ＋ Photos, ＋ Camera or the activity's own photos to add more, up to 4
- 🎨 AI redesign: the art director looks at all the photos and decides how they come together; all of them are uploaded to GPT Image for one portrait poster
- 📊 Clean stats: 2 photos side by side or stacked, 3 as one big and two small, 4 in a grid, each filling its panel; the AI places the stats looking at that collage
- Adding or removing photos starts nothing: the poster is made when you tap the button

## 1.45.0 (2026-11-08): Your comic, your plot

- ✍️ **Your wishes first**: Before AI draws a comic, say how it should go: a detective story, a space mission, you as the villain.
- 📤 **Straight to sharing**: When the comic is ready, the share sheet opens by itself.
- ✨ **A Share button that asks**: Until you share, 📤 Share comic glows and its icon bobs, so it's easy to find.

**Changes**

- 💥 Comic › ✨ Drawn by AI first asks “How should the comic go?”, with one-tap ideas (detective noir, superhero team-up, space mission, everyone as animals, action trailer, sitcom, make me the villain) and a Draw the comic button; your wishes drive the plot and every page, on top of the story instructions, and are kept for next time
- AI and template comics open the share sheet as soon as the pages are ready; 📤 Share comic then sits in its own full-width row above the story's buttons to share again
- A page that couldn't be drawn is mentioned under 📤 Share comic, where nothing covers it

## 1.44.1 (2026-11-08): Sharper comment instructions

- ✍️ **New default comment style**: Comment ideas notice big climbs, use every detail they get, and never call a walk a marathon.

**Changes**

- New default instructions for comment ideas: any information about the activity is used, high elevation gain is worth a mention, no playful-question style, the first name isn't rationed, and no marathon or half-marathon talk for walks
- If you never changed the comment instructions, they move to the new default; instructions you edited stay as they are (Reset to default in Settings brings the new text)

## 1.44.0 (2026-11-07): Built with, explained

- 🧩 **Know what's inside**: Tap any blueprint in Settings › Built with to see what it is, what it does, what it drives and why it matters.
- 📴 **Works offline**: The descriptions come with Strava Daily Digest, so they open instantly, with or without a connection.
- 🔗 **No dead links**: Built with no longer sends you to web pages you can't open.

**Changes**

- Settings 2.0.1: Settings › Built with opens an About sheet for each blueprint (What it is, What it does, What it drives, Why it matters) from text bundled in the script (BLUEPRINT_ABOUT), plus an About blueprints row; the links to the private blueprints repository are gone
- Blueprint trace: Stability patterns 1.0.2, In-app updates 1.1.1, AI configuration 1.0.2, Launch screen 1.0.2, AI invitation 1.2.2, Anonymous usage analytics 1.1.1 (About sections, no code change)

**Fixes**

- Tapping a blueprint in Settings › Built with opened a page that no longer exists (404)

## 1.43.3 (2026-11-07): Tested end to end

- 🧪 **Many more tests**: Kudos, Save to Strava, photos, AI redesign, comics and Settings are now tested on every change.

**Changes**

- The app test now covers kudos and 👍 All, the posting assistant and Save to Strava, picking and uploading photos, the AI redesign's retries, comics drawn by AI and Settings (322 checks)
- A pretend Claude and OpenAI and a fuller pretend strava.com behind them, so nothing real is touched

**Fixes**

- When a comic page couldn't be drawn, the note was replaced at once by “Your comic is ready”; both now show together

## 1.43.2 (2026-11-07): The right number of ideas

- ✨ **Ideas per tap, respected**: ✨ Comment ideas per tap in Settings now always gives you that many ideas.

**Changes**

- The AI is asked for exactly the number set, and told to send all of them
- If fewer come back, or two are the same, the app asks once for the missing ones
- New app tests cover 1 to 5 ideas, the default of 3, too many, too few and repeated ideas

**Fixes**

- Comment ideas could come back as 3 when Settings asked for 4 or 5

## 1.43.1 (2026-11-07): Clean stats wait for you

- 📊 **Your wishes first**: 📊 Clean stats now waits for your wishes and a tap on Draw my stats, like AI redesign.

**Changes**

- 📊 Clean stats: a “How should the stats look?” box, one-tap ideas (top right corner, one big hero number, every stat in a grid, minimal, route line, dark panel, bigger text) and a big Draw my stats button
- Picking a photo or switching modes never starts anything by itself; each mode keeps its own wishes

**Fixes**

- 📊 Clean stats started designing as soon as a photo was picked, before you could say how it should look

## 1.43.0 (2026-11-07): Ideas built on your draft

- ✍️ **Your draft leads**: Whatever you've typed or dictated becomes the heart of every comment idea.
- 🟢 **Clearly marked**: “Built on your draft” above the ideas, and the closest one is labelled.

**Changes**

- Comment ideas keep your draft's message (who it's for, what it praises, any detail or joke) and turn it into a finished comment in the tone and language you pick
- Dictated drafts are tidied up: misheard names and words are corrected from the activity, and “I would like to give…” becomes a comment to your friend
- After you tap an idea, ↻ and tone or language changes go back to your own draft, not the idea you picked

**Fixes**

- Comment ideas could ignore what you had already written in the box

## 1.42.0 (2026-11-07): Before and after

- ↔️ **Before and after**: The original and the result sit side by side, each shown whole, never cropped.
- ⤢ **Full screen**: Tap a picture to see it full screen; tap again to flip between original and result.

**Changes**

- 📸 Photo with your stats: after a redesign or clean stats, the original (left) and the result (right) show side by side in the photo's own shape
- Full-screen view fits the whole picture to the screen, with Original and Redesigned buttons, tap-to-compare, and Save or share
- The original alone, before a redesign, is shown whole too and opens full screen

**Fixes**

- The redesigned photo showed as a cropped strip, so you couldn't see the whole result

## 1.41.0 (2026-11-07): The redesign studio

- ✍️ **Your wishes first**: A picked photo waits for your wishes; nothing is repainted until you tap Redesign my photo.
- 🎞 **A show while it paints**: Your photo cycles through sketch, darkroom, pop art, glitch and neon effects as the AI works.
- 🎬 **See the plan**: Live steps, a progress bar, the art director's headline and stats, and running jokes.

**Changes**

- 🎨 AI redesign: a box for your wishes with one-tap ideas (retro 80s, 1970s film photo, comic hero, watercolour, neon, movie poster, funny quote) and a big Redesign my photo button right under it
- Switching to 🎨 AI redesign no longer starts a redesign by itself; 📊 Clean stats still draws straight away
- The redesign studio takes the whole sheet: steps (Reading the numbers, Art direction, Painting), a progress bar, the model and size, a timer and the plan (headline, stats, style)

**Fixes**

- Picking a photo started an AI redesign at once, before you could say how it should look

## 1.40.1 (2026-11-07): Clean stats that fit

- 📐 **Stats that fit**: 📊 Clean stats always stay inside the photo, with a margin on every side.

**Changes**

- Rows of stats wrap onto the next line instead of running past the edge, and the whole block shrinks until it fits

**Fixes**

- 📊 Clean stats with many numbers ran off the sides of the photo and cut values like the place and start time

## 1.40.0 (2026-11-07): Your photo, redesigned

- 🎨 **AI photo redesign**: OpenAI's image model repaints your whole photo into a poster of the activity, your way.
- 📊 **Every number**: Heart rate, cadence, power, weather, place, PRs and more: whatever makes the activity special.
- 📝 **Instructions drive it**: Settings › Posting assistant sets the look; ask for changes like “retro 80s, add a funny quote”.

**Changes**

- Your activities › Photo with your stats: choose 🎨 AI redesign or 📊 Clean stats; both results are kept so you can switch between them
- AI redesign: the AI in use art-directs from your instructions, the photo and every number of the activity, then GPT Image repaints the photo at high quality, keeping you and the place recognisable
- Progress while it paints, with the step and a timer; Redesign takes your request for changes
- Clean stats now shows every stat worth showing (often 6 to 10), in a grid when there are many, and reads weather, achievements and the date too
- New default instructions for photos; if you never changed the old ones, they move to the new default

## 1.39.0 (2026-11-07): Your posting assistant

- ✨ **Titles and descriptions**: Tap your activity for title and description ideas written as you, then save them to Strava.
- 📸 **Stats on a photo**: Pick a photo and your distance, pace and route go on it, placed the way you like.
- 📝 **Your instructions**: Settings › Posting assistant sets the tone of your posts and the look of your photo stats.

**Changes**

- Your activities › any activity › ✍️ Posting assistant: ✨ Title & description and 📸 Stats on a photo
- Ideas use everything the activity page knows: stats, splits, heart rate, weather, achievements, your photos, the current text and Strava's own insights (such as Athlete Intelligence) when the page has them
- Save to Strava changes the title and description through Strava's edit form, keeping every other setting, and checks the change arrived; if Strava refuses, the text is copied to paste in Strava
- Ask for something different (funnier, mention the sunset) and get new ideas; titles and descriptions stay editable before saving
- Stats on a photo: from Photos, the camera or the activity's own photos; the AI looks at the photo to keep stats off faces, picks the numbers, fonts and colours from your instructions, adds the route line, and you can ask for changes; Save or share opens the share sheet
- AI settings › Token usage names the new features (Titles & descriptions, Photo stats) and Comics

**Fixes**

- AI settings › Token usage showed the raw tag "comic" instead of Comics

## 1.38.2 (2026-11-07): App Store ready

- 📱 **Ready for the App Store**: Built as an app of its own, Daily Digest gets new versions from the App Store instead of downloading them.
- ✅ **Checked on every change**: Every change now runs the shared app tests: start-up, widget, updates and usage counts.
- 🔙 **Same buttons, any home**: Every button in the digest, and Back to digest on Strava's page, works the same way in Scriptable and as an app of its own.

**Changes**

- In-app updates 1.1.0: in a native shell (BuildIt) there is no update check or installer, and Settings › Updates says new versions come through the App Store
- Portable bridge recipe: the page, and the Back to digest button on Strava's page, hand their messages to window.__hostBridge when a native shell provides one
- Testing recipe: the app-blueprints testkit (lint and five conformance packs) runs on every push (.github/workflows/tests.yml), next to the app test
- Blueprint trace: Stability patterns 1.0.1, AI configuration 1.0.1, Launch screen 1.0.1, Widgets 1.1.1

## 1.38.1 (2026-11-04): Share when you're ready

- 📤 **Share comic**: A finished comic waits for you: tap Share comic when you want to send or save it.
- 👀 **Nothing pops up**: The share sheet no longer opens on its own after the pages are drawn.
- 🔁 **Fresh story, fresh comic**: Rewriting the story clears the old comic's Share button.

**Changes**

- After 💥 Comic (Drawn by AI or a template look), the pages wait for 📤 Share comic in the story's footer instead of opening the share sheet

## 1.38.0 (2026-11-04): The comic factory

- 🎬 **Comic factory**: While AI draws your comic, watch it being made: cast, locations, script, storyboard, ink, print.
- 🖼 **Pages as they land**: Each page flips over on screen the moment it's drawn, with a tick or a note if it failed.
- 👆 **A real Draw button**: ✨ Drawn by AI now looks and feels like a button, and shows clearly when a key is missing.

**Changes**

- The factory covers the whole screen while the comic is made, with a timer, a progress bar and lines about the day's cast
- Casting shows everyone's face, Locations the story's photos, Script types the story, Storyboard shows each page's real captions and speech bubbles
- ✨ Drawn by AI is a raised button with a Draw › pill that presses down; without an OpenAI key it is grey with No key

## 1.37.0 (2026-11-04): Comics drawn by AI

- ✨ **Drawn by AI**: 💥 Comic › ✨ Drawn by AI draws every page in full: panels, art, bubbles and lettering.
- 📝 **Your style, really**: The pages follow your story instructions, so asking for a comic now gives a real comic.
- 🧑‍🎨 **Your friends, cartooned**: Profile pictures and the day's photos guide how friends and places are drawn.

**Changes**

- The story's AI plans the pages (panels, captions, speech bubbles) from the story, its photos and your story instructions; OpenAI's GPT Image model draws each page
- Uses the newest GPT Image model your OpenAI key can reach (gpt-image-2 by default, gpt-image-1 if that isn't available); needs an OpenAI key, also when Claude writes the story
- Each page gets a slim footer with the page number and who wrote and drew it; the last one has the QR code to the app
- Two pages are drawn at a time, with progress in the story sheet; all pages open in the share sheet to save to Photos
- The Pop, Cool and Old paper templates stay as quick options and no longer show script markers such as [PANEL 1] or [Visual]

**Fixes**

- Comic pages showed the story's comic script as plain text in caption boxes instead of drawing it

## 1.36.0 (2026-11-04): Early risers first

- 🌅 **Early risers on top**: The 4, 5 and 6 AM clubs lead each group, earliest first.
- 📷 **Then photos**: People who posted photos come next, newest first.
- 🕒 **Then everyone else**: The rest follow, newest activity first.

**Changes**

- The same order in Waiting for your kudos and in Kudos given, in every layout
- When the details load and show someone started early or posted photos, their line moves to its place without a redraw

## 1.35.2 (2026-11-04): Opens on any iPhone

- 📱 **Opens on any iPhone**: Strava Daily Digest opens on iPhones that aren't signed in to iCloud, every time.
- 📥 **Installs on new phones**: The installer works on a brand-new iPhone without iCloud too.
- 🛡 **Updates safely**: Updating can no longer stop on a phone without iCloud.

**Changes**

- iCloud is used only when Scriptable keeps its scripts in iCloud Drive; otherwise everything stays on the phone
- Settings › Built with lists Stability patterns 1.0.0, Settings 1.1.2 and In-app updates 1.0.1

**Fixes**

- On an iPhone not signed in to iCloud, Strava Daily Digest or its installer could still stop with "iCloud is not supported"

## 1.35.1 (2026-11-03): Works without iCloud

- 📱 **Opens without iCloud**: Strava Daily Digest now opens on iPhones that aren't signed in to iCloud.
- 💾 **Kept on the phone**: Without iCloud, your settings are saved on the phone instead.
- ☁️ **iCloud as before**: Signed in to iCloud? Nothing changes: everything stays in iCloud Drive.

**Changes**

- Without iCloud, settings are kept in Files › On My iPhone › Scriptable

**Fixes**

- On an iPhone not signed in to iCloud, Strava Daily Digest stopped at once with "iCloud is not supported"

## 1.35.0 (2026-11-03): Your activities, on top only

- 🙋 **Not in your own feed**: Your activities only show in Your activities on top, never as a card waiting for kudos.
- ↔️ **Side by side**: Several activities sit left to right in one card, three across; swipe for the rest.
- 🇫🇷 **Flags fixed**: France and a few others showed as boxed letters; they show their flag now.

**Changes**

- Settings › Digest no longer has Show my own activities
- 👍 All never counts you
- Your activities shows up to ten from today and yesterday

**Fixes**

- With Show my own activities on, your own activity waited for your kudos and the kudos failed with HTTP 403
- France showed as F X boxes instead of 🇫🇷

## 1.34.2 (2026-11-02): Delivered, then gone

- ✅ **Posting a comment finishes**: After Delivered, the screen closes by itself again and the digest scrolls as before.

**Changes**

- The app test now posts comments in the Comfortable and Tiny layouts and checks the Delivered screen closes

**Fixes**

- Since 1.30.0 the Delivered screen stayed up after posting a comment: the comic's starburst had taken the name of its confetti

## 1.34.1 (2026-11-02): Early-riser tags everywhere

- 🌅 **On every layout**: Comfortable and Compact now show the 4 AM, 5 AM or 6 AM tag on the profile photo too.

**Changes**

- The icon after an early riser's name is gone in every layout; the tag on the photo replaces it
- Each activity keeps its own early-riser badge (for example 🌅 6 AM club) in Comfortable and Compact

## 1.34.0 (2026-11-02): Early risers, on the photo

- 🌅 **Early-riser tags on photos**: Tiny lines show 4 AM, 5 AM or 6 AM on the profile photo's lower edge, in the club's colours.

**Changes**

- The tag uses the room already around the photo, so lines stay the same height and names get the full width
- Night blue for 4 AM, violet for 5 AM, sunrise orange for 6 AM; VoiceOver and a long press name the club

## 1.33.1 (2026-11-02): Log in works again

- 🔑 **Log in to Strava works**: The Log in to Strava button opens Strava's login again, after logging out or on a first start.

**Changes**

- A test now checks logging in, logging out and logging back in before every release, and on every change to the app

**Fixes**

- Log in to Strava and Open Strava did nothing when tapped
- Try again on the start-up error page did nothing when tapped

## 1.33.0 (2026-11-02): Log out of Strava

- 🚪 **Log out in Settings**: Settings › Account › Log out of Strava signs the app out of strava.com in two taps.
- 🔄 **Switch accounts**: The login page comes straight back, so you can sign in again or with another account.
- 🧳 **Your setup stays**: Settings, AI keys, instructions and learned style are kept; only the account is forgotten.

**Changes**

- Logging out forgets the remembered athlete ID, the cached activities and the names on the widget
- If Strava keeps the phone signed in, the app opens Strava's page so you can tap Log Out there, and carries on by itself
- The first tap arms the button (Log out?), the second logs out, like 👍 All

## 1.32.1 (2026-11-01): Tidier story and weather

- 🧹 **Small things, fixed**: The story's title fits beside its language buttons, and the weather badge is easy to read.

**Fixes**

- The day's story title was cut to “The day’…” next to Auto, EN and LT
- The weather badge on an activity was pale text on a pale badge
- The one-tap tweaks in Settings › The day's story showed as plain text instead of buttons

## 1.32.0 (2026-11-01): Your story, your rules

- 📝 **Instructions for the story**: Settings › The day's story holds the story's instructions: tone, length, style. Edit them freely.
- ⚡ **One-tap tweaks**: More energetic, more specific, funnier, more dialogue, shorter, longer, gentler: tap to add, tap to take out.
- 🔁 **Rewrite once**: The same buttons under a story rewrite just that one, leaving your instructions as they are.

**Changes**

- The story's tone, length and structure now come from your instructions, which win over the app's defaults
- Always kept, whatever the instructions: only real facts, every friend by first name, nobody mocked
- Shorter and Longer replace each other; Reset to default brings back the original instructions
- Up to 4,000 characters, with a counter, like the comment instructions

## 1.31.0 (2026-11-01): Three looks for the comic

- 😎 **Cool**: Dark pages, neon cyan and pink ink, sleek lettering: a modern comic.
- 📜 **Old paper**: Yellowed paper, sepia photos, typewriter captions, coffee rings: a strip from 1955.
- 💥 **Pick before drawing**: 💥 Comic asks for the look first and remembers the one you picked.

**Changes**

- Pop is the bright Sunday comic from 1.30, still the default
- Old paper turns every photo and profile picture sepia, adds faded edges and foxing spots
- Each look has its own colours for panels, captions, sound effects and THE END

## 1.30.0 (2026-11-01): The day's story, as a comic

- 💥 **Comic pages**: 💥 Comic turns the day's story into comic pages: a cover, panels and THE END.
- 📚 **The whole story, every time**: Long stories run over as many pages as they need; nothing is cut off any more.
- 🖼️ **Save them all at once**: The share sheet's Save Images keeps every page in Photos, ready to post later.

**Changes**

- Pages are 1080×1350, a shape Strava and Instagram show in full
- The cover has the title on a sun-burst and everyone starring, with kudos rings
- Each paragraph is a panel: a caption box, its photos, or the friends it mentions, and a sound effect (SPLASH!, ZOOM!, STOMP!…) picked from what happens
- A paragraph too long for one panel continues in the next; spare room goes to the pictures
- Up to nine of the story's photos now make it into the pages (before: three)
- THE END panel carries the app's mark and the QR code; every page is numbered

**Fixes**

- A long story didn't fit the single picture and was cut off with …

## 1.29.2 (2026-11-01): The weather, back for real

- 🌧️ **Weather on every outdoor line**: When Strava keeps no weather, the app fetches the hour's weather where the activity started.
- 🌍 **Country and weather together**: Tiny lines show the country after the title and the weather above 💬.

**Changes**

- Weather comes from Open-Meteo (free, no account): only the start point, rounded to about 1 km, and the date are sent
- Rain in that hour or the next counts as rain, even when the sky was mostly cloudy
- Comfortable and Compact layouts show the weather as a badge too, for example 🌧️ rain, 7°, feels like 4°
- Comment ideas get the same weather
- Part of Load extra details: turn that off and no weather is fetched; indoor activities without a route get none

**Fixes**

- The weather chip almost never showed, because Strava rarely includes the weather in the activity's data

## 1.29.1 (2026-11-01): Where in the world

- 🇱🇹 **The country, nothing more**: Tiny lines show the activity's country and flag after its title, never the city.

**Changes**

- When the title is long, only the flag shows, so the title keeps its room; a long press names the country
- Works when Strava writes only a city and region: the region (apskritis, novads, maakond) or the activity's time zone tells the country
- Comment ideas know the country too

## 1.29.0 (2026-11-01): Tiny lines, put to work

- 💬 **Comment from the line**: Each Tiny line has a 💬 that opens the comment sheet straight away, no expanding.
- 🌧️ **The weather at a glance**: When Strava has the weather, Tiny lines show it above 💬: rain, sun or snow, and the temperature.

**Changes**

- Weather shows as one emoji (☀️ ⛅ ☁️ 🌧️ ❄️ ⛈️ 🌫️ 💨) and the temperature; VoiceOver and a long press read it in full, feels-like included
- Long names in Tiny lines end in … instead of running under the buttons

## 1.28.0 (2026-11-01): Stories in your language

- 📖 **Your language, from the start**: The day's story is written in the language set in Settings, not guessed from titles.
- 🔤 **One tap, another language**: Auto, EN and LT sit at the top of the story; tap one to rewrite it straight away.

**Changes**

- Settings › AI comments has Language of the day's story: Same as comments (the default), Auto, English or Lithuanian
- A language tapped in the story sheet is remembered for the next story
- Opening a story kept in another language writes a new one in the current language
- While a story is written, the sheet says which language it is in

**Fixes**

- Changing the comment language in the composer no longer clears the highlighted story language

## 1.27.1 (2026-11-01): LT means Lithuanian

- 🇱🇹 **Your language pick wins**: Tap LT and every idea is in Lithuanian, even for an English title like Lunch Hike.
- ⬆️ **Post in the header**: Post sits next to ✕ at the top, so the comment box gets the full width.

**Changes**

- EN and LT now override any language rule in your instructions; Auto still follows the activity title
- If ideas still come back in the wrong language, the app asks once more before showing them
- Post is dimmed until there is something to post, and lights up when you tap an idea

**Fixes**

- With LT picked, ideas for an English-titled activity came back in English

## 1.27.0 (2026-11-01): Learning you can watch

- ✍️ **Learning in its own window**: Learn my style opens a window with a live count of your comments found so far.
- 🫧 **Your words float up**: Words and emojis from each comment it finds rise through the sky as it goes.
- 📱 **Hide it, keep going**: Hide the window and keep using the app; a small pill shows progress. Just keep the app open.

**Changes**

- Learn my style runs in the background: closing Settings, changing day or refreshing no longer loses its progress
- The window says plainly that closing the app or letting the phone lock stops learning
- Stop, use these learns from what was found so far; a tap outside the window hides it
- A ✍️ pill in the corner shows found of wanted and reopens the window; Settings shows Show progress while it runs
- When it finishes with the window hidden, a short message says how many comments it learned from

**Fixes**

- Closing Settings while learning lost the result message and the Learn button stayed out of step

## 1.26.2 (2026-11-01): Room for the sun

- ☀️ **Whole sun, every time**: While ideas are written, the sun and its rays always fit on screen, never cut at the top.

**Changes**

- The comment sheet grows while ideas are written, so the sky has room
- On shorter iPhones the sun gets a little smaller instead of being cropped
- If space still runs out, the sky scrolls rather than cutting anything off

**Fixes**

- The sun's rays were cut off at the top of the comment sheet when it was short

## 1.26.1 (2026-11-01): Whole instructions

- 📜 **Nothing cut off**: Instructions for every AI comment now take up to 4,000 characters, as promised.
- 🩹 **Repaired for you**: Instructions cut off at 2,000 characters are made whole again when the app opens.

**Changes**

- Settings › Comment writing shows how many of the 4,000 characters the instructions use

**Fixes**

- The instructions box still stopped at 2,000 characters, so pasting the new default cut it off mid-sentence
- 1.26.0 checked the new default instructions in the wrong place, so a first start could skip moving very old settings out of the Keychain

## 1.26.0 (2026-11-01): Comments that notice things

- 👆 **One button to start**: Tap ✨ Suggest comments; tone, language and ↻ sit in one tidy row to reshape the ideas.
- 🐕 **See what it spots**: While ideas are written, what the photos and data show rises up the screen as emojis.
- 🌦️ **Reads the whole activity**: Weather, telemetry, the description and comments already there all shape the ideas.

**Changes**

- New default instructions for AI comments: short, casual, specific, written as if typed on a phone, in the title's language; instructions you changed are kept
- Language Auto (now the default) writes in the language of the activity title; EN and LT still force a language
- The composer opens on one ✨ Suggest comments button; tones show as compact emoji pills, the chosen one named, beside Auto, EN, LT and ↻
- With ideas on screen, tapping a tone or language writes a fresh set straight away; the picked idea is highlighted
- Photos are looked at once to name what is in them; those findings rise as emojis during writing and steer the comments
- Ideas read the activity page first: elapsed and moving time, climbing, speed, cadence, power, calories, relative effort, race, device and the weather Strava stored
- The comments already on the activity go with the request (yours marked), so ideas never repeat them
- Your learned style and up to six of your latest posted comments go into every request, whichever tone is picked
- Instructions for every AI comment can now be up to 4,000 characters

**Fixes**

- Comment ideas answered as a plain JSON list came back empty

## 1.25.0 (2026-10-31): Clearer Settings

- 🗂️ **Sections you can see**: Each Settings section now sits in its own card, so you can tell where it starts and ends.
- 🔤 **Quieter headings**: Section names are small grey capitals, so they no longer look like settings.
- 🎨 **In every palette**: The cards follow your colours, text size and layout, light or dark.

**Changes**

- Settings (app-blueprints · settings 1.1.0): each section's rows sit in one card, with a thin border and a slightly lighter background, under a small muted uppercase heading
- The changed-count line and a section's explanation sit outside the cards; Built with is a card too

## 1.24.1 (2026-10-31): Counted by name

- 🏷️ **Counts say which app**: Anonymous usage counts now name Daily Digest, so they stay separate from other apps in the same place.
- 🔤 **Text size respected**: The one-time sharing question follows your text size setting.
- 🧩 **Built with**: Settings › Built with now lists Anonymous usage analytics.

**Changes**

- Every anonymous usage event carries app = stravafeed
- Settings › Built with lists Anonymous usage analytics 1.1.0

**Fixes**

- The sharing question's text ignored the text size setting

## 1.24.0 (2026-10-31): Night owl friendly

- 🌙 **Yesterday after midnight**: Open the app after midnight before anyone has posted, and it shows yesterday instead of an empty today.
- 💬 **Says so**: A small note explains why you're looking at yesterday.
- 👆 **One tap back**: Show today switches back whenever you like.

**Changes**

- Opening the app before 6 AM with nothing posted today shows yesterday, with a 🌙 note and a Show today button
- Only when the app opens: refreshing or tapping Today later shows today as before

## 1.23.2 (2026-10-31): Usage counts reach the project

- 🎯 **Right place**: Anonymous usage counts now go to the PostHog project's own region, the US cloud.
- 🧹 **Forgets the wrong address**: An address remembered by 1.23.1 is cleared, so nothing more is sent where it gets lost.
- 🧪 **Clearer test**: Send test now names the address PostHog accepted the event at.

**Changes**

- Settings › Privacy › Send test shows the address that accepted the event

**Fixes**

- Usage counts went to PostHog's EU cloud, which accepted and then dropped them because the project lives in the US cloud; 1.23.1's fallback never noticed, since the EU cloud said OK

## 1.23.1 (2026-10-30): Usage counts that arrive

- 🌍 **Finds the right cloud**: Works whether the PostHog project lives in the EU or the US cloud, and remembers which.
- 🧪 **Send test**: Settings › Privacy has a Send test button that shows PostHog's answer straight away.
- 🧾 **Logged**: Every send, and any error from PostHog, is noted in the start-up log.

**Changes**

- Settings › Privacy shows when counts were last sent and whether PostHog accepted them, with a Send test button
- Counts are sent after 3 seconds instead of 8

**Fixes**

- Usage counts were sent only to PostHog's EU cloud, so a project in the US cloud never received them
- PostHog's answer was ignored, so a refused request looked the same as a successful one

## 1.23.0 (2026-10-30): Help shape the app

- 📊 **Anonymous usage, if you agree**: A one-time question asks whether to share anonymous counts, like app opens, kudos and AI features used.
- 🔒 **Nothing personal**: Only a random install ID and counts: never names, comments, photos or your Strava account.
- ⚙️ **Your choice, any time**: Settings › Privacy turns it on or off; off also deletes the install ID.

**Changes**

- One-time question at the top of the digest: Yes, share or No thanks
- Settings › Privacy › Share anonymous usage
- When on, sends counts to PostHog's EU cloud: app opens (version, layout, theme, language, whether an AI key and a learned style exist), days viewed, kudos sent, comments posted and liked, AI ideas (mood, language, photos looked at), stories and story images made, style learning results, your own activities opened, and updates
- Events are anonymous, sent in small batches, and never slow the app; if sending fails they're dropped

## 1.22.0 (2026-10-30): Post the day's story

- 📸 **Story as a picture**: Turn the day's story into a 1080×1920 image, ready for Instagram, with the cast, title, story and photos.
- 🔳 **Scan to get the app**: Every image carries a Made with Strava Daily Digest mark and a QR code that opens the app's GitHub page.
- 📤 **Straight to the share sheet**: Save it to Photos or post it to Instagram from the iPhone share sheet.

**Changes**

- 📸 Image in the day's story makes a 1080×1920 picture: app logo and date, cast with kudos rings, title, the story (text size fitted to the space) and up to three of its photos
- Footer with the app logo, Made with Strava Daily Digest, and a QR code to github.com/gadominas/StravaFeed (built into the app, no network needed)
- Photos and profile pictures are loaded by the app so the page can draw them; the finished picture opens in the iPhone share sheet

## 1.21.0 (2026-10-30): Sunshine while you wait

- ☀️ **Your friend, shining**: While comment ideas are written, the composer turns into a sky with your friend's photo as the sun.
- 😄 **Something to read**: Funny lines rotate while you wait: scrambling the adjectives, cooking up something witty, pacing the punchline…
- 📊 **See how far along**: A progress bar follows the photos being looked at and the ideas being written; Cancel if you change your mind.

**Changes**

- Tapping ✨ Suggest covers the composer with a sky: the friend's profile picture (or initials) as the sun with turning rays, drifting clouds, rotating funny lines and a progress bar
- The bar follows the real steps: each photo looked at, then the ideas being written
- Cancel closes the sky and ignores ideas that arrive afterwards
- With Reduce Motion on, the sun and clouds stay still

## 1.20.1 (2026-10-30): Learn my style really reads your comments

- 🔎 **Opens every friend's activity**: Learn my style no longer waits for Strava to report comments; it opens friends' activities until it finds yours.
- 📅 **Reaches further back**: When today's activities run out it reads older weeks of your feed and keeps going.
- 🧾 **Shows what it did**: Settings and the start-up log show comments read, pages opened and how far back it reached.

**Changes**

- Settings › Learn my style always shows comments read, activities opened and the earliest day reached
- Each run is noted in the start-up log, with how many comments came from Strava's data and how many from pages

**Fixes**

- Learn my style opened no pages when Strava's feed didn't report comment counts, so it learned only from comments sent through the digest

## 1.20.0 (2026-10-30): Comments that see the photos

- 📷 **Comment ideas see the photos**: The AI looks at up to three of the activity's photos and builds comment ideas on what it spots.
- 📝 **Reads the description**: The whole description goes in, emojis included, so 🥐, 🌧️ or 🐶 can turn into the comment's joke.
- 🧠 **Learns from all your comments**: Learn my style now opens friends' activities one by one until it has the number you set, up to 50, with Stop.

**Changes**

- Comment ideas attach up to three of the activity's photos and ask the AI to name the objects, places, food, animals and moments it sees
- The full description goes to the AI (from the activity page when the feed shortened it), with its emojis listed
- The ✨ Suggest button says 📷 Looking at the photos… while it works, and the result says how many photos the AI looked at
- Learn my style reads Strava's comment data first, then opens friends' activity pages one at a time (friends you gave kudos to first) and reads your comments as Strava shows them, until it has the number you set
- Stop learns from what was found so far; Settings shows how many comments were read and how many activities were opened
- If the chosen model can't read photos, comment ideas are written without them

**Fixes**

- Learn my style found only the comments you'd posted through the digest when Strava's comment data had none of yours

## 1.19.0 (2026-10-30): Stories with photos

- 📸 **The AI looks at the photos**: Up to three photos per person go into the day's story, and the AI writes about what it sees in them.
- 🖼️ **Photos and faces in the story**: The cast's profile pictures sit at the top, and the photos appear right where the story talks about them.
- 📊 **Watch it come together**: A progress bar shows athletes gathered, photos loaded and the story being written.

**Changes**

- The day's story sends up to three photos per person (twelve in all, spread so more people get one) for the AI to look at, shrunk to about 768 px
- The AI places each photo under the paragraph it belongs to; tap one to open it full screen and swipe through the story's photos
- Cast row with profile pictures: an orange ring for people still waiting for your kudos, green for those who have it
- Progress bar with three steps: Athletes, Photos (with a count) and Looking at the photos and writing
- Another take reuses the photos already loaded
- If the chosen AI model can't read photos, the story is written without them and says so

**Fixes**

- Replies with line breaks inside the AI's JSON are repaired before reading

## 1.18.0 (2026-10-30): The day's story

- 📖 **The day's story**: Tap 📖 before Today and the AI writes one funny story starring everyone in the day's digest.
- 👍 **Kudos included**: Everyone's in it, whether they're still waiting for your kudos or already have it, with their real activities.
- 🔁 **Another take, or share**: Not funny enough? Ask for another take, or share the story with your friends.

**Changes**

- 📖 button at the left of the day switcher writes a story about everyone in the day's digest, in one AI request, in your comment language
- The story uses each person's activities (titles, sports, times, places, PRs, early starts, photos) and who has your kudos
- Another take writes a fresh story; Share opens the iPhone share sheet; reopening shows the same story without asking the AI again
- Route maps no longer appear on the cards; they're in the activity's details sheet
- AI settings › usage lists the day's story separately

**Fixes**

- Story replies with line breaks inside the AI's JSON are read correctly

## 1.17.0 (2026-10-30): Route maps on every card

- 🗺️ **See the route**: Runs, rides and walks show their route map right on the card, between the stats and the photos.
- ✏️ **Drawn when Strava sends no picture**: When Strava only sends the route line, the digest draws it, with start and finish marked.
- 👆 **Tap for details**: Tap the map to open the activity's details, where the same map appears.

**Changes**

- Route map on each activity card (Comfortable, and Compact or Tiny once expanded); indoor activities show none
- The route is drawn from Strava's encoded route line when there is no map picture, or when the picture fails to load
- The details sheet shows the card's map instead of a separate picture

**Fixes**

- The details sheet sometimes showed one of the activity's photos as its "route map"; the page preview picture is now used only when it really is a map

## 1.16.0 (2026-10-30): Opens every time, and shows what AI adds

- 🚀 **Opens every time**: No more blank screen when opening from the widget, after quick taps or with slow iCloud.
- ✦ **See what AI adds**: Without a key, a short card now and then shows what AI adds to your comments.
- 🩺 **Start-up log**: Settings › Updates › Start-up log shows what happened the last times it opened.

**Changes**

- The digest opens on an empty dark window first, then the launch screen, then reads its data, so a page is always drawn
- Quick taps on the widget open one window, not several
- Your Strava feed starts loading just after the first screen is up; the update check follows a few seconds later
- Without an AI key, an invitation card appears at most every 3 days (weekly after four "Later"s), never over another sheet or an update offer; "Don't remind me again" stops it for good
- Turn on AI opens AI settings with Add key highlighted; removing your last key brings the invitation back from the next launch
- Settings › Updates has a Start-up log row with the last 40 lines
- If a saved file turns out to be damaged, the digest keeps a copy of it, starts that file fresh and tells you so

**Fixes**

- Opening the digest could stay on a blank screen, most often from the widget or with slow iCloud
- A comment history or settings file that iCloud hadn't delivered could be saved over with an empty one
- If opening stalls, the screen now says so and shows the start-up log instead of staying blank
- A damaged comment history or settings file no longer stops the digest from saving your changes
- Turn on AI now highlights Add key for the provider in use, not always Claude's

## 1.15.2 (2026-10-29): Learns from more of your comments

- 🔎 **Finds your comments**: Learn my style now recognises far more of your own comments among everything it reads.
- 🪪 **Knows your name**: Looks up your name on Strava, and spots it shortened (Gediminas S.) or without Lithuanian accents.
- 📊 **Shows what it read**: Settings says how many comments it read and how many were yours. Only yours shape your style.

**Changes**

- Settings › Learn my style shows how many comments were read on how many activities, next to how many were yours
- When it finds too few, the message says how many it read and whose name it looked for

**Fixes**

- A comment's author was sometimes taken from the comment's own ID, so most of your comments weren't recognised as yours
- Your name was only known when your own activities were in the loaded feed; it's now read from your Strava profile
- Shortened names ("Gediminas S.") and names written with or without Lithuanian letters now match

## 1.15.1 (2026-10-29): A simpler comment composer

- 💬 **Less to choose from**: The composer is just your comment, the moods and the AI ideas.
- ✨ **My style leads**: ✨ My style is the first mood and the default, with your instructions behind every idea.
- ⚙️ **Tidier settings**: The Custom prompt box is gone; your instructions in Comment writing cover it.

**Changes**

- Removed the ✎ Custom mood, its prompt field in the composer and the Custom prompt setting
- Removed the Improve my draft row (Punchier, Funnier, Shorter, Warmer, In my style, Rephrase)
- A saved Custom mood now opens as ✨ My style

## 1.15.0 (2026-10-29): Comments that sound like you

- 💬 **A proper comment composer**: 💬 opens a pop-up with your draft, AI ideas and one-tap rewrites: punchier, funnier, shorter, warmer.
- 📝 **Your instructions, every time**: Write the rules once in Settings, like a witty British running mate, and every AI comment follows them.
- ✨ **Learns your style**: Reads up to 50 of your own comments and writes like you when you tap ✨ My style.

**Changes**

- Tapping 💬 opens a comment composer pop-up instead of a box inside the card; drafts are kept if you close it
- Improve my draft: Punchier, Funnier, Shorter, Warmer, In my style and Rephrase rewrite what you have written, three options each
- ✨ My style mood, first in the list: your instructions plus the style learned from your comments
- Settings › Comment writing: instructions for every AI comment (a British running-mate default, Reset to default), how many comments to learn from (5 to 50, default 20), Learn my style with progress, the learned profile and Clear
- Your instructions now take priority over the app's own defaults in every AI request; the safety rules still always apply
- Comments you post through the digest are remembered on the iPhone (last 50) as the surest examples of your style
- AI settings › usage lists style learning separately

## 1.14.0 (2026-10-29): Your activities, on top

- 🏃 **Your activities first**: Your latest one to three activities sit above everyone else's, with the kudos and comments you received.
- 👍 **See who cheered**: Tap one to see who gave kudos and read every comment, without opening the Strava app.
- ♡ **Like comments**: Tap the heart on a comment to like it right in the digest.

**Changes**

- "Your activities" strip at the top of the digest: your activities from today and yesterday, newest first, up to three side by side, each with kudos and comments received
- The strip is hidden when you have no activities of your own, and works whether or not "Show my own activities" is on
- Tapping one opens a sheet with who gave kudos (with a full list) and all comments
- Like or unlike a comment with its heart; the first like goes through Strava's own button and teaches the app the request, later likes are sent directly
- If Strava offers no way to like comments, the hearts turn read-only and say so
- Today's view reads back to yesterday in the background so yesterday's activities appear in the strip

## 1.13.0 (2026-10-29): Kudos at a glance

- 📲 **A new widget look**: The kudos widget now wears the Daily Digest logo on its dark tile, like the other apps.
- 🔒 **Every size**: Small, medium and large on the Home Screen, plus inline, round and rectangular on the Lock Screen.
- 📴 **Never an error**: Works offline from the last summary and says when it's out of date, never Scriptable's error text.

**Changes**

- Home Screen widget in the shared frame (widgets blueprint 1.0.0): logo tile and name, people waiting for kudos as the big number, who is waiting with their sport, early-riser badge and ×n, and "of 15 today, 10:22" at the bottom
- Large widget adds the day's PRs and early risers; Lock Screen widgets show "👍 15 waiting for kudos"
- The widget reads a summary saved on this iPhone, so it works offline; after the time set in Settings › Widget › "Mark the widget as out of date after" (12 h by default) its bottom line turns amber
- Before the digest has loaded today the widget says "Open to load today"; a failing widget shows the app name and "Tap to open" instead of an error
- Settings › Built with now lists the widgets blueprint

## 1.12.0 (2026-10-29): Catch up. Cheer. Move on.

- 📍 **A logo of its own**: The route digest: a route from a teal start to a rose finish, with two digest lines.
- 🎬 **Launch screen**: The route draws itself and the tagline appears for about 2 seconds; tap to skip.
- ✨ **Branded everywhere**: The logo sits in the header, on a day nobody has posted yet and in the README.

**Changes**

- New Daily Digest logo (route digest): docs/logo.svg and a 1024 px app icon, docs/icon-1024.png
- Launch screen shown for 2.4 s with a short animation and the tagline "Catch up. Cheer. Move on."; tap to skip; still with Reduce Motion (shared launch-screen blueprint 1.0.0)
- Logo mark in the sticky header with "Digest" in the brand rose, the logo on an empty day, and at the top of the README
- Settings › Built with now lists the launch-screen blueprint

## 1.11.1 (2026-10-28): Pace at a glance

- 👟 **Pace on every line**: Runs, walks and hikes show their pace next to the distance in Compact and Tiny.
- 📐 **Roomier Tiny lines**: A compact 👍 button leaves space for all the indicators; none is ever cut in half.
- ✅ **See who you've cheered**: In Tiny, the 👍 turns into ✓ once you've given kudos, so you never tap twice.

**Changes**

- Pace indicator after distance in the Compact and Tiny layouts
- Tiny layout: compact round 👍 kudos button (✓ once given)
- Tiny layout: indicators that don't fit are hidden whole instead of being cut off

## 1.11.0 (2026-10-28): Peek, then dive in

- 👆 **Tap to expand**: In Compact, each activity is one tidy line; tap it to open the full card in place.
- 🔎 **See what's inside**: Distance, trophies and photo counts on every line, so you know what's worth opening.
- 📋 **Tiny opens in place**: Tap an athlete in Tiny to expand their activities right there, no sheet.

**Changes**

- Compact layout folds each activity to its title, time and indicators; tap to expand or collapse
- Indicators for distance (or time), achievements and photos, with PRs highlighted in gold
- Tiny layout shows the same indicators and expands an athlete's activities in place
- Expanded cards stay open while details load in the background
- The details sheet always shows the full card

## 1.10.0 (2026-10-28): Make it yours

- 🎨 **Colours and layout**: Six colour palettes or Auto, plus Comfortable, Compact or a one-line Tiny layout.
- 🔠 **Text size and font**: Pick Small to Larger text and a sans or serif font for names and titles.
- 🎛 **Tune everything**: Feed depth, time limits, widget refresh and more, each with Reset.

**Changes**

- New Settings sheet (sliders icon): Appearance, Digest, AI comments, Updates, tunables and Built with; changes apply at once, no Save button
- Appearance shared with the other apps: Auto plus six palettes (Strava orange in all), Comfortable, Compact or Tiny layout, four text sizes, sans or serif headline font
- Tiny layout: one line per athlete with their main stat and kudos; tap a name for the full activity
- Tunables with ranges and Reset: feed pages, extra pages per day, details opened at once, time limits, days in the header, comment ideas per tap, widget refresh, athlete ID
- Settings move from the Keychain to settings.json in iCloud Drive › Scriptable › StravaFeed; your choices move over automatically
- Built with: the blueprints this app follows, with links to read them
- Updates identify the app by its APP_ID line, as the in-app updates blueprint describes

## 1.9.1 (2026-10-28): Claude or OpenAI, plus a settings fix

- 🤖 **Claude or OpenAI**: ✨ Comment ideas now work with either provider. Switch any time in AI settings.
- 🧠 **Pick any model**: Load the models your own key can use, choose one and test the connection.
- 📊 **See your token usage**: Tokens per day, feature and model, so you always know what AI costs you.

**Changes**

- Brings back everything from 1.9.0 (AI settings, Claude or OpenAI, model picker, token usage), which the 1.8.2 release accidentally undid

**Fixes**

- Settings errors scroll into view (from 1.8.2)

## 1.9.0 (2026-10-28): Claude or OpenAI, your choice

- 🤖 **Claude or OpenAI**: ✨ Comment ideas now work with either provider. Switch any time in AI settings.
- 🧠 **Pick any model**: Load the models your own key can use, choose one and test the connection.
- 📊 **See your token usage**: Tokens per day, feature and model, so you always know what AI costs you.

**Changes**

- New AI settings sheet (⚙︎ › AI settings): Claude and OpenAI keys, model picker loaded from your key, connection test, token usage per day, feature and model
- Keys are entered in a native secure prompt and stored in the iOS Keychain; the page only ever sees them masked
- Comment ideas go through one shared AI call, following the app-blueprints AI configuration
- ✨ Suggest, moods and language buttons stay hidden until a key is saved
- Comment ideas are labelled with the provider that wrote them
- Your existing OpenAI key and model move over automatically
- The thinking-effort setting is gone: choose a model instead

## 1.8.2 (2026-10-28): Clearer settings errors

- ⚠️ **Errors you can see**: If a setting can't be saved, the settings sheet now scrolls to the message.

**Fixes**

- A settings error could appear below the visible area, so a failed save looked like nothing happened

## 1.8.1 (2026-10-27): Tidier header

- 🎯 **Matching header icons**: Settings and refresh are now the same size and easier to tap.

**Changes**

- Settings and refresh icons drawn as matching line icons with larger tap areas

**Fixes**

- Settings icon looked smaller than the refresh icon

## 1.8.0 (2026-10-27): Settings, right in the app

- ⚙️ **Settings screen**: Tap the gear in the header to change how the digest works, no code editing.
- 🔑 **Manage your API key**: Replace or remove your OpenAI key any time; only its last 4 characters are shown.
- 🔄 **Check for updates now**: See your version and look for a new one with a single tap.

**Changes**

- Settings sheet behind a gear icon in the header
- AI settings: API key, default mood, custom prompt, language, model and thinking effort
- Digest settings: own activities, extra details, names on the widget
- Update settings: turn offers on or off, check now
- Advanced: Strava athlete ID
- Settings are kept in the iOS Keychain, so updates never reset them

## 1.7.0 (2026-10-27): Comments in your mood

- 🎭 **Comment moods**: Pick Funny, Energetic, Serious or Funky and get three comments in that tone.
- ✎ **Your own prompt**: Type how you want it, like "tease about the rain", and the AI follows.
- 💾 **Remembers your style**: Your mood and custom prompt stay selected for next time.

**Changes**

- Mood chips in the comment box: Funny, Energetic, Serious, Funky and Custom
- Custom prompt field that drives the AI suggestions
- Mood and custom prompt are remembered between runs

## 1.6.0 (2026-10-27): Never miss an update

- 🔔 **Update reminders**: The digest tells you when a new version is out. Tap Later and it waits two days before asking again.
- ⬆️ **One-tap update**: Update right from the digest. No need to run the installer again.
- ✨ **See what's new first**: Every update shows its three best features before you install it.

**Changes**

- Update check on start, with a pitch sheet showing the top three highlights
- Later snoozes update reminders for two days
- Version number shown at the bottom of the digest
- Release notes now live in releases.json, with a generated CHANGELOG.md

## 1.5.0 (2026-10-27): Kudos to everyone, with style

- 📌 **Pinned header**: Today, Yesterday and the 👍 All button stay at the top wherever you scroll.
- 🎉 **Kudos celebration**: Thumbs fly from the centre to every athlete's photo, with a ✓ as each one lands.
- 🧹 **Cleaner screen**: No more stuck pop-up at the bottom, and kudos counts look right again.

**Changes**

- Sticky header in the Go2FGym style with a compact day switcher and an always-visible 👍 All button
- Celebration animation when giving kudos to everyone
- Day switcher limited to Today and Yesterday

**Fixes**

- Pop-up message no longer peeks out at the bottom of the screen
- Kudos counts were drawn as large orange circles

## 1.4.0 (2026-10-20): A proper photo viewer

- 🔍 **Zoom photos**: Double-tap or pinch to zoom, and drag around while zoomed in.
- 🎞 **Thumbnail strip**: See the previous and next photos, and tap one to jump straight to it.
- ✕ **Big close button**: An always-visible Close photo button, so you never leave the app by accident.

**Changes**

- Pinch and double-tap zoom in the photo viewer
- Thumbnail strip with the current photo highlighted
- Large Close photo button at the bottom
- Date bar stays pinned while scrolling

**Fixes**

- Swiping between photos stopped working after zoom was added

## 1.3.0 (2026-10-19): Stable comments

- 💬 **No more crashes**: Posting a comment no longer loads Strava's heavy page every time.
- ⚡ **Faster comments**: After the first comment, the rest are sent with one small request.
- ✅ **Honest confirmation**: Only Strava's real reply to your comment counts as posted.

**Changes**

- Learns Strava's comment request once and reuses it

**Fixes**

- Scriptable could be closed by iOS while posting a comment
- A tracking request could be mistaken for a posted comment

## 1.2.0 (2026-10-18): Widget and details

- 📲 **Kudos widget**: See how many people are waiting for your kudos on the Home or Lock Screen.
- 🗺 **Activity details**: Route map, all stats and bigger photos, without leaving the digest.
- ⬇️ **Pull to refresh**: Drag the digest down at the top to reload today's feed.

**Changes**

- Home Screen and Lock Screen widgets
- Activity details sheet with route map
- Pull to refresh
- Loading screen with a running figure and a live post counter

**Fixes**

- Widget font error on Scriptable

## 1.1.0 (2026-10-16): Who's waiting for kudos

- 📥 **Waiting first**: People still waiting for your kudos are grouped at the top.
- ✈️ **Comment animation**: Watch your comment fly to your friend, with confetti when it lands.
- 🏃 **Fun loading screen**: A runner collects posts while a counter ticks up.

**Changes**

- Waiting for your kudos and Kudos given sections
- Screen locks with an animation while a comment is sent
- Animated loading screen with post counter

## 1.0.0 (2026-10-16): First public release

- 👍 **Kudos to everyone**: Two taps give one kudos to each person in the day's feed.
- ✨ **AI comment ideas**: Funny, friendly comments built from each activity's real stats.
- 👥 **Grouped by athlete**: One card per person with the numbers that matter up front.

**Changes**

- Daily digest of the people you follow, grouped by athlete
- One kudos per person, plus kudos to everyone
- AI comment suggestions in English and Lithuanian
- Early-riser badges, photo viewer, start times and PRs
