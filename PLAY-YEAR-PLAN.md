# Play Your Year — improvement plan (2026-11-30)

Goal: turn "Play your year" (Your Soundtrack) from a short tap-through of the
chapter headlines into a full Wrapped-style story people *want* to watch and
share — and let them export it as a **video for Instagram Stories**.

## Where it is today

- `stStoryOpen()` / `stStoryScreens()` / `stStoryRender()` in `app.js`
  (~line 63113). Each screen is copied from a chapter band on the page.
- So it can only show **one sentence per chapter**: ~10–12 screens for a year,
  fewer for a month (no Loyalty / Activity / Replay there).
- No autoplay, no timing bar, no motion between screens, no sound.
- Nothing to share from inside it; the last screen just opens the static
  share-image window (`stOpenCard`).
- Hard to find: Soundtrack sits in the More menu, and the Play button is one
  of three equal buttons above chapter 1.

---

## Part A — More story (use the data we already have)

**A1. Its own screen list, not copied from the page.**
New `stStoryBuild(plays)` that builds screens straight from the period's
plays (same counts the chapters use, so numbers still match). Keep the
page-band reading only as a fallback. Target lengths:
year ≈ 25–35 screens, month ≈ 12–18, All-Time ≈ 30–40.

**A2. New screen kinds** (each skipped when it has no data):
1. Intro — "Your 2026, played" over the album mosaic (`stRenderYearMosaic`).
2. Total minutes / plays, counted up, plus "that's X days nonstop".
3. Top artist reveal: guess-style tease ("Your #1 artist had N plays…") →
   portrait reveal on the next screen.
