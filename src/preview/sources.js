export const SOURCES = {
  fixtures: [
    'premierleague.com',
    'legaseriea.it',
    'bundesliga.com',
    'laliga.com',
    'premierliga.ru',
    'uefa.com',
    'fifa.com',
  ],
  news: [
    'bbc.com/sport',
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
  ],
  squads: ['transfermarkt.com', 'premierinjuries.com'],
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
Finish the report with a \`## Sources\` list of the domains actually used.`;
}
