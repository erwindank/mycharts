# Board boost — build plan (2026-11-28)

Goal: get more people using the Board (board.js) and give them reasons to post.

The user picked 16 of the 20 ideas: **2, 3, 4, 5, 6, 7, 8, 9, 10 (with a link to
join the Dank 100), 11, 12, 13, 15, 16, 18, 20**. Not picked (for now): 1 Board
peek on the home page, 14 mini profile card, 17 @mentions, 19 weekly digest.

What the Board already has: categories, upvotes, replies, statuses, moderator
pin/delete/category, pictures, emoji, smart-playlist cards (a tail code at the
end of the body), search/sort/filter, and reply + status alerts in
notifications.js.

## Ground rules

- All Board logic stays in `dankcharts/board.js` (prefix `bd`, CSS `.bd-*`),
  with small hooks in app.js, notifications.js, dank100.js and the changelog.
- Anything built from your listening (Discuss this, Share to Board, Dank 100
  join) works for all 3 sources: Last.fm, Google Sheets, uploaded files.
- **Firestore rules change once.** Step 1 adds every new field at the same time,
  so the rules get pasted into Firebase Console only once. Until they are
  pasted, the new buttons fail with "That didn't save".
- Strings go in translations.js plus ES / pt-BR / pt-PT, using the app's exact
  labels. Chart in Spanish = ranking.
- Bump `?v=` on every file I edit. Leave comments in the code.
- Confirmations open the in-site warning window, never `confirm()`.

## New data (all added in step 1)

On a post (`boardPosts/{id}`):
- `reactions` — `{ '🔥': [uid…], '😂': […], '🎯': […], '💯': […] }`, also on replies.
- `followers` — `[uid…]`. The author follows their own post automatically.
- `poll` — `{ options: ['…', …] (2–4), votes: { uid: index } }`, optional.
- `solvedReply` — id of the best answer (questions only, set by the author).
- `kind` — `'weekly'` or `'d100'` for automatic posts (step 10/11), else missing.
- New categories: `showchart` (Show your chart), `recs` (Recommendations),
  `hottake` (Hot takes).

New collections:
- `boardPredictions/{week}_{uid}` — `{ uid, week, pick: {title, artist}, at }`.
  One per person per week, editable until entries close.
- `boardProfiles/{uid}` — counts for badges (posts, replies, best answers,
  ideas shipped, predictions right). Written by the Cloudflare function, not
  the browser, so nobody can fake them.

Rules: people may add/remove only their **own** uid in reactions, followers
and poll votes. Only the question's author (or a moderator) sets `solvedReply`.
Automatic posts are written by the Cloudflare function with the service account.

## Steps (commit each)

1. **Rules + groundwork** — all new fields and collections in
   firestore.rules, board.js reads them safely when missing (old posts).
   You paste the rules once.
2. **New categories + first visit (8, 20)** — Show your chart / Recommendations
   / Hot takes chips and picker. Friendly empty state, a pinned welcome post and
   a "Say hi 👋" thread (made by a moderator click), one-tap starter prompts
   inside the empty composer ("My #1 this week is…", "Anyone know a song like…").
3. **Reactions (12)** — 🔥 😂 🎯 💯 under posts and replies, one tap, counts,
   your own one is lit. Upvotes stay as they are.
4. **Polls (9)** — "Add a poll" in the composer, 2–4 options. Results bar after
   you vote, change your vote any time, author can close the poll.
5. **Follow a post + "your idea is live" (18, 5)** — Follow button on every
   post. Followers get alerts for new replies and status changes. When a
   suggestion turns **done**, the author, everyone who voted, and the followers
   get "💡 An idea you backed is live!" with a link.
6. **Best answer (16)** — on questions, the author marks one reply as the
   answer: ✓ Solved on the post, the reply moves to the top with a highlight,
   the helper gets credit (counts toward step 13).
7. **Unread dot (2)** — small count on the Board tab for new posts and new
   replies on posts you follow since your last visit. One cheap query
   (newest `lastActivity`, limit 20), checked on load and every few minutes,
   not the whole board.