4. Top 5 artists, one by one bottom-up (#5 → #1).
5. Top song reveal + Top 5 songs.
6. Top album + Top 5 albums with covers.
7. Your #1s: how many weeks/days a song held #1 (from `stNo1` data).
8. Busiest day (peak day) + what you played most that day.
9. Listening clock: morning / day / night person, with the busiest hour.
10. Busiest month of the year (year view) / busiest week (month view).
11. Discoveries: count of new artists + the best one.
12. Loyalty: the artist you never stopped playing.
13. Longest streak (song / artist / album).
14. Milestones hit (1,000th play of an artist, etc.).
15. Certifications earned this period (Gold/Platinum, if switched on).
16. Ratings: highest-rated album of the year (if the user rates).
17. Award winners in your charts (chapter 9).
18. Genre of the year (from the shared genre flow, if loaded).
19. Compared with last year: up/down % plays, new #1 artist or same.
20. "Your year in one word" — a fun personality label from the numbers
    (e.g. "Loyalist", "Explorer", "Night owl", "Repeat-player").
21. Outro: a summary card (the one that gets shared, see C4) + buttons.

**A3. Month and All-Time versions** use the same kinds with their own words
("Your November", "Your whole story"); All-Time adds "first play ever" and
"the year you listened most".

## Part B — Feels like a real story

**B1. Autoplay** with a timer per screen (5–7 s; reveals a bit longer),
the progress bars fill like Instagram. Hold / press to pause, tap right/left
to skip, swipe down to close. Keep keyboard keys as today.

**B2. Motion per screen**: count-up numbers, covers dropping in, top-5 lists
building one row at a time, colour taken from the artwork (`--sc`).
Respect `prefers-reduced-motion` (fades only).

**B3. Optional sound**: play the ♪ preview of the song on screen (same
iTunes/Deezer lookup as Awards samples). Off by default, a speaker button
turns it on. Previews only inside the site, never baked into the video.

**B4. Phone first**: always full-screen 9:16 layout (on desktop a centred
phone-shaped frame), so what you see = what the video will look like.

## Part C — Share it (the big one)

**C1. Pick your slides.** After the last screen (and from a "Share" button
on every screen): a grid of all screens as small thumbnails, each with a
tick. Default = the 8–10 best ones picked for you. Drag to reorder, "Select
all / clear". Choice remembered per period.

**C2. Export as video (MP4, 1080×1920, 9:16).**
- Draw each screen **straight on a canvas** (like the discovery share card),
  not html2canvas — html2canvas is far too slow per frame and breaks on
  color-mix, blur and letter-spacing (see share-card notes).
- Animate at 30 fps. **Length choice (decided 2026-11-30): Short / Normal**
  toggle on the pick-your-slides screen — Short ≈ 2.5 s per slide, Normal ≈
  4 s (reveals a bit longer). Total kept under **60 s** (Instagram Stories
  cuts at 60 s per clip); if the picked slides go over, say so and offer
  Short or fewer slides.
- **Opening slide (decided 2026-11-30): animated dankcharts.fm intro**, always
  first in the video (~2 s): the drawn logo (`logo.js`) with the equalizer
  bars bouncing (like the nav's `.nav-eq`), the name writing in, then
  "Your 2026, played" — cool, short, then straight into the user's slides.
- Record with `MediaRecorder` on `canvas.captureStream()`, asking for
  `video/mp4` first (Chrome 126+, Safari, iPhone). Where only WebM is
  available, encode with **WebCodecs + mp4-muxer** (small library from
  jsdelivr, lazy-loaded via `ensureLazyLib`) so the file is always MP4 —
  Instagram does not accept WebM.
- Progress bar while it renders ("Making your video… 40%"), cancel button.
- **No music in the file** (copyright). Instead the last step shows
  "Add your top song in Instagram: tap the music sticker and search
  *Song – Artist*" with a copy button.

**C3. Sending it.**
- Phone: share sheet with `navigator.share({ files: [mp4] })` (files only —
  extra text hides Instagram Stories, already known). The video must be
  ready *before* the tap (same rule as `shPrepareShare`), so the button reads
  "Making video…" then switches to "Share to Stories".
- Desktop / no share sheet: Download MP4 + "send it to your phone" hint.
- Fallback when video fails: download the chosen slides as images
  (one PNG per slide, zipped with the JSZip already lazy-loaded).

**C4. Single-image options stay**: every screen gets "Save this slide"
(1080×1920 PNG), and the outro summary card links to the existing share
window (`stOpenCard`) for its five designs.

**C5. dankcharts.fm credit** — the animated intro slide above (always on),
plus "dankcharts.fm" on the last frame, so shared videos bring people back.

## Part D — Push it to users (wrapped season)

**D1. Wrapped season banner** (Dec 1 – Jan 15, and the first days of each
month for the month version): a big card at the top of Charts:
"Your 2026 is ready ▶ Play it" — opens the story directly. Dismissible,
remembered per device + account.

**D2. Soundtrack in the main tabs** during the season (out of More), with a
small "new" dot.

**D3. Play button becomes the hero**: a large "Play your 2026" button on
chapter 1's band instead of one of three equal buttons; the old row keeps
Replay + Share.

**D4. Notification** in the Notifications panel ("Your year in music is
ready") + a What's New card (short general wording).

**D5. Share prompts at the right moment**: after the story ends, open the
pick-your-slides screen instead of closing; a "Share" button visible on
every screen.

**D6. Year not finished yet?** Before Dec 31 label it "2026 so far" and
re-offer on Jan 1 ("Your full 2026 is ready").

## Part E — Soundtrack film version (ADOPTED 2026-11-30 — this is the story)

Shown as its own section ("Part E") in the prototype artifact; Parts A–D
stay as they are. The same data told as the soundtrack of a film
starring the user:
- "dankcharts.fm presents" studio intro, then a title card: film poster made
  of the period's covers + a film title from the year (e.g. "Espresso &
  Insomnia"), "2026 · The Original Soundtrack", a tagline.
- Every screen labelled as a track ("Track 07 · Plot twist"), film grain.
- Scene by scene: one theme song per month (per week for a month, per year
  for All-Time) — the heart of the idea.
- Opening theme (first song), main theme (#1 song), summer theme,
  after-hours score; Starring (#1 artist) + the cast (top 5).
- Plot twist (best discovery), recurring motif (loyalty), the scene you
  replayed (streak), runtime, key scenes, critics' pick, award-winning score,
  the sequel (vs last period), your role (one-word title).
- The soundtrack album: record sleeve + the scene tracklist, with
  "Save as a playlist".
- Closing credits roll (starring you, featuring your artists, runtime,
  music supervisor: you) — gets 1.6× slide time in the video.
- Wording: "The soundtrack of your 2026 is out", "Play your 2026 soundtrack".
Decided 2026-11-30: the user loved it — build this as THE story (it replaces
the Part A screen list; Parts B, C, D still apply). The user's display name
(Settings, `dc_display_name`) replaces "You" in Starring / the title card /
the credits when set. No song lengths in plays, so runtime is an estimate
(~3.5 min a play) and says "about".

## Rules for every step
- Works with all 3 data sources (Last.fm, Google Sheet, file upload).
- All text through `t()` with English / Spanish (ranking, not lista) /
  pt-BR / pt-PT; changelog entry per step; bump `?v=` on edited files.
- Comments in the code; check with real clicks in a browser, themes × widths.

## Steps (build order — film version)
1. `story.js`: film data from the period's plays (all 3 sources) + the canvas
   engine + the new player (replaces the old Play your year overlay):
   autoplay, hold, tap, swipe, keys, reduced motion, real artwork, the
   user's name, ~20 tracks (intro → … → soundtrack album → credits),
   4 languages.
2. The remaining tracks (#1 reigns, loudest act, genre, key scenes, plaques,
   critics' pick, award winners, the sequel, your role) + month / All-Time
   checks.
3. Save the soundtrack album as a playlist, pick-your-slides screen,
   save one slide (PNG), Short / Normal.
4. MP4 export (MediaRecorder mp4 → WebCodecs + mp4-muxer fallback), share
   sheet / download / zip fallback, music-sticker hint.
5. Season: banners, big Play button, Soundtrack tab promotion,
   notifications, What's New card, "so far" label, guide lesson.

## Decided
- Video length: Short / Normal choice (2026-11-30).
- Credit: animated dankcharts.fm logo intro with equalizer, always first.
- Season dates: year season Dec 1 – Jan 15 ("2026 so far" in December,
  "Your full 2026" from Jan 1), plus a monthly mini season on days 1–5 of
  each month ("Your November is ready ▶") with a smaller banner (2026-11-30).
