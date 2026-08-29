import { parseArgs } from 'node:util';
import { DEFAULT_LEAGUE_KEYS, LEAGUES, resolveLeagues } from '../preview/leagues.js';
import { weekendWindow } from '../preview/weekend-window.js';
import { buildPrompt } from '../preview/build-prompt.js';
import { runClaude } from '../preview/run-claude.js';
import { findSpoilers } from '../preview/spoiler-guard.js';
import { readCache, writeCache } from '../preview/cache.js';
import { addToWatchlist, loadWatchlist, removeFromWatchlist } from '../watchlist/watchlist.js';
import { addPrediction, leaderboard, loadPredictions, settlePrediction, totalScore } from '../predictions/predictions.js';

const HELP = `football-weekend — spoiler-free weekly preview of the top European leagues

Usage
  football-weekend [options]              build this week's preview
  football-weekend watch                  show the watchlist
  football-weekend watch add <team|player|nation> <name>
  football-weekend watch remove <team|player|nation> <name>
  football-weekend predict add "<Home> vs <Away>" <homeGoals>-<awayGoals> [--by <name>] [--competition <name>] [--kickoff <iso>]
  football-weekend predict list
  football-weekend predict settle <id> <homeGoals>-<awayGoals>
  football-weekend predict score [--by <name>]
  football-weekend predict leaderboard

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

function parseScore(text, label) {
  const match = /^(\d+)\s*[-:]\s*(\d+)$/.exec((text ?? '').trim());

  if (!match) {
    throw new Error(`Expected a score like 2-1 for ${label}, got "${text}"`);
  }

  return { home: Number(match[1]), away: Number(match[2]) };
}

function renderPrediction(p) {
  const status = p.points === null
    ? 'pending'
    : `settled ${p.actualHome}-${p.actualAway} → ${p.points >= 0 ? '+' : ''}${p.points} pts`;

  return `${p.id.slice(0, 8)}  [${p.by ?? 'me'}] ${p.home} vs ${p.away} — guessed ${p.guessHome}-${p.guessAway} (${status})`;
}

function renderLeaderboard(rows) {
  if (rows.length === 0) return '(no predictions yet)';

  return rows
    .map((r, i) => `${i + 1}. ${r.by} — ${r.points} pts (${r.settled} settled, ${r.exact} exact, ${r.pending} pending)`)
    .join('\n');
}

async function handlePredict(argv) {
  const [action, ...rest] = argv;

  if (action === 'list' || !action) {
    const predictions = await loadPredictions();

    console.log(predictions.length > 0 ? predictions.map(renderPrediction).join('\n') : '(no predictions yet)');

    return 0;
  }

  if (action === 'score') {
    const { values } = parseArgs({ args: rest, options: { by: { type: 'string' } }, allowPositionals: false });

    console.log(`Total${values.by ? ` for ${values.by}` : ''}: ${await totalScore(values.by)} pts`);

    return 0;
  }

  if (action === 'leaderboard') {
    console.log(renderLeaderboard(await leaderboard()));

    return 0;
  }

  if (action === 'add') {
    const { values, positionals } = parseArgs({
      args: rest,
      options: { competition: { type: 'string' }, kickoff: { type: 'string' }, by: { type: 'string' } },
      allowPositionals: true,
    });
    const [matchup, scoreText] = positionals;

    if (!matchup || !scoreText || !matchup.includes(' vs ')) {
      console.error('Usage: football-weekend predict add "<Home> vs <Away>" <homeGoals>-<awayGoals> [--by <name>] [--competition <name>] [--kickoff <iso>]');

      return 1;
    }

    const [home, away] = matchup.split(' vs ').map((s) => s.trim());
    const { home: guessHome, away: guessAway } = parseScore(scoreText, 'the guess');
    const prediction = await addPrediction({
      by: values.by,
      competition: values.competition,
      home,
      away,
      kickoff: values.kickoff,
      guessHome,
      guessAway,
    });

    console.log(`Added: ${renderPrediction(prediction)}`);

    return 0;
  }

  if (action === 'settle') {
    const [id, scoreText] = rest;

    if (!id || !scoreText) {
      console.error('Usage: football-weekend predict settle <id> <homeGoals>-<awayGoals>');

      return 1;
    }

    const { home: actualHome, away: actualAway } = parseScore(scoreText, 'the actual result');
    const prediction = await settlePrediction(id, { actualHome, actualAway });

    console.log(`Settled: ${renderPrediction(prediction)}`);

    return 0;
  }

  console.error('Usage: football-weekend predict [add|list|settle|score|leaderboard]');

  return 1;
}

export async function main(argv) {
  if (argv[0] === 'watch') {
    return handleWatch(argv.slice(1));
  }

  if (argv[0] === 'predict') {
    return handlePredict(argv.slice(1));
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