8. **Discuss this (3)** — "Discuss on the Board" in the song, album and artist
   windows, chart weeks, Dank 100 rows and award categories. Opens the
   composer with the item attached as a card (tail code like the smart
   playlists: `⟦dc-item:…⟧`). The window also shows "2 posts about this" if
   any exist.
9. **Share to Board (7)** — "Post to Board" next to Share on weekly charts,
   stat cards and share pictures. Posts the picture (existing picture upload)
   plus a top-10 card you can tap to see the list. Defaults to the new Show
   your chart category.
10. **Weekly topic (6)** — every Monday a new pinned topic ("Your #1 this
    week and why?", "Most underrated album of 2026?"…) from a list of ~60 I'll
    write. Made by the Cloudflare function the first time someone opens the
    Board that week (like the Dank 100 build), posted as "dankcharts". Last
    week's topic gets unpinned. Moderators can swap the topic.
11. **Dank 100 thread (10)** — when a new Dank 100 is built, the function posts
    a thread: new #1, top debuts, biggest jumps, with a "See the chart" button
    and a **"Join the Dank 100"** button (opens the send window / auto-send
    switch; signed-out people get the sign-in prompt first).
12. **Predictions (11)** — inside the Dank 100 thread: "Predict next week's #1".
    Pick from this week's top 20 or search your library. Closes when entries
    close (Sunday). Next Monday's thread shows who got it right. A season
    table of correct picks.
13. **Badges (13)** — small badges by names on the Board: First post, 10
    replies, Idea shipped, Helper (best answers), Top voter, Oracle (3 right
    predictions), plus a badge shelf in your Board corner. Counts come from
    `boardProfiles`, filled by the function.
14. **What's New + changelog links (4, 15)** — What's New cards can carry a
    Board post: "Tell us what you think →" opens it. Changelog entries can
    carry the post that suggested them: "💡 Idea from Ana on the Board" with a
    link. Moderators get a "Link to changelog" helper when they mark done.
15. **Languages + changelog + What's New + Charts Guide** — ES / pt-BR / pt-PT
    strings, changelog entries, one What's New card, Guide card update,
    privacy.html line for reactions/polls/predictions.

## Decisions made without asking (easy to change)

- Four reactions only (🔥 😂 🎯 💯), so it stays tidy.
- Automatic posts are by "dankcharts" with the logo as picture.
- Weekly topic list is written by me; you can edit it in the function.
- Predictions are for the Dank 100 #1 song only (not artists/albums).
- Badges are shown on the Board only, not elsewhere in the app.

## Status (2026-11-28): all 15 steps built and committed, not pushed

Before pushing: paste `dankcharts/firestore.rules` into Firebase Console →
Firestore → Rules. Without it every new Board write (reactions, polls,
follows, best answer, predictions, new categories) fails with "That didn't
save". The Cloudflare function needs no new secrets (it reuses FB_SA_EMAIL /
FB_SA_KEY from the Dank 100).

Changes from the plan while building:
- Welcome: a dismissable welcome card (not a pinned post), plus a "Say hi"
  thread the server makes once (kind 'hello').
- Badges: one public doc `boardStats/all` (not a collection of profiles), so
  one read shows every badge on screen. Counted at most hourly by
  POST /board/tick, which a signed-in visitor's Board triggers every 5 min.
- Badge rules: First post (1 post), Chatty (10 replies), Idea shipped (a
  suggestion marked Done), Helper (a best answer on someone else's question),
  Top voter (25 upvotes given), Oracle (3 Dank 100 #1s called).
- Weekly topics: 52 questions in translations (bb_topic_0…51), the week of
  23 Nov 2026 shows topic 0. Moderators can swap to the next one.
- What's New card "A livelier Board" has no `board:` thread yet: once a
  feedback post exists, add `board: "<post id>"` to its card in changelog.js.
- Tests: C:/tmp/bb_fake.mjs (fake Firestore), bb_t1…bb_t8.mjs (browser),
  bb_fn_test.mjs (the function, with a fake Firestore REST + throwaway key).
