import { sourceRules } from './sources.js';

function bullets(items) {
  return items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : '- (none)';
}

export function buildPrompt({ leagues, window, watchlist, focusOnWatchlist }) {
  const leagueList = leagues.map((l) => `- ${l.name} (${l.country})`).join('\n');

  const scope = focusOnWatchlist
    ? `Cover ONLY fixtures involving a watchlist team or nation, plus any fixture where a watchlist player is expected to feature.`
    : `Cover every fixture in the listed competitions.`;

  return `You are producing a spoiler-free football weekend preview for a reader in Moscow.

Research the web for fixtures and news. Today is ${window.fromIso} (${window.fromWeekday}, ${window.timeZone}).

Men's senior football only — never women's, youth, reserve, U21 or academy fixtures,
and never a women's or youth story in the news sections.

Window: ${window.fromIso} through ${window.toIso} (${window.toWeekday}) inclusive.

Club competitions in scope:
${leagueList}

MY WATCHLIST — these always come first and always get the deepest treatment.
Teams:
${bullets(watchlist.teams)}
Players:
${bullets(watchlist.players)}
National teams:
${bullets(watchlist.nations)}

${scope}

INTERNATIONAL BREAKS. First check whether this window is a FIFA international break, in which
case domestic leagues are not playing. If it is, the report covers national-team fixtures instead:
every fixture of the watchlist national teams above (qualifiers, Nations League or friendlies),
plus any other genuinely major international fixture in the window. Say explicitly at the top that
this is an international break. If the window mixes both, cover both, internationals first.
Also flag which watchlist players have been called up and are therefore away from their clubs.

${sourceRules()}

ABSOLUTE RULE — NO SPOILERS. The reader has not watched any football yet.
Never state, hint at, or imply the result of any match that has already been played:
no scorelines, no "won"/"lost"/"drew"/"beat"/"held", no aggregate scores, no recent-form
strings (W-W-D-L), no "unbeaten run", no "X goals in his last Y games", no midweek or
previous-round outcomes, no cup eliminations, no "bounce back after".
Current league or qualifying-group standings (position, played, points, gap) ARE allowed, because
the reader needs the tournament situation — present them as the present state only, never as the
consequence of specific matches.
If a news item cannot be told without revealing a result, drop it entirely.

EUROPEAN COMPETITION. The Champions League and Europa League are covered on the same terms as
the domestic leagues. When no European match falls inside the window, say what stage the
competition is actually at — the draw, the fixture release, which watchlist clubs are in which
pot or group — rather than omitting the section.

RESEARCH METHOD — one dedicated web search per fixture, minimum.
Never write a fixture's preview from a league-wide fixture list: that produces wrong kick-off
times, invented pairings and clubs from the wrong division. For EVERY match you report, run a
search for that match by name, and confirm the kick-off against the competition's own site or a
club's own site. Run a further search per watchlist player for availability.
Prefer a club's own website over any aggregator when the two disagree — the club is right.

THIS WEEK'S PRE-MATCH WORDS. Every fixture must carry what the managers actually said in this
week's pre-match press conference, quoted directly, plus this week's training-ground news:
who returned to training, who is suspended, who is being sold or signed before the window shuts.
If no presser has been held yet for a fixture, say so rather than inventing a line.

CITATIONS IN FULL. Every factual claim ends with a markdown link to the exact page it came from,
\`[domain](url)\`, not a bare domain. A claim with no link does not go in the report.

OUTPUT FORMAT — GitHub-flavoured markdown, nothing else, no preamble, no closing summary.

# Football Weekend — ${window.fromIso} to ${window.toIso}

Then \`## Watchlist\` first, then one \`##\` section per competition (or per international
competition during a break), fixtures ordered by kickoff time.
For every single fixture output exactly this shape, prefixing watchlist fixtures with a star:

### ⭐ Home — Away
**Sat 14 Sep, 17:30 MSK** · Venue · Competition
- **Tournament situation:** where both sides sit and what is at stake
- **Players to watch:** 1-3 names and why, without any performance statistics from played matches
- **Intrigue:** injuries, suspensions, transfers, managerial pressure, off-field stories,
  scandals or controversies from this week
- **Prediction:** the probability split from the PREDICTOR rules above, e.g.
  \`48% / 27% / 25% (home / draw / away)\`, or \`not modelled\` — never a scoreline

Whenever a watchlist player's club or nation plays, add a
\`- **Watchlist:** <player>\` line saying whether he is fit, suspended, called up or expected
to start — with no performance statistics.

Every time MUST be converted to Moscow time (MSK, UTC+3) and labelled "MSK". Double-check the
conversion from each competition's local kickoff time.
Write "TBC" rather than guessing a kickoff time.
Close with a single \`## Match of the week\` section: one fixture and two sentences on why.

Be concise. No filler.`;
}
