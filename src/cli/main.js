import { parseArgs } from 'node:util';
import { DEFAULT_LEAGUE_KEYS, LEAGUES, resolveLeagues } from '../preview/leagues.js';
import { weekendWindow } from '../preview/weekend-window.js';
import { buildPrompt } from '../preview/build-prompt.js';
import { runClaude } from '../preview/run-claude.js';
import { findSpoilers } from '../preview/spoiler-guard.js';
import { readCache, writeCache } from '../preview/cache.js';
import { addToWatchlist, loadWatchlist, removeFromWatchlist } from '../watchlist/watchlist.js';

const HELP = `football-weekend — spoiler-free weekly preview of the top European leagues

Usage
  football-weekend [options]              build this week's preview
  football-weekend watch                  show the watchlist
  football-weekend watch add <team|player|nation> <name>
  football-weekend watch remove <team|player|nation> <name>

Options
  --leagues <keys>   comma-separated: ${Object.keys(LEAGUES).join(', ')} (default: ${DEFAULT_LEAGUE_KEYS.join(',')})
  --all-leagues      include every known league, Russian Premier League included
  --only-watchlist   restrict the report to watchlist teams, nations and players
  --refresh          ignore the cached report and research again
  --model <id>       model for the research pass (default: claude-sonnet-5)
  --print-prompt     print the research prompt and exit, without calling out
  -h, --help         this text
`;

function renderWatchlist(watchlist) {
  const section = (title, items) =>
    `${title}:\n${items.length > 0 ? items.map((i) => `  - ${i}`).join('\n') : '  (none)'}`;

  return [
    section('Teams', watchlist.teams),
    section('Players', watchlist.players),
    section('National teams', watchlist.nations),
  ].join('\n');
}

async function handleWatch(argv) {
  const [action, kind, ...rest] = argv;
  const name = rest.join(' ').trim();

  if (!action) {
    console.log(renderWatchlist(await loadWatchlist()));

    return 0;
  }

  if (!['add', 'remove'].includes(action) || !kind || !name) {
    console.error('Usage: football-weekend watch [add|remove] <team|player|nation> <name>');

    return 1;
  }

  const mutate = action === 'add' ? addToWatchlist : removeFromWatchlist;
  const { watchlist, changed } = await mutate(kind, name);

  console.log(changed ? `${action === 'add' ? 'Added' : 'Removed'} ${kind}: ${name}\n` : `No change — ${name} ${action === 'add' ? 'is already on' : 'is not on'} the watchlist.\n`);
  console.log(renderWatchlist(watchlist));

  return 0;
}

export async function main(argv) {
  if (argv[0] === 'watch') {
    return handleWatch(argv.slice(1));
  }

  const { values } = parseArgs({
    args: argv,
    options: {
      leagues: { type: 'string' },
      'all-leagues': { type: 'boolean', default: false },
      'only-watchlist': { type: 'boolean', default: false },
      refresh: { type: 'boolean', default: false },
      model: { type: 'string', default: 'claude-sonnet-5' },
      'print-prompt': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP);

    return 0;
  }

  const leagueKeys = values['all-leagues']
    ? Object.keys(LEAGUES)
    : (values.leagues?.split(',').map((k) => k.trim()).filter(Boolean) ?? DEFAULT_LEAGUE_KEYS);

  const leagues = resolveLeagues(leagueKeys);
  const window = weekendWindow();
  const watchlist = await loadWatchlist();
  const prompt = buildPrompt({ leagues, window, watchlist, focusOnWatchlist: values['only-watchlist'] });

  if (values['print-prompt']) {
    console.log(prompt);

    return 0;
  }

  const cacheKey = `${window.fromIso}-${leagueKeys.join('-')}${values['only-watchlist'] ? '-watchlist' : ''}`;
  const cached = values.refresh ? null : await readCache(cacheKey);

  let report = cached;

  if (!report) {
    process.stderr.write(`Researching ${leagues.length} competitions for ${window.fromIso} → ${window.toIso}…\n`);
    report = await runClaude(prompt, { model: values.model });
    const path = await writeCache(cacheKey, report);
    process.stderr.write(`Cached at ${path}\n\n`);
  } else {
    process.stderr.write('Showing the cached report — pass --refresh to research again.\n\n');
  }

  console.log(report);

  const spoilers = findSpoilers(report);

  if (spoilers.length > 0) {
    process.stderr.write(`\n⚠️  ${spoilers.length} line(s) may contain a result. Review before trusting:\n`);
    spoilers.slice(0, 10).forEach(({ number, line }) => process.stderr.write(`  L${number}: ${line}\n`));
  }

  return 0;
}
