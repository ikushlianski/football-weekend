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

## International breaks

The report detects a FIFA international break on its own. During one it covers the watchlist
national teams' fixtures instead of the domestic leagues, and flags which watchlist players
have been called up.

## Sources

Research is confined to an allowlist: the official competition sites for kickoff times, venues and
standings, and BBC/Guardian/Sky/Athletic/Reuters/Kicker/Marca/AS/Gazzetta/Sport-Express/Championat
plus Transfermarkt for news, injuries and squads. Blogs, aggregators, betting and tipster sites,
social media and fan forums are excluded, as are every site's results, scores, live-blog and
match-report pages. Each fixture cites the domain its kickoff time came from and the report ends
with the list of domains used. The allowlist lives in `src/preview/sources.js`.

Men's senior football only.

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
