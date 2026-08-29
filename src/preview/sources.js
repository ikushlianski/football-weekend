export const SOURCES = {
  fixtures: [
    'premierleague.com',
    'legaseriea.it',
    'bundesliga.com',
    'laliga.com',
    'premierliga.ru',
    'uefa.com',
    'fifa.com',
    'abff.by',
  ],
  news: [
    'theguardian.com/football',
    'skysports.com/football',
    'theathletic.com',
    'reuters.com/sports/soccer',
    'kicker.de',
    'marca.com',
    'as.com',
    'gazzetta.it',
    'sport-express.ru',
    'championat.com',
    'pressball.by',
    'football.by',
    'by.tribuna.com',
  ],
  squads: ['transfermarkt.com', 'premierinjuries.com'],
  belarus: ['abff.by', 'pressball.by', 'football.by', 'dinamo-minsk.by', 'torpedo.by'],
};

export function sourceRules() {
  const list = (items) => items.map((item) => `  - ${item}`).join('\n');

  return `SOURCES — use these and nothing else. If a claim is not supported by one of them, drop it.

Kickoff times, venues and standings come from the official competition site, which is authoritative:
${list(SOURCES.fixtures)}

News, injuries, suspensions, transfers, managerial and off-field stories:
${list(SOURCES.news)}

Squad, contract and injury reference:
${list(SOURCES.squads)}

Never use blogs, aggregators, betting or tipster sites, social-media posts, fan forums, or
prediction/preview-spam sites. Never use a site's results, scores, live-blog, match-report or
league-table-with-form pages — open its fixtures, calendar, news and squad pages only, and if a
results table appears anyway, do not carry any of it into the report.
Every fixture line ends with a \`· source: <domain>\` for the kickoff time, and every intrigue
bullet that makes a factual claim names its domain in brackets.
BELARUSIAN PREMIER LEAGUE — kick-off times there are only fixed roughly a week before the round,
and search engines and aggregators routinely carry a stale or invented time. Take a Belarusian
kick-off ONLY from the federation or the club itself:
${list(SOURCES.belarus)}
If the time is not published on one of those, write "TBC — not yet fixed" and say so plainly;
never fill it in from a search snippet, an aggregator or a betting site. Name the source and the
date the time was published.

Finish the report with a \`## Sources\` list of the domains actually used.`;
}
