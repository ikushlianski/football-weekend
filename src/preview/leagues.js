export const LEAGUES = {
  epl: { name: 'English Premier League', country: 'England', default: true },
  seriea: { name: 'Serie A', country: 'Italy', default: true },
  bundesliga: { name: 'Bundesliga', country: 'Germany', default: true },
  laliga: { name: 'La Liga', country: 'Spain', default: true },
  rpl: { name: 'Russian Premier League', country: 'Russia', default: false },
  bvl: { name: 'Belarusian Premier League (Vysheyshaya Liga)', country: 'Belarus', default: true },
  ucl: { name: 'UEFA Champions League', country: 'Europe', default: true },
  uel: { name: 'UEFA Europa League', country: 'Europe', default: true },
};

export const DEFAULT_LEAGUE_KEYS = Object.entries(LEAGUES)
  .filter(([, league]) => league.default)
  .map(([key]) => key);

export function resolveLeagues(keys) {
  const unknown = keys.filter((key) => !LEAGUES[key]);

  if (unknown.length > 0) {
    throw new Error(`Unknown league(s): ${unknown.join(', ')}. Known: ${Object.keys(LEAGUES).join(', ')}`);
  }

  return keys.map((key) => ({ key, ...LEAGUES[key] }));
}
