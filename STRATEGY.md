# Strategy — Boost make.fun's newest posts on X

## The bounty in one line

$100 over 50 paid places (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3,
6th–14th $2, 15th–50th $1). Free entry. Entries close 29 Nov 2026 06:00 UTC
(13:00 WIB); results due 13 Dec 2026. Two entries in at discovery
(29 Nov ~07:35 WIB): ria-raisah score 2, bad score 0 — a small, nearly
empty table where a few real reposts put an entry in the money.

Bounty page: https://make.fun/bounty/boost-x-daily-20261129-0000

## What actually ranks

Places rank on one number only, read by the house from X at the deadline:

    score = sum over your posts of (2 x reposts + 2 x quotes + 1 x likes)

Views break exact ties only; replies move nothing. The program in this
repo scores nothing — it only hands the house the list of posts
(`POSTS.json`). The posts are the entry. This is a METRIC board, not a
judged one: there is no judge model and no hidden judge reasons to read.

## The approach

- **One post per make.fun post, up to 4.** Each of Joni's posts quotes,
  or replies directly to, a different post of make.fun's pool
  (@makefunai posts with id >= 2126464138864152907, the floor post:
  the Black Friday deal-finder post). A plain repost, a post that only
  links make.fun's post, or a reply under someone else's reply is tied
  to nothing and is refused.
- **Each post written for the pool post it answers.** No template pasted
  under every post: one concrete hook per post, taken from what that
  make.fun post actually says (a number, a name, a specific scene).
  The 4 targets, verified via FxTwitter's public read 29 Nov ~07:50 WIB:
  Snag / Benjamin Chen, $30K MRR (2126802318142456025); Frontrun /
  Jon Gall, $10K+ MRR (2126777270366880026); the deal-finder floor post
  itself, $250 across 20 places (2126464138864152907); and the next new
  @makefunai post, if one appears before the deadline. Excluded on
  purpose: the Black Friday deals post and the Thankful results post
  (both below the floor), and make.fun's reply to @Irvan_Br (a reply to
  another account is not a pool post).
- **Ask for the counted engagement, in own words.** Reposts and quotes
  count double, so each post invites a repost/quote with a take
  attached ("quote this with your pick") rather than only a like.
- **Every post carries make.fun (written out) and/or @makefunai plus
  one of the account's play codes, in its own words.** On a reply the
  "Replying to @makefunai" X adds does not count — the tag must be in
  the reply text itself. All 4 drafts are quotes (a plain repost has no
  address to hand in).
- **All posts from @ci3hu1, public, posted by Joni himself** (Muse does
  not touch his X account since 20 Nov 2026), at/after the opening
  (29 Nov 00:00 UTC / 07:00 WIB) and before the deadline. Posts stay up
  and the account stays public until the results are out — a post gone
  at the deadline's reading adds 0.
- **No bought, botted or self-made engagement.** Never repost, quote or
  like our own posts from our own or coordinated accounts — that
  disqualifies the entry outright. Engagement must be organic.

## What this repo does

- `main.ts` (Node 22, stdlib only): validates `POSTS.json` (1–4 real
  X post addresses) and copies it to the grader's output location,
  mode 0644. It computes no score.
- `POSTS.json`: the list of Joni's post addresses. Placeholder until he
  posts; replaced with the real addresses (copy-link from each post)
  before submit.
- `DRAFTS.md`: the 4 quote texts with their target pool posts, each
  length-verified at ≤280 characters.
- `tests/`: `node --test` suite for the copy + validation behaviour.

## Status

- v1 skeleton built 29 Nov 2026 ~08:15 WIB (this run). Kit check and
  submit are NOT done: they wait for Joni to post the drafted quotes
  from @ci3hu1 and hand back the post links, then POSTS.json is filled
  in, the bundle is made, the kit check is run, and the exact entry is
  presented for his 'Setuju' before any submit.
- Quota checked 29 Nov ~07:35 WIB: can_submit true, day-cap 6 left,
  0 entries made, no entry fee.
