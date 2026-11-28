# Album roll-up switches — pre-evaluation and plan

Written 2026-11-23. Step 1 (the gaps) is done; none of the switches are
built yet. Switches 9–11 and the one-step rule added 2026-11-28.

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
*All its songs / Only its new songs*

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
- **Check:** a deluxe with 2 shared + 1 bonus song — "All": deluxe = all
  three, album gains the two shared; "Only new": deluxe = bonus only, album =
  its own + the shared deluxe plays, no song counted twice anywhere.

### 7. Greatest hits and compilations get single plays
*On / Off (suggested default: off)*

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
2. Settings: new "Album roll-up" group with the switches, all set to today's
   behaviour, plus the preview.
3. "Only real albums take plays" fix (singles never feed an EP / deluxe,
   bonus-song singles still go to the deluxe), built as the one-step
   per-play list so switches 9–11 slot into it later.
4. Switch 2 (each song its own album) and 3 (which album).
5. Switch 7 (compilations).
6. Switch 1 (EPs).
7. Switch 4 (plays before release).
8. Switch 8 (certifications setting).
9. Deluxe release type (5) and what a deluxe counts (6).
10. Switches 9, 10 and 11 (sharing between releases).
11. No-burst notifications, album window "where these plays come from" line,
    translations (ES / PT), What's New card, changelog.
12. Charts Guide lesson "Releases & album counting" (see below), in all four
    languages, with its scenario search.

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
- **Like a real album chart:** singles + EPs count for the album, Apart,
  from release day on, first album wins, compilations off.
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
