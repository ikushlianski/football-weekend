import { DEFAULT_LEAGUE_KEYS, LEAGUES, resolveLeagues } from '#core/preview/leagues.js';
import { weekendWindow } from '#core/preview/weekend-window.js';
import { buildPrompt } from '#core/preview/build-prompt.js';
import { runClaude } from '#core/preview/run-claude.js';
import { findSpoilers } from '#core/preview/spoiler-guard.js';
import { readCache, writeCache } from '#core/preview/cache.js';
import { loadWatchlist } from '#core/watchlist/watchlist.js';

export type PreviewRequest = {
  leagueKeys: string[];
  onlyWatchlist: boolean;
  refresh: boolean;
};

export type Spoiler = { number: number; line: string };

export type Preview = {
  markdown: string | null;
  window: ReturnType<typeof weekendWindow>;
  leagueKeys: string[];
  onlyWatchlist: boolean;
  fromCache: boolean;
  spoilers: Spoiler[];
};

export const leagueOptions = Object.entries(LEAGUES).map(([key, league]) => ({
  key,
  name: (league as { name: string }).name,
}));

export function defaultLeagueKeys(): string[] {
  return [...DEFAULT_LEAGUE_KEYS];
}

function cacheKeyFor({ leagueKeys, onlyWatchlist }: PreviewRequest, fromIso: string) {
  return `${fromIso}-${[...leagueKeys].sort().join('-')}${onlyWatchlist ? '-watchlist' : ''}`;
}

export async function getPreview(request: PreviewRequest): Promise<Preview> {
  const window = weekendWindow();
  const key = cacheKeyFor(request, window.fromIso);
  const cached = request.refresh ? null : await readCache(key);
  const base = { window, leagueKeys: request.leagueKeys, onlyWatchlist: request.onlyWatchlist };

  if (cached) {
    return { ...base, markdown: cached, fromCache: true, spoilers: findSpoilers(cached) };
  }

  if (!request.refresh) {
    return { ...base, markdown: null, fromCache: false, spoilers: [] };
  }

  const leagues = resolveLeagues(request.leagueKeys);
  const watchlist = await loadWatchlist();
  const markdown: string = await runClaude(
    buildPrompt({ leagues, window, watchlist, focusOnWatchlist: request.onlyWatchlist }),
  );

  await writeCache(key, markdown);

  return { ...base, markdown, fromCache: false, spoilers: findSpoilers(markdown) };
}
