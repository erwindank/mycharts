# Chart Countdown — build plan (2026-12-04)

The weekly and monthly charts get their own countdown show: last place → #1,
each place on its own screen with its song playing and its chart run told as
of that week / month. Approved prototype (the spec):
https://claude.ai/artifact/W3JmekVyfLFca1fEdzCMep

## Decisions (the user's)
- Its own show ("Chart countdown"); the week's soundtrack stays as it is.
- Follows the user's own chart size (⋮ → Size). The show's pick only says how
  many of those places get their own screen (Top 5 / 10 / 20 / 40 below the
  size, or All N); the rest roll by on one "rest of the chart" screen.
- Time on each place: Short / Normal / Long = 5 / 8 / 15 s; #1 gets 2× + 4 s.
- Off the Chart and Bubbling Under can each be switched on or off.
  Bubbling Under is Weekly only (as on the site) and sits under the user's
  chart size, with the site's own tags (Fresh, Trending, Surging…).
- Song screens (each place, #1): the song's cover, big and blurred, as the
  background. Data / list screens keep the colour fades.
- Every screen plays a song (its own; lists play their top one; breaks keep
  the last; the drumroll fades the music down).
- Follows every chart rule: reads the same chart history the Weekly / Monthly
  charts rank from (_crFull, _buildBuChartRunFull), never ranks on its own.
- "Biggest fall" = songs still on the chart (no "biggest exit").

## My calls (tell the user)
- The gold ▶ Countdown button sits in the Songs chart's header next to
  ▶ Animate Chart (the chart's own play buttons), plus "Chart countdown" in
  ⋮ → Actions next to the week's soundtrack.
- Options (places, time, Off the Chart, Bubbling Under) are a small sheet
  inside the player (⚙ button); it opens by itself the first time.
- No Share / video in this first version (the soundtrack's Share panel is
  built around picking slides for a film).

## Steps
1. Engine: cdBuildData (story.js) — chart, moves, runs, honours, Off the
   Chart, Bubbling Under + tags, ones to watch; player hooks (slide times,
   no speed button, no Share).
2. Screens: cdBuildSlides — opening, Off the Chart, Bubbling Under, rest,
   one per place, breaks, drumroll, #1, wrap-up; songs + backups per screen.
3. Options sheet + entry buttons (header + ⋮ Actions), saved choices.
4. Words in all 4 languages.
5. Click tests (weekly + monthly, sizes, switches, phone), changelog entry,
   version bumps.
