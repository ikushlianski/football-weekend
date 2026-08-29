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
  clubSites: ['a club\'s own website — always outranks any aggregator'],
  fallback: [
    'the home club\'s own website (calendar or match-preview page)',
    'espn.com/soccer/schedule (carries the full card, but renders times in US Eastern — convert, do not copy)',
    'en.wikipedia.org season article (reliable for who is in the division and when the season started)',
    'goal.com, sofascore.com fixtures pages',
  ],
  unreachable: [
    'bbc.com — blocks the crawler entirely',
    'kicker.de — returns HTTP 403',
    'abff.by — presents an untrusted TLS certificate',
    'legaseriea.it fixtures page — renders empty, no data in the HTML',
  ],
  belarus: ['abff.by', 'pressball.by', 'football.by', 'dinamo-minsk.by', 'torpedo.by'],
  predictor: [
    'clubelo.com (Elo club-strength ratings)',
    'theanalyst.com (Opta Supercomputer match predictions)',
    'sofascore.com match-rating pages (pre-match ratings only, never the result feed)',
  ],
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

RESERVE SOURCES. When a primary source is unreachable — and several regularly are:
${list(SOURCES.unreachable)}
work down this reserve list in order rather than dropping the fixture:
${list(SOURCES.fallback)}
Two rules when falling back. A club's own website outranks every aggregator; when they disagree,
the club is right. And a schedule rendered in a foreign time zone (ESPN shows US Eastern while
labelling it CET) must be converted, never copied — that error is worth exactly one hour and
puts the reader in front of the television at the wrong time.
Say in the report which tier each kick-off came from when it was not the official one.

Before dropping a competition as unverifiable, check the Wikipedia season article for which clubs
are actually in the division. A pairing that looks like it belongs to a lower division usually
does not: promoted clubs are the normal case, not a sign of bad data.

PREDICTOR. Every fixture gets a model-based outcome prediction, sourced only from:
${list(SOURCES.predictor)}
Give it as a probability split, e.g. \`Prediction: 48% / 27% / 25% (home / draw / away)\`,
never as a predicted scoreline — a scoreline reads exactly like a spoiler and must not appear.
Base it only on published ratings, current standings, home advantage and this week's squad news
(injuries, suspensions). Never justify a prediction with a past scoreline, a head-to-head record,
or a form string — that is exactly the spoiler this report exists to avoid. If none of the
predictor sources cover a fixture, write \`Prediction: not modelled\` rather than guessing.

Finish the report with a \`## Sources\` list of the domains actually used.`;
}
