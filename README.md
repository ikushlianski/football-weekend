# football-weekend

A terminal program that prints a spoiler-free preview of the coming week of football:
every fixture in the top European leagues, kickoff times in Moscow time, and the stories
worth knowing — with the results of matches already played never mentioned.

## Usage

```
node bin/football-weekend.mjs                 # this week, EPL + Serie A + Bundesliga + La Liga
node bin/football-weekend.mjs --all-leagues   # adds the Russian Premier League
node bin/football-weekend.mjs --only-watchlist
node bin/football-weekend.mjs --refresh       # re-research instead of reusing today's cache
node bin/football-weekend.mjs --print-prompt  # see the research prompt, call nothing
```

## Watchlist

Watchlist teams, players and national teams are always covered first and in the most depth.

```
node bin/football-weekend.mjs watch
node bin/football-weekend.mjs watch add team Arsenal
node bin/football-weekend.mjs watch add player "Alexey Batrakov"
node bin/football-weekend.mjs watch add nation Ukraine
node bin/football-weekend.mjs watch remove team "Hamburger SV"
```

The list lives in `watchlist.json` and can be edited by hand.

## Predictor game

Guess a scoreline yourself, then settle it once the match has been played to see how it scored.
This is separate from the report's own model-based `Prediction:` line — this one is your own guess,
kept in `predictions.json`.

```
node bin/football-weekend.mjs predict add "Arsenal vs Chelsea" 2-1 --by Ilya --competition "Premier League" --kickoff 2026-09-05T16:00:00+03:00
node bin/football-weekend.mjs predict list
node bin/football-weekend.mjs predict settle <id> 3-2
node bin/football-weekend.mjs predict score --by Ilya
node bin/football-weekend.mjs predict leaderboard
```

`--by <name>` tags a prediction with whoever made it (defaults to `me`), so several people can log
guesses into the same `predictions.json` and be ranked separately. `predict leaderboard` sums each
predictor's settled points and shows their settled/exact/pending counts, highest score first.

Scoring, applied in this order:
- wrong result (win/draw/loss doesn't match) — **-10**
- correct result but not a draw, and goal difference correct, but not the exact score — **+15**
- correct draw, but the exact scoreline is wrong — **+20**
- exact score — **+30**
- correct result only, with neither the difference nor the score matching — **0** (not specified by
  the original rules; kept as a neutral default rather than a penalty or a bonus)

## International breaks

The report detects a FIFA international break on its own. During one it covers the watchlist
national teams' fixtures instead of the domestic leagues, and flags which watchlist players
have been called up.

## Sources

Research is confined to an allowlist: the official competition sites for kickoff times, venues and
standings, and Guardian/Sky/Athletic/Reuters/Kicker/Marca/AS/Gazzetta/Sport-Express/Championat/
Pressball/Football.by/Tribuna plus Transfermarkt for news, injuries and squads. Blogs, aggregators,
betting and tipster sites, social media and fan forums are excluded, as are every site's results,
scores, live-blog and match-report pages. Each fixture cites the domain its kickoff time came from
and the report ends with the list of domains used. The allowlist lives in `src/preview/sources.js`.

Belarusian kickoff times come only from the federation or the two watchlist clubs' own sites, since
those times are only confirmed roughly a week out and aggregators routinely carry stale ones.

A few primary sources (bbc.com, kicker.de, abff.by, legaseriea.it's fixtures page) are known to be
unreachable or empty. When that happens the research falls back, in order, to the home club's own
site, ESPN's schedule (converted out of US Eastern), the Wikipedia season article, then Goal or
Sofascore — never dropping a fixture just because the primary source failed.

Men's senior football only.

## Predictor

Every fixture also gets a model-based outcome prediction — a probability split
(`48% / 27% / 25%`, home/draw/away) rather than a scoreline — drawn only from Elo ratings
(clubelo.com), Opta's Supercomputer (theanalyst.com) and Sofascore's pre-match ratings. It's built
from ratings, standings, home advantage and this week's squad news, never from a past scoreline or
form string, so it can't leak a result. If no model covers a fixture it's marked "not modelled"
instead of guessed.

## Spoiler policy

The research prompt forbids scorelines, winners, losers, form strings and any result-derived
phrasing. Current league and qualifying-group standings are allowed, since the tournament
situation is the point of the report — they are presented as the present state, never as the
outcome of particular matches. A guard scans the finished report and warns about any line that
still looks like a result.

## How it works

Research runs through the `claude` CLI with web search. Reports are cached per day under
`.cache/`; `--refresh` bypasses the cache.

## Web UI

A React Router (framework mode, SSR) app in `web/` wraps the same core. Loaders and actions call
the same modules the CLI does, so the report, the cache and the watchlist are shared.

```
cd web && npm run dev
```

`/` builds and shows the week's preview, with league checkboxes and a watchlist-only toggle;
`/watchlist` adds and removes clubs, players and national teams.
