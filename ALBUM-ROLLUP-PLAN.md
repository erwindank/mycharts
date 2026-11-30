# Album roll-up switches — pre-evaluation and plan

Written 2026-11-23. ALL STEPS (1–13) BUILT by 2026-11-30; switch 13
(versions) stays a later project. Switches 9–11 and the one-step rule added 2026-11-28.

The idea: plays of a song from its single, EP or deluxe edition can also count
for the main album, and the user decides how through switches. This file checks,
switch by switch, that every screen would change the right way before any code
is written.

---

## How the app counts this today (why most screens follow on their own)

There is one shared step that answers "does this play also count for an album,
and which one?" (`rollupParentOf` in app.js, built from `rollupMap`). Almost
every screen that ranks or certifies albums asks that step:

| Area | Asks the shared step? |
|---|---|
| Albums chart (week / month / year / day) | yes |
| All-Time albums chart | yes (counts early single plays) |
| Chart runs, peaks, Bubbling Under, Off the Chart, New Entries | yes |
| Records rankings (#1s, weeks on chart, debuts…) | yes |
| Records certifications table | yes |
| Cert badges on chart rows (period charts) | yes (fixed today, b21bcda) |
| Certification wall reel, "Certified this period", notifications | yes (fixed today, b21bcda) |
| Album window (total, plaques, Tracks, Song Chart tab) | yes |
| Artist window album rows, favourite album, album cert count | yes (fixed today) |
| Stats → Top Charts | yes |
| Listening Scores, All-Time insights, Daily, Replay | yes |
| Smart playlists / chart playlists | yes — they read the charts |

**So any switch built inside that shared step reaches all of the above with no
extra work.** That is the main safety net.

### Places that counted albums on their own (gaps) — FIXED 2026-11-23

Gaps 1–4 and 6 below were fixed in one commit (single plays now count toward
the album in Awards nominees + picker, Album of the moment, Records album
milestones, Stats top albums; the album and artist window plaques certify on
the same figure as Records at both levels). Gap 5 left as is on purpose.
Checked in a browser with a made-up single-then-album library.


These ignore "singles count toward their album" even now. Each needs a
decision, separate from the new switches:

1. **Awards nominee list (album categories)** — nominee play counts are the
   album's own plays only. Suggest: follow the switch, counting single plays
   from the album's release date on (awards cover one year, like a period chart).
2. **"Album of the moment" spotlight** (last 21 days) — own plays only.
   Suggest: follow the switch, from release date on.
3. **Records album milestones** ("fastest to 100 plays") — own plays only.
   Suggest: follow the switch, counting every play (it is a running total).
4. **Stats tab top albums** (stats.js) — own plays only. Suggest: follow the switch.
5. **Records album streaks and back-to-back runs** — own plays only. Suggest:
   leave as is. A streak is "days you played this release", and a single isn't it.
6. **Album plaque in the album window at the "Album page only" level** — counts
   the single's plays, while Records doesn't. Switch 8 settles this.
7. **Events anniversary order** (found 2026-11-28) — `_evReleasePlays` in
   app.js counts album plays on its own to decide which anniversaries show
   first (Coming up, Recent, Today, calendar; the rest hide behind "show
   all"). It ignores today's singles switch, and it only recounts when the
   number of plays changes, so a switch flip would not refresh it. Fix:
   count through the shared helper with the album page's figure (every play,
   early ones included), and reset its cache on any switch change. Birthdays,
   releases (MusicBrainz) and shows do not use plays — unaffected.
8. **Soundtrack chapter 1 album grid** (found 2026-11-28) — the band of album
   covers that comes apart (app.js, "Chapter 1's band") picks the period's
   most-played albums on its own. Fix: count through the shared helper with
   the period figure, so it shows the same albums as that period's chart.
   Low risk (it only picks which covers show).

9. **Share images' top albums** (found by the search script, 2026-11-28) —
   `shTally` in app.js ranks a period's albums on its own for the share
   pictures. Fix: the helper's period figure, so the picture matches the
   period's albums chart.
10. **Soundtrack favourite album** (found by the search script, 2026-11-28) —
   the featured artist's "favourite album" and the artist pop-up's album list
   (`stRenderFeaturedArtist`, `stOpenArtistModal`) count on their own. Fix:
   the helper's period figure, like the artist window's album rows. The album
   play streak shown there stays the album's own plays.

Playlists only use album names to pick a cover, so they are unaffected.

---

## The 8 switches, one by one

Each entry: what it does → how it gets everywhere → what could go wrong → how
it gets checked.

### 1. EPs count toward their album
*Off / Album page only / Charts too* — same choices as singles.

- **How:** the shared step today only looks at releases marked "single". It
  would also look at "EP". Every screen in the table follows.
- **Rule:** an EP's songs can only count for a real album, never for another
  EP or a single. Matches what we agreed (the two "A Minute…" EPs don't share).
- **Risk:** if EPs sit *with* albums on the same chart, the EP and the album
  would both rank with the same plays. **Guard:** like singles today, "Charts
  too" only works while EPs are Apart or Left out; otherwise it acts as
  "Album page only".
- **Check:** an EP-then-album artist (e.g. Myles Smith) on: album chart rows,
  All-Time, album window total, Records certifications, cert wall, a past
  week's chart before the album came out (must be unchanged).

### 2. Each song finds its own album
*On / Off (off = today: the whole single goes to one album)*

- **How:** the shared step today stores one album per single. It would store
  one album per song on the single. Screens ask per play, so none of them
  notice the difference.
- **Risk:** low. The album window line "counted from these singles" must list
  a single under every album it feeds.
- **Check:** a two-song single whose songs landed on two albums — each album
  gains only its own song's plays; the totals of the two together equal the
  single's plays of those songs.

### 3. Which album gets the plays
*First album the song was on / Most-played album (today)*

- **How:** chooses the winner inside the shared step. "First" uses the
  album's start date (typed date → date found online → first play).
- **Decided (user, 2026-11-23):** the album's start date is already editable
  on the album page, so a wrong pick is fixed by hand there. Decide by that
  date (typed → online → first play).
- **Check:** a song on a studio album and a later greatest-hits — the studio
  album wins, even if the greatest-hits has more plays.

### 4. Plays from before the album came out
*Count them on All-Time and certifications (today) / Only from release day on*

- **How:** one flag inside the shared step. Period charts already only count
  from release day; this switch extends that to All-Time, certifications and
  the album window.
- **Risk:** low. With it off, an album's total in its window will be lower
  than "single + album" added by hand — the window should say so in a line.
- **Check:** album window total, All-Time chart and Records certifications all
  show the same number.

### 5. Deluxe becomes a release type
*Mark: Deluxe (next to album / single / EP / live / soundtrack) · Setting:
With albums / Apart / Left out — like singles and EPs*

- **Decided (user, 2026-11-23):** replaces the earlier "merge the deluxe into
  the main album by name" idea. Nothing is renamed as a whole, so the deluxe
  keeps its own page, rating, cover, date and awards (no hidden data).
- **Which album is "main":** the same artist's album whose title is the deluxe
  title minus the deluxe part ("Bright (Deluxe)" → "Bright"); the app already
  recognises deluxe titles (_isDeluxeAlbum: "Deluxe", "Expanded",
  "Anniversary Edition"…, not "Taylor's Version"). Auto-detect may suggest the
  mark; the user can always set or clear it by hand. No main album played →
  the deluxe just stays its own release.
- **Apart:** deluxes get their own small chart (like Singles). **Left out:**
  no chart. **With albums:** stays on the Albums chart (today).
- **Check:** marking and clearing a deluxe; Apart / Left out move it off the
  Albums chart; its page still shows its rating and awards.

### 6. What a deluxe counts
*All its songs / Only its new songs / Merge into the album (added 2026-11-28)*

- **All its songs:** every deluxe play stays on the deluxe. Songs that are
  also on the main album count for the album too (the same "also counts" as
  singles, per song — bonus songs never do). Like singles, at "Charts too"
  this needs Deluxe set Apart or Left out, else it acts as Album page only.
- **Only its new songs** (how the user streams): plays of songs that are also
  on the main album **move** to the main album and stop counting for the
  deluxe. The deluxe keeps only its bonus songs — own row, plaque, page.
  Nothing is double, so it works even with Deluxe set With albums.
  Built with the same per-song move the "Lover" single/album split already
  uses (_rsApply); never written back to the sheet, Last.fm or Raw Data.
- **Merge into the album** (Billboard's way — it folds editions into the
  original album, e.g. SZA's *SOS* with its deluxe): every deluxe play,
  bonus songs too, also counts for the main album. The deluxe gets no chart
  row and no plaques of its own (acts as Left out on charts), but keeps its
  page, rating, cover and awards. Nothing is renamed — an "also counts", not
  a move — so it works with Deluxe set to any of With / Apart / Left out.
- **What the windows show (all three choices):** the deluxe window always
  shows its own (pure) plays, never mixed with the album's, plus a line:
  "also counts for: Bright" (All) / "the shared songs count on Bright"
  (Only new) / "counted inside Bright on the charts" (Merge). The album
  window shows its own plays + what the deluxe gives; with Merge, the
  deluxe's bonus songs appear in Tracks marked "from the deluxe".
- **Check:** a deluxe with 2 shared + 1 bonus song — "All": deluxe = all
  three, album gains the two shared; "Only new": deluxe = bonus only, album =
  its own + the shared deluxe plays; "Merge": deluxe off every chart, album =
  its own + all three; no song counted twice anywhere.

### 5b. How a deluxe finds its main album (added 2026-11-28)

Not every deluxe says "Deluxe" ("Midnights (3am Edition)", "Future
Nostalgia: The Moonlight Edition", "The Tortured Poets Department: The
Anthology"). Three layers:
1. **Title words** — _isDeluxeAlbum already knows Deluxe / Expanded /
   Anniversary / … Edition; add ": The … Edition", "The Anthology" and similar.
2. **Song overlap** — a release by the same artist that holds most of an
   album's songs (≥ 70%) plus extra songs, first played later, is suggested
   as "looks like a deluxe of Midnights", whatever its title.
3. **The user confirms** — the Deluxe mark stores **which album** it belongs
   to ("Deluxe of: [pick album]"), set or changed by hand in the release
   manager / album page. Once set, the title is never guessed again.
Auto-detect only suggests; nothing becomes a deluxe without the user.
Synced like the other marks.

### 7. Greatest hits and compilations get single plays
*Off / From the best-of's release date on (added 2026-11-28, RIAA rule) / On*

- **From its release date on:** the RIAA rule — a song counts for the studio
  album **or** the best-of, never both, and the best-of only gets plays
  from its own release date on; earlier plays stay with the studio album.

- **How:** inside the shared step, a compilation can't be picked as the album.
- **Decided (user, 2026-11-23):** an artist's own best-of gets its own mark,
  "Best-of / Greatest hits", separate from "Treat as compilation" (which moves
  the album to Various Artists — a best-of stays the artist's). Set by hand on
  the album page; title words ("Greatest Hits", "Best of"…) may only suggest it.
- **Check:** a song on a studio album and a best-of — only the studio album
  gains; with no studio album, the plays stay on the single.

### 8. Certifications use combined plays
*Follow the charts setting (today) / Always / Never*

- **How:** today certifications follow "Charts too". This gives them their own
  setting. Places that read it: Records certifications, cert wall and reel,
  notifications, chart-row cert badges, album window plaques, artist window
  album plaques, Listening Scores weights.
- **Risk:** the album window plaque and the Records table must read the same
  setting, or they disagree (gap 6 above).
- **Check:** pick an album right at a plaque threshold; flip the setting; every
  place listed above shows the same plaque.

---

## Sharing between releases (added 2026-11-28, user)

### Found in the code: a single can feed an EP or a deluxe

Today a single's plays go to whichever other release has the most plays of
the song; only other singles are skipped (rollupMap in app.js). So if an EP
has more plays of the song than the album, the single feeds the **EP**, not
the album — and with switch 1 on, those plays would hop single → EP → album.

**Fix (decided):** with the new switches below off, only a real album can
take a single's or an EP's plays. Singles, EPs and deluxes give, never take.
One exception kept: a single of a deluxe **bonus song** (not on the main
album) still goes to the deluxe, as it does today.

### The one-step rule (holds for every switch)

Each play counts once for the release it was played from, and **at most once**
for each other release that has the song. Plays only ever go one step: a
release only passes on its own (pure) plays, never a total that already holds
someone else's plays. So no release can ever count the same play twice.

Built as one list per play — "the releases this play counts for" — with no
repeats, each getting +1. "Same song" = the app's song key (title + artist);
"Sunrise (Remix)" stays apart.

### The three new switches — all optional, all Off by default

| Switch | Who shares the song's plays | Off (default) |
|---|---|---|
| 9. Singles count for EPs and deluxes | a single gives to **every** EP and deluxe with the song | single gives only to the album |
| 10. EPs share with each other | EP A and EP B give each other their own plays | EPs keep their own |
| 11. Albums share with each other | Album X and Album Y give each other their own plays (and a single gives to both) | one album gets them (switch 3) |

Switch 11 has a middle choice (added 2026-11-28, RIAA rule): **Off / Only
duets on each artist's own album / All albums**. "Only duets": a song with
two lead artists counts for each artist's own album (the RIAA allows this
when both are primary artists); everything else stays one album.

Example (all of one song "Sunrise"): single 50, EP A 80, EP B 20, Album X 30,
Album Y 10.

| Release | All off | 9 on | 9 + 10 on | 9 + 10 + 11 on |
|---|---|---|---|---|
| Single | 50 | 50 | 50 | 50 |
| EP A | 80 | 130 | 150 | 150 |
| EP B | 20 | 70 | 150 | 150 |
| Album X | 180 | 180 | 180 | 190 |
| Album Y | 10 | 10 | 10 | 190 |

(Assumes singles and EPs count toward the album, switch 1 on. Album X with
all off = 30 own + 50 single + 80 EP A + 20 EP B, each once. It never takes
EP A's 150 — only EP A's own 80. With 11 on, both albums hold every play of
the song exactly once: 30 + 10 + 50 + 80 + 20 = 190.)

**How they fit the other switches:**
- **9** at the charts follows the same guard as singles today: it reaches the
  charts only while singles are Apart or Left out; otherwise only the EP /
  deluxe pages count it.
- **9** with deluxe "Only its new songs" (6): the shared songs already moved to
  the album, so the single only feeds the deluxe for bonus songs.
- **11** on: switch 3 (which album) is greyed out — every album gets them.
- **7** (best-ofs) still decides if a best-of joins in at all, giving or taking.
- Live albums and soundtracks stay out of 11 (same title, usually a different
  recording).
- Artist totals, plays per day and the masthead never change — they count
  plays directly, not album rows.

**Checks:**
- With 9–11 off, every number matches today (after the "only real albums"
  fix above, which is its own change and gets its own before/after check).
- No release counts the same play twice; plays never go two steps.
- Album totals are the same with 9 and 10 on or off.
- Each EP / deluxe goes up by exactly the single's plays of its songs (9).
- Turning a switch off puts every chart, record and plaque back exactly.

### 12. Songs count for their single from any release (added 2026-11-28)
*Off / Single page only / Charts too*

The other direction: today a single (the release) only counts plays made
from that single. (The **song** already counts every play from every
release — song chart and song window are not touched by this switch.)

- **Per song, not a lump sum:** each song on the single counts its plays
  from every release that has that song. A B-side only on the single keeps
  its own plays. The single's total = the sum of its song rows, like albums.
- **Several singles:** a song on two singles (the single and a later
  "… (The Remixes)" single) counts for both, once each.
- **One-step rule:** album / EP / deluxe plays go straight to the single,
  once; they never pass on from the single to anything else. Album and EP
  numbers never change.
- **Guard:** at Charts too it needs Singles Apart or Left out; otherwise it
  acts as Single page only.
- **Later singles** (a "third single" months after the album): on period
  charts the single only counts other releases' plays **from the single's
  own release date on** (typed → found online → its first play, the same
  start-date row as albums, on the single's page). Plaques count every play.
- **Real life:** RIAA single awards count the song across its versions, not
  just the single release → Billboard default **On** (Charts too, Singles
  Apart).

Example: single "Sunrise" holds Sunrise (50 from the single; 80 from EP A,
30 from the album) and Moonlight (B-side, 10, only on the single).

| | Off | On |
|---|---|---|
| Single — Sunrise row | 50 | 160 |
| Single — Moonlight row | 10 | 10 |
| Single total | 60 | **170** |
| EP A / Album | 80 / 160 | 80 / 160 (unchanged) |
| Song "Sunrise" | 160 | 160 (always was) |

**Checks:** the single total = sum of its rows; album / EP / song numbers
unchanged; a third single doesn't chart before its own release date; off
puts everything back.

### 13. Versions count for the original song — LATER, own project
*Off / For the single only / Everywhere*

Today "Sunrise (Remix)", "Sunrise - Acoustic", "Sunrise (Sped Up)" are
separate songs (own key, row, plays). The app already recognises these tags
(RS_VERSION_RE in app.js) but only to keep a remix out of the wrong place.
The RIAA (single awards) and Billboard (Hot 100) both **combine** versions
with the original.

- **For the single only:** the single's "Sunrise" row also counts the
  remix / acoustic / sped-up plays. Song charts unchanged.
- **Everywhere:** version plays also count for the song "Sunrise" on song
  charts, runs, records and plaques. **This is the big one** — it is the only
  switch that touches the **song** charts, so every song run, record and
  plaque can move. Needs its own plan, its own self-check (song side) and its
  own before/after, after everything here is finished.
- Open questions for that project: which tags count (live? covers never),
  versions by a different lead artist, the 90-second length rule the RIAA
  uses, and how the song window lists its versions.

---

## Warnings on the switches (user, 2026-11-23)

Instead of the app deciding for everyone, each switch shows a plain warning
under it about what it will do, so the user decides if that works for them.
Shown only for the choices that trigger it; the in-site warning window
(never browser confirm()) when turning on the ones that rewrite history.

- **Deluxe "All its songs" at Charts too while Deluxe is With albums (6):**
  "Deluxes are on the Albums chart, so this works like Album page only — set
  Deluxe Apart or Leave out for the charts to count them."
- **Deluxe "Only its new songs" (6):** "The deluxe will be small: it only
  counts its new songs, so it will rarely chart or certify. Past weeks where
  you played the shared songs from the deluxe will show them on the main
  album instead."
- **EPs / singles at "Charts too" while set With albums (1):** "EPs are on the
  Albums chart, so this works like Album page only — set EPs Apart or Leave
  out for the charts to count them." (same note for singles)
- **Each song its own album (2) / which album (3):** "If the wrong album gets
  the plays, change the album's start date on its page."
- **Plays before release (4), off:** "The album page total will be lower than
  the single + album added up."
- **Compilations get single plays (7), on:** "A best-of and the original album
  can both gain the same single's plays."
- **Certifications setting (8):** "Turning this on can award several plaques at
  once" (and no notification burst, see below).
- **Singles count for EPs and deluxes (9), on:** "The single's plays count
  for every EP and deluxe with the song, so two EPs can climb — and certify —
  from the same single plays."
- **EPs share with each other (10), on:** "EPs with the same song share its
  plays, so both can chart and certify from the same plays."
- **Albums share with each other (11), on:** "Albums with the same song share
  its plays, so both can chart and certify from the same plays. Records like
  #1s can count those plays for both."
- **Songs count for their single (12), on:** "Your singles will count every
  play of their songs, so a single's row and plaques will match the song's.
  The Singles chart will look a lot like the Songs chart."
- **Versions (13), Everywhere:** "Remixes and other versions will count for
  the original song, so song charts, records and plaques can change."
- Any switch that can move charts: a one-line preview of what changes
  ("12 albums go up, 3 new plaques, 2 chart #1s change") inside the warning.

## Keeping it from tangling (user, 2026-11-28)

With 11 switches, checking every screen by hand for every combination is not
possible. So the build makes mistakes hard to write and quick to spot.

### 1. One place does the counting

One helper answers "which releases does this play count for?" from the
switches and the purpose: **period** chart (week / month / day / year),
**running total** (All-Time, album page) or **certification**. Every
screen below asks it and never counts albums by itself. (The 7 gaps above
were all screens that counted on their own.)

### 2. A search that catches anything counting on its own

A small script lists every place in the code that tallies album plays
(albumKeyOf / p.album inside a counting loop). Anything that does not go
through the helper is flagged, except the ones meant to stay on own plays:
Dank 100, album streaks / back-to-back runs, Raw Data, library search.
Run before every commit — a new screen that forgets the switches is caught
the same day. (It would have found gap 7.)

### 3. A built-in self-check with the test library

Loads the test library (see the checklist below), sets the switches, and
tests rules that must hold whatever the switches are:

- Everything off → every number matches a saved copy of today's numbers,
  exactly.
- No release counts the same play twice; plays never take two steps.
- One release, one figure: album window total = All-Time row = Records
  cert figure; chart row = share image = printable PDF.
- Chart runs, peaks, weeks on chart, NEW / RE, arrows and Records #1s match
  the weekly charts they come from.
- Every place that shows a plaque shows the same plaque for the same release.
- Award nominee counts = the helper's count for that year.
- Events anniversary order follows the album page's figure.
- Artist totals, plays per day and the masthead never change.
- Turning a switch off puts every number back exactly.

### 4. Smart coverage of combinations

Every combination would be thousands of runs. The self-check covers **every
pair of switch settings at least once** (about 25 runs) plus a few extremes
(everything on; everything on with every type With albums; everything on
with every type Apart). Most mix-up bugs show between two switches.

### Everything that must follow the switches (named, so none is forgotten)

- **Charts:** Albums chart (week / month / year / day / All-Time), Singles /
  EPs / Deluxe charts when Apart, the combined "All" view, Bubbling Under,
  Off the Chart, New Entries, chart race video.
- **Chart runs and tags:** runs, peaks, weeks on chart, NEW / RE, movement
  arrows, plays-peak badges, "Inside your Top N" insights.
- **Certifications:** Records certifications table + per-type columns, cert
  wall, "Certified this period" reel, cert ladder per type, **cert tags** on
  chart rows (album rows and the album badge on song rows), plaques and
  "plays to next plaque" in the windows, new-certification notifications (no
  burst), cert plaque share image.
- **Records:** #1s, weeks at #1, debuts, longest runs, ties, play milestones,
  fastest to N, "Released as a single first", record tags, new-record
  notifications. (Album streaks / back-to-back runs stay on own plays.)
- **Scores:** Listening Scores and auto scores (autoscore.js) — they read
  plays, chart runs and certs. The user's own 0–10 ratings never change
  (typed by hand); only the figures the app works out can move.
- **Windows:**
  - *Album:* total, Tracks (rows must still add up to the total, shared plays
    shown on each song's row), plaques + plays to next plaque, chart runs,
    Song Chart tab, "counted from these singles / EPs / deluxes" line,
    start-date row. Streaks tab stays on own plays.
  - *Single / EP / deluxe* (open in the album window): own total + what
    switches 9 / 10 add, its plaques and runs, a line "also counts for:
    Album X, EP B" and where extra plays come from. All off = as today.
  - *Song:* its own plays, runs and plaques never change; the album line and
    the album's cert badge follow the album's new figure.
  - *Artist:* total plays and plays per day never change; album rows,
    favourite album, Music tabs (Albums / Singles / EPs / Deluxe / Appears
    on), cert counts, accomplishments and Records counts follow.
- **Stats, Daily and the rest:** Stats top 5, movers, top charts, overview
  tiles, volume graph, spotlight cards (album of the moment), stats tiles
  banner, Daily, Replay, All-Time insights, Compare.
- **Events:** anniversary order (gap 7).
- **Soundtrack:**
  - *Number ones* chapter (stRenderNumberOnes): reads the chart runs, so it
    follows on its own — but its type pills (Songs / Artists / Albums +
    Singles / EPs while Apart) must also grow **Deluxe** once it is a type.
  - Chapter 1 album grid (gap 8).
  - Reel, discoveries, peak day, stories and the Grammys chapter count songs,
    artists and days — not albums — so the switches don't touch them. The
    album name shown under a song is the play's own (real) album.
- **Games:** every game (Higher or lower, Year, First, #1, Tune, Plays, Big,
  Peak, Whose, Odd one out) works on **songs and artists** only, from song
  plays and the song chart runs. No switch can change them. The only thing to
  check: the "Lover"-style split and the deluxe move rename albums, never
  songs, so song keys and every game stay the same.
- **Awards:** nominees + picker, Best EP / Live / Deluxe / Reissue; saved
  winners and ceremony / share links unchanged. Best Deluxe should follow
  the Deluxe mark, not only title words.
- **Sharing and outside:** chart cards, chart-run cards, filmstrip, mosaic,
  stats share, printable PDF, Board posts with a chart.
- **Playlists:** smart playlist rules (chart / Bubbling Under / New / cert
  rules), automatic chart playlists.
- **Must NOT follow:** Dank 100, Raw Data, library search, Push to Sheet —
  they keep the real album names and own plays.

### Known traps found in the code (2026-11-28)

1. **Stale counting.** The roll-up map is only rebuilt when `singleRollup`,
   the release marks or the plays change (rollupMap in app.js). Every new
   switch, the Deluxe type and the Best-of mark must join that check and
   retire the Records / cert / chart-run caches, like setSingleRollup does.
2. **Levels per type.** Singles, EPs and deluxes each fall back to "Album page
   only" on their own while set With albums. The helper keeps each source's
   type and level, and the album window says what reaches the charts and
   what only counts on the page.
3. **Compilations today.** A Various Artists compilation can win a single's
   plays now. Switch 7's default must match that, or the change is announced
   as its own before/after.
4. **"First album" flipping.** Release dates are only looked up for the album
   that already won, and only at "Charts too". "First album" needs dates for
   every candidate at every level; until they are in, use first play, and
   never switch the winner mid-session (apply on next load or after a notice).
5. **Two renamers.** The deluxe "Only its new songs" move and the "Lover"
   split both rename plays before keys are built. One rename step, fixed
   order (deluxe move first, then split), both start from the real album
   name, and each undoes cleanly without touching the other.
6. **Renames leak outside.** dank100.js reads the play's album name after the
   rename, so the split already changes what goes to the Dank 100, and the
   deluxe move would too. Dank 100, Raw Data, search and Push to Sheet must
   read the real album name.
7. **Cert setting vs chart level.** One shared "count combined plays for
   certs?" check that every plaque spot reads; plaque progress uses the same
   figure as the plaque; switch 4 applies the same way to All-Time, certs and
   the album window.
8. **Sync.** Every new setting and mark goes in the synced settings list
   (firebase.js), or two devices show different charts.
9. **Deluxe as a third type.** Code assumes the separable types are only
   singles and EPs (`SEPARABLE_TYPES = ['single', 'ep']` in app.js): Records
   per-type columns, per-type chart runs, cert ladders, filter chips, the
   Soundtrack Number ones pills. Each must learn 'deluxe', or a deluxe set
   Apart ends up with no history.
10. **Best Deluxe award.** It picks by title words; the Deluxe type is a mark
    the user sets. Rule (changed 2026-11-30 by the user): a Deluxe mark
    says yes, a mark of another type says no, and an unmarked release is
    still spotted by its title words.

### Already safe (checked in the code 2026-11-28)

- **Notifications:** new-certification notices only fire for certs dated
  after the last one told (`certAt` in notifications.js). Plaques a switch
  adds in the past stay quiet by themselves; only recent ones would notify —
  the "marked as already told" rule covers those.
- **Saved awards:** picks are stored by album; the deluxe keeps its own
  name, so they stay.
- **Moves:** a moved play ("Only its new songs") leaves the deluxe, so it is
  never counted twice.
- **Past weeks:** weeks from before an album came out stay as they are, as
  long as switch 4 and the release-date rule do not change for period charts.

## Safety rules for every step

- **Off = no change.** Before and after each step, compare with real plays:
  albums chart for 3 past weeks, All-Time, Records #1s and certifications
  table, cert wall count, one album window, one artist window. With every new
  switch off, all must match exactly.
- **Nothing is ever written back.** Plays, sheet and Last.fm stay as they are.
- **Preview before turning on.** Each switch shows what it would change
  ("12 albums go up, 3 new plaques, 2 chart #1s change") before it is applied.
- **No notification burst.** Turning a switch on marks the certifications and
  records it creates as already told.
- **Awards picks already made stay.** Only nominee play counts can change.
- **All three data sources** (Last.fm, Google Sheet, uploaded file) — nothing
  here depends on the source; it only needs album and artist names.

## Checklist for every switch (user, 2026-11-23)

The pre-evaluation above is a code reading, not a test. Each switch is only
done when every row below has been checked **in a browser** for that switch,
once with it off (must match today exactly) and once with it on. Rows marked
⚠ were seen in the code to count albums on their own (do not use the shared
step) and need their own fix if the switch should reach them.

**Test library** (made-up CSV, one artist, loaded with parseCsv — see
[[project_browser_verification]] in memory): a 2-song single before the album;
two EPs ("…" and "…, A Moment…"); the album; a deluxe with 2 shared songs + 1
bonus; a best-of with one album song; a joint album; a compilation; a
same-name title-track single ("Lover"-style split); plays before and after the
album's release; enough plays to cross gold/platinum on lowered thresholds.
For switches 9–11: one song on a single, two EPs and two albums (the
"Sunrise" example above), with the EP played more than the album.

### Charts and history
- [ ] Albums chart — week, month, year, day, All-Time; Singles / EPs / Deluxe
      charts when Apart; the combined "All" view
- [ ] Chart runs, peaks, weeks on chart, NEW / RE, movement arrows
- [ ] Bubbling Under, Off the Chart, New Entries
- [ ] A past week from before the album came out (must not change)
- [ ] Chart insights ("Inside your Top N"), plays-peak badges

### Certifications
- [ ] Cert badges on chart rows (album rows and the album badge on song rows)
- [ ] Records certifications table + per-type columns (singles / EPs / deluxe)
- [ ] Cert wall plaques, "Certified this period" reel
- [ ] Album window plaques + "plays to next plaque"; artist window plaques and
      certification counts; song window
- [ ] New-certification notifications (and no burst when a switch is flipped)
- [ ] Certification ladder per type (a deluxe's ladder once it is a type)

### Records
- [ ] #1s, weeks at #1, debuts, longest runs, ties — per type
- [ ] Play milestones (first to 50…), fastest to N
- [ ] "Released as a single first"
- [ ] Album streaks / back-to-back runs (meant to stay own plays)
- [ ] New-record notifications

### Windows (modals)
- [ ] Album window: total, Tracks, Song Chart tab, "counted from these
      singles/EPs/deluxe" line, start-date row
- [ ] Artist window: Overview (favourite album, counts), Music → Albums /
      Singles / EPs / Deluxe / Appears on, accomplishments
- [ ] Song window: its album line and badge
- [ ] Single / EP / deluxe opened in the album window

### Stats, Daily and the rest
- [ ] Stats: top 5, biggest movers, top charts, overview tiles, volume graph
- [ ] Spotlight cards (album of the moment), stats tiles banner
- [ ] Daily tab, Replay (chart replay credits), All-Time insights
- [ ] Compare tab
- [ ] Chart race video (follows the shared step since 2026-11-23, running
      total like All-Time; new switches must reach it too)
- [ ] Library search results, Raw Data (must keep the real names)

### Awards
- [ ] Nominees + picker for album categories; Best EP / Best Live / Best
      Deluxe / Best Reissue ('rt:' and title categories) with the Deluxe type
- [ ] Saved winners from past years unchanged; ceremony and share links

### Sharing and outside
- [ ] Share images: chart cards, chart-run cards, filmstrip, mosaic, stats
      share, cert plaque share
- [ ] Printable chart PDF
- [ ] Dank 100 — **stays as it is (user, 2026-11-23):** the shared chart counts
      albums by their own plays and ignores every switch, so every user is
      counted the same way. Check only that it is unchanged.
- [ ] Board posts that embed a chart

### Playlists, ratings, genres
- [ ] Smart playlist rules (chart / Bubbling Under / New / certification rules)
- [ ] Automatic chart playlists
- [ ] Ratings (album rating ↔ deluxe), Listening Scores, rating fun
- [ ] Genre Library album pages

### Settings and words
- [ ] Settings → Releases: the new switches, warnings, preview; the Deluxe
      type in the release manager, auto-detect, bulk marking
- [ ] Firestore sync of the new settings and marks (second device)
- [ ] All three data sources (Last.fm, Google Sheet, uploaded file)
- [ ] Translations ES / PT-BR / PT-PT, Charts Guide wording, changelog,
      What's New card

## Steps

1. ~~Close gaps 1–4 above (Awards nominees, Album of the moment, milestones,
   Stats top albums) so everything follows today's switch.~~ Done 2026-11-23.
1b. Before any switch: build the counting helper, the search script and the
   self-check (see "Keeping it from tangling"), save today's numbers as the
   copy to compare against, and close gaps 7 and 8 (Events anniversary
   order, Soundtrack album grid).
   **Built 2026-11-28:**
   - Helper: `rollupTargets(p, purpose)` / `rollupOn(purpose)` /
     `rollupAllFor(p, purpose)` in app.js, purposes RU_PERIOD (period
     charts), RU_TOTAL (All-Time, race, milestones), RU_CERT (plaques),
     RU_PAGE (a release's own window). Every one of the ~40 places that asked
     `rollupParentOf` now asks the helper; `rollupParentOf` is internal.
   - `tools/rollup/rollup-scan.mjs` — the search; `OWN_PLAYS` names every
     function allowed to count a release's own plays, with its reason.
   - `tools/rollup/rollup-check.mjs` + `testlib.mjs` — the self-check: the
     test library in the real app (fixed clock, no network, seeded random,
     reduced motion so count-up numbers read their final value), ~250
     probes per combination of settings, saved in `tools/rollup/baseline/`.
     Save the copy from the last commit with a worktree and `ROLLUP_SITE`.
   - Gaps 7, 8, 9 and 10 closed in their own commit after the helper.
2. Settings: new "Album roll-up" group with the switches, all set to today's
   behaviour, plus the preview.
   **Built 2026-11-29:**
   - Settings → Releases has its own **Album Counting** group (#rollupGroup,
     after Release Types); the singles switch moved into it. Each later step
     adds its own switch row here — rows only appear once the switch works,
     so no dead controls.
   - Preview: `rollupPreview(tryIt)` counts the library twice through the
     helper (as it is / with the change swapped in for a moment, then put
     back) → albums up / down on All-Time, releases with a higher / lower
     plaque, weeks whose #1 album changes, and the 3 biggest moves.
     `_ruSnapshot` / `_ruCompare` / `_ruCertStep` in app.js.
   - Warning window: `rollupAskThenApply({ title, warn, tryIt, apply })` —
     the in-site window (Cancel focused, Escape / backdrop cancel), switch's
     warning + preview, "Change it". Buttons pinned on phones. The singles
     switch asks only when it moves charts (into / out of Charts too); Off ↔
     Album page only applies at once.
   - Click test (scratch, not committed): preview numbers equal the real
     change after "Change it"; Cancel / Escape change nothing; Off gives the
     first counts back exactly.
3. "Only real albums take plays" fix (singles never feed an EP / deluxe,
   bonus-song singles still go to the deluxe), built as the one-step
   per-play list so switches 9–11 slot into it later.
   **Built 2026-11-29:** `takerOf` inside rollupMap: single / EP = never
   takes, deluxe title (_isDeluxeAlbum) = only when no real album has a
   song of the single, everything else = takes. The per-play list is
   rollupTargets (already a list from step 1b); 9–11 widen `takerOf`.
   Before/after (test library): the only move is single "Sunrise" →
   album "Second Wind" instead of EP "Early Hours" (EP played more). Week /
   month / year counts changed for those two releases only; the EP's 4×
   diamond (from single plays) went, the album got its first diamond. Off
   combos unchanged. A single of the deluxe bonus song "Afterglow" (added
   in the page for the test) still goes to "Horizon (Deluxe)". A single
   whose song is only on an EP now feeds nothing (decided). Baseline
   re-saved.
4. Switch 2 (each song its own album) and 3 (which album).
   **Built 2026-11-29:** the roll-up map was rebuilt as ONE engine for every
   switch (`_ruBuild` in app.js): per source release and per song, a list of
   targets `{ ak, lvl, ps, as, ae }` (level, period start, start/end for
   every purpose). `rollupTargets` filters that list per play and purpose.
   All switch values live in `ruCfg` (localStorage `dc_rollup_cfg`, synced),
   defaults = how the app always counted; with every default the 9 old
   combinations matched the saved copy exactly. Settings rows come from
   `RU_ROWS` (one entry per switch) drawn by `ruRenderRows()`; a change that
   moves charts / plaques asks with the preview window, one that doesn't
   applies at once. "First album" uses dates known when the visit began
   (`_ruStableStart`), so the winner never flips mid-visit (trap 4).
   Test library: added single "Wires" (Wires + Riptide) and album "Riptide".
   Checks: first out → only Horizon / Second Wind / Static Bloom / Riptide
   move; + each song → only Riptide gets its own song back.
5. Switch 7 (compilations).
   **Built 2026-11-29:** new release type `bestof` ("Best-of / Greatest
   hits", album page select; "Best-of?" button when the title reads like
   one). Switch 7 = on (default, as before) / from its release date / off.
   Checks with Greatest Hits marked: the mark alone moves nothing; off moves
   nothing here (they never won); "from" splits each single's plays at the
   best-of's / compilation's start (studio album before, best-of after).
6. Switch 1 (EPs).
   **Built 2026-11-29:** row "Add an EP's plays to its album" (Off / Album page
   only / Album page + charts; charts needs EPs Apart or Left out, the row
   shows the level it really works at). Check: "Early Hours" → Horizon,
   "…A Moment Later" → Second Wind; only those two albums move; at charts
   while EPs are With albums nothing on the charts moves.
7. Switch 4 (plays before release).
   **Built 2026-11-29:** row "Plays from before the album came out" (Count
   them / Only from release day). Check: period counts unchanged, All-Time
   totals drop, plaques from early plays go.
8. Switch 8 (certifications setting).
   **Built 2026-11-29:** row "Certifications use the added plays" (Follow
   the charts / Always / Never). Check: Always at page level adds plaques
   with no chart change; Never = exactly the plaques of all-off. The
   self-check's one-figure rule now compares the window with the page
   figure, and with the plaque figure only when both count the same links.
   `--save-new` saves a first copy for combinations added since the last save.
9. Deluxe release type (5) and what a deluxe counts (6).
   **Built 2026-11-29:** type `deluxe` (album page select + "Deluxe of"
   picker that stores the main album in the mark's `m`; until picked, the
   title minus its deluxe part is shown as a guess). "Deluxe?" button on an
   unmarked album whose title reads like one or that holds ≥ 70% of an
   earlier album's songs plus more (deluxeSuggestMain). Deluxe joins
   SEPARABLE_TYPES (Settings row "Deluxe editions in the albums chart");
   the places that knew only singles / EPs learned it (Records pills + New
   Charts records + icon, artist Music tab, Soundtrack Number ones and top
   lists, chart headings); deluxes certify on the album ladder, in the
   album column. Switch 6 row: Its own plays (default) / All its songs /
   Only its new songs (in-memory move in stampPlays via _dxIndex/_dxApply,
   after the split; rawAlbumOf gives the real name back) / Merge into the
   album (deluxe acts as Left out, CERT.none = no plaques of its own).
   Trap 6: the Dank 100 now reads rawAlbumOf. Trap 10: Best Deluxe = marked
   Deluxe, or unmarked with deluxe title words (a mark of another type says
   no). Title words always count (user decision 2026-11-30).
   Checks (Horizon (Deluxe) marked, of Horizon): All → only Horizon gains
   (shared songs); Only new → Horizon gains, the deluxe shrinks, and the
   Sunrise single now goes to Horizon (most plays moved there); Merge →
   Horizon gains every deluxe play and the deluxe loses its plaques.
10. Switches 9, 10 and 11 (sharing between releases) and 12 (songs count
    for their single, with the single's own start date).
    **Built 2026-11-30:** four rows (Singles count for every EP and deluxe
    with the song / EPs share with each other / Albums share with each
    other: Off · Only duets · All albums / Songs count for their single from
    any release: Off · Single page only · Single page + charts). "Which
    album" is greyed out while albums share with All albums. Duets = one
    winner per album credit. Live albums and soundtracks stay out of 11.
    Checks: the links per switch match the plan (one step, own plays only);
    every rule held in 8 new combinations incl. "everything on" with types
    Apart and with types With albums.
11. No-burst notifications, album window "where these plays come from" line,
    translations (ES / PT), What's New card, changelog.
    **Built 2026-11-30:** ntRollupSwitched (notifications.js) runs after any
    saved switch change: every plaque that exists right then counts as told,
    and the Records leaders restart silently. Album page: besides the
    singles line, "N more releases counted" (EPs, deluxe, other albums,
    switch 12) and "Also counts for X +N" on a source's own page, each with a
    See list. ruOpenSettings() opens Settings at the group. Ready-made setups
    RU_SETUPS + ruApplySetup (before / billboard / deluxe / everything /
    pageonly), previewed like any switch. Changelog entries for steps 4–10
    and the What's New card "You choose how albums count" (4 languages).
    Check: across all 36 combinations only album windows changed (the new
    lines); every rule held.
12. Charts Guide lesson "Releases & album counting" (see below), in all four
    languages, with its scenario search.
    **Built 2026-11-30:** lesson `releases` (setup area) in guide-lessons.js
    + es / pt-BR / pt-PT: 3 scenes from new shots (ru-group, ru-ask with a
    sample single marked so the preview has numbers, ru-types), 3 how-tos,
    the switches as options with their defaults, 6 challenges (ru.open,
    ru.apart, ru.preview, ru.deluxe, ru.album, ru.setup), 4 quiz questions
    on the "Sunrise" numbers. live: 'rollup' (guide.js rollupHTML) draws 15
    example cards with before/after tables, the 5 ready-made setups (each
    opens the preview through ruApplySetup) and the 24 scenarios with a
    search and "Open this setting" (opens Settings and flashes the row).
    Screen check: 4 languages × desktop / phone, nothing wider than the
    screen, search filters, the open button lands on the right row.
13. Billboard defaults for new users + saving current users' settings,
    Friday week, the update window / Notifications entry / Releases dot,
    and the setup guide step (see "Billboard defaults and the rollout").
    Last, once everything above works and the lesson exists to link to.
    **Built 2026-11-30:** `_ruDefaultsDecide` (app.js), 4 s after the
    plays load, once per account (synced flag `dc_rollup_defaults`):
    - current user (a data source was saved before this visit): week start,
      Singles/EPs placement and singles level written down (and pushed to
      the account); switches never saved start at RU_SETUPS.billboard; what
      they were is kept in `dc_rollup_before`; a dot on Settings → Releases
      (`dc_rel_dot`); the one-time window `ruLiveWindowOpen` (what started
      at Billboard + what it changed in their library; Keep / Show me how /
      Change them myself / Put the new ones back like before →
      `ruRolloutUndo`), and signed in a Notifications line (notice
      'rollup_live', opens the lesson) — notifications.js
      ntRollupLiveCheck, once per account (notices.rollupLive).
    - new user: the whole Billboard setup + Friday weeks.
    - the demo library never triggers it; the "coming soon" notice stops.
    The switch values now also push to the account right away
    (dcSaveConfigKey). Setup guide: shared section "How your albums count"
    (#albums) after the three tabs, linking to the lesson. The self-check
    sets the flag so it never runs there.
    Browser check (scratch ru_rollout.mjs): current user keeps own settings,
    Sunday weeks saved, new switches at Billboard, window once, undo gives
    the exact old numbers and survives a reload; new user gets Billboard +
    Friday, no window; second device with the flag: nothing redone.
Later, own project: switch 13 (versions), with its own plan.

## Billboard defaults and the rollout (user, 2026-11-28)

When everything above is done, **new users** start with the switches set
the way Billboard and the RIAA count. **Current users keep every setting they
have**; only switches that did not exist before start at the Billboard
setting for them. Anyone can change anything afterwards.

### What the rules say (looked up 2026-11-28)

| Topic | Rule | Default |
|---|---|---|
| Chart week | Billboard / Luminate track **Friday → Thursday** (since July 2015) | Friday |
| Singles → album, charts | Billboard counts an album's song streams **from the album's release on** | singles count at Charts too, Singles **Apart** (Hot 100 is separate), period charts from release day |
| Singles → album, plaques | RIAA album awards are "lifetime": plays before and after release count | early plays count on All-Time + plaques (switch 4 = today's) |
| Each song its own album | units are counted per song | switch 2 On |
| Which album | earlier plays stay with the original studio album | switch 3 = First album (by date) |
| Deluxe | Billboard folds editions into the original album | Deluxe = **Merge into the album** |
| EPs | EPs chart **with albums** on the Billboard 200 | EPs With albums; switch 1 = Album page only |
| Greatest hits | RIAA: studio album **or** best-of, never both; best-of only from its release on | switch 7 = From its release date on |
| Song on two albums | RIAA: one album only… | switch 11 = Only duets |
| …duets | …unless both are lead artists: each artist's own album can count it | (same) |
| Sharing | real charts never count one play twice | switches 9, 10 Off |
| Plaques | RIAA counts song streams toward album plaques | switch 8 = Always / follow charts (On) |
| Single plaques | RIAA single awards count the song across releases | switch 12 = Charts too (Singles Apart) |
| Versions | RIAA + Hot 100 combine remixes / versions | switch 13 — later project; Off until built |

**Not certain:** a song on an EP *and* a later album — no clear rule found.
Best guess (EPs sit with albums, so they stay separate entries) is used, and
the guide lesson says it is a guess.

Sources: Luminate "Charts" help article; Billboard 2026 streaming weights
announcement; RIAA Album Award audit requirements (2022, 2023); Billboard
interview on RIAA's lifetime album awards; Wikipedia (Hot 100, Billboard 200,
Bad 25); chartdata (April 2025 version rule).

### Timezone

The week **day** follows Billboard; the **clock** stays the device's
timezone (automatic), like today. Billboard uses US Eastern time because it
ranks one country; for users elsewhere that would push Friday's early hours
into the previous week. Anyone who wants Billboard's exact clock sets the
timezone to New York in Settings. Guide line: "Weeks run Friday to Thursday
like Billboard, on your own clock. Want Billboard's exact clock? Set the
timezone to New York."

### Keeping current users' settings (the trap)

Many settings are not saved until the user changes them — the app just uses
the default. The chart week is one: `weekStartDay = 0` (Sunday) in app.js,
and most users never set it. Changing the default to Friday would quietly
move their weeks, and every past chart, run and record with them.

**Fix:** a one-time step, before the new defaults are read: for a **current
user** (has plays, or an account / Firestore user doc, or any saved dc_
setting), write their present values down — week start, Singles / EPs
setting, singles roll-up level, and every other setting whose default
changes. Only then switch the defaults. Done once per account (a synced
"defaults version" flag), so a second device does not redo or undo it.
**New users** = no plays and no account data yet; they get the Billboard
defaults straight away.

### Telling current users (more than What's New)

Shown once per **account**, not per device:
1. **A one-time window** (the in-site warning window, never confirm()) on
   the first open after the update: what's new; nothing they set before
   changed; which new switches started at the Billboard settings; a preview
   from their own library ("12 albums go up, 3 new plaques, 2 chart #1s
   change"). Buttons: **Show me how** (opens the guide lesson) · **Keep
   Billboard settings** · **Put the new ones back like before** · **Change
   them myself** (opens Settings → Releases).
2. **A Notifications panel entry** that stays until read, linking to the
   lesson.
3. **A dot on Settings → Releases** until visited once.
4. **What's New card + changelog**, as usual.
No notification burst: certifications and records the new settings create
are marked as already told (see Safety rules).

### New users: setup guide step

A step in the setup guide (setup-guide-i18n.js / setup-scenes.js), after the
data source is connected: explains in plain words that charts count like
Billboard (Friday weeks on your clock; singles help the album from release
day; deluxes fold into the album; plaques count every play), shows the
"Sunrise" example, and walks through each switch with the ready-made setups
from the lesson ("Like Billboard" · "I stream deluxes" · "Everything counts
everywhere" · "Only the album page" · "Keep it simple"). They can keep the
defaults or change them right there; a link opens the full lesson.

### Checks

- A current user with nothing saved keeps Sunday weeks and every chart,
  run, record and plaque exactly as before the update.
- A new user gets Friday weeks and every Billboard default.
- The one-time step runs once per account; a second device neither repeats
  it nor resets it.
- "Put the new ones back like before" restores today's numbers exactly.
- The window, the Notifications entry and the dot each show once and go
  away when done; all four languages.

## Charts Guide lesson: "Releases & album counting" (user, 2026-11-28)

Built last, once every switch works, so every picture and example shows the
real app. Same shape as the other lessons in guide-lessons.js (tour →
practice → reference → quiz), placed in the **setup** area next to the
Settings lesson. Text uses the app's exact per-language labels (see
[[feedback_guide_exact_labels]] in memory) — ES / PT-BR / PT-PT in
guide-lessons.*.js.

### 1. Tour (pictures with spots)

- Settings → Releases: the release types (Album / Single / EP / Deluxe /
  Live / Soundtrack / Best-of), With albums / Apart / Left out, the
  "Album roll-up" switches, a warning and its preview line.
- The album window: total, "counted from these singles / EPs / deluxes"
  line, start-date row and Change, plaques.
- An EP window with "also counts for: Album X, EP B".
- The Albums chart next to the Singles / EPs / Deluxe charts when Apart.

### 2. The ideas, one card each, with the "Sunrise" example

One made-up artist used on every card: single 50, EP A 80, EP B 20,
Album X 30, Album Y 10 (all the song "Sunrise"), plus a deluxe with 2 shared
songs and 1 bonus song. Each card shows a small before / after table:

1. Release types and With albums / Apart / Left out.
2. Album page only vs Charts too (and why Charts too needs the type Apart
   or Left out).
3. The one-step rule: every play counts once per release, never twice,
   never passed along.
4. Each switch (1–11) on its own card: what it does, the before / after
   numbers, what moves (charts, runs, records, plaques, scores, windows),
   what never moves (artist totals, plays per day, Dank 100, Raw Data), and
   its warning text.
5. Period charts vs running totals: why an album can't chart before it
   came out, but its plaque counts the lead single's early plays.
6. The album start date: typed → found online → first play, and how to fix
   a wrong one.
7. Deluxe: "All its songs" vs "Only its new songs".
8. Turning things off: everything goes back exactly, nothing was ever
   written to the plays, the Sheet or Last.fm.

### 3. Ready-made setups ("how do I set it up for…")

Each with the exact switch positions and a picture of the result:
- **Like before** (everything off).
- **Like Billboard** (the new-user default): exactly the table in
  "Billboard defaults and the rollout", Friday weeks on your own clock.
- **I stream deluxes:** Deluxe Apart, "Only its new songs".
- **Everything counts everywhere:** 9 + 10 + 11 on (with its warnings).
- **Only the album page:** every type at Album page only, charts untouched.

### 4. Practice (challenges)

Like the other lessons: open Settings → Releases, mark a release as Deluxe,
set EPs Apart, turn a switch on and read its preview, change an album's
start date, open an EP and find its "also counts for" line, turn it all back
off. Done challenges stay done (ids never renamed).

### 5. Scenarios — searchable

A search box over a list of "what I see → why → what to change". Each entry
has the switches involved, a mini example and a button that opens the right
setting. Searched by words in the title, the answer and extra tags (e.g.
"twice", "missing", "wrong album", "plaque"). First list:

- My single's plays don't show on the album.
- The album shows the single's plays on its page but not on the chart.
- The same song shows twice on the Albums chart.
- My EP got the single's plays instead of the album.
- Two EPs climbed from the same single.
- Two albums share the same plays — is that right?
- My album charted before it came out / its debut week is wrong.
- The wrong album got the plays (studio album vs greatest hits).
- A greatest hits is climbing with my single's plays.
- My deluxe and my album both chart with the same songs.
- My deluxe is tiny and never charts.
- A plaque appeared out of nowhere after I flipped a switch.
- A plaque disappeared after I turned a switch off.
- The album window total is different from the chart row.
- The album total is lower than single + album added up.
- Chart runs or #1s changed in old weeks.
- An award nominee's plays changed (and my picks stayed).
- My Dank 100 numbers don't follow my switches.
- My other device shows different charts.
- The Tracks list doesn't add up to the album total.
- My single's numbers are the same as the song's.
- A third single charted before it came out.
- My remix counts as its own song.
- I want everything back like before.

### 6. Quiz

A few questions on the "Sunrise" numbers (e.g. "With switch 9 on, how many
plays does EP B have?"), like the other lessons' quizzes.

### Checks for the lesson

- Every number in its examples matches what the app shows for the test
  library (pictures taken from the real app after step 11).
- The scenario search finds each entry by its title words and tags, in all
  four languages.
- Every "open this setting" button lands on the right switch.
- Screen check at phone and desktop width, four languages (like the other
  lessons' screen-check script).

Each step is committed on its own, and only after it passes the search
script, the self-check (all pairs of settings) and the browser checklist.
