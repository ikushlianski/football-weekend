import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const WATCHLIST_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../../watchlist.json');

const KEY_BY_KIND = { team: 'teams', player: 'players', nation: 'nations' };

const SEED = {
  teams: ['Arsenal', 'Hamburger SV', 'Dinamo Minsk', 'Torpedo-BelAZ Zhodino'],
  players: ['Alexey Batrakov', 'Mykhailo Mudryk'],
  nations: ['Belarus', 'England', 'Ukraine'],
};

export async function loadWatchlist() {
  try {
    const parsed = JSON.parse(await readFile(WATCHLIST_PATH, 'utf8'));

    return { teams: parsed.teams ?? [], players: parsed.players ?? [], nations: parsed.nations ?? [] };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;

    await saveWatchlist(SEED);

    return SEED;
  }
}

export async function saveWatchlist(watchlist) {
  await writeFile(WATCHLIST_PATH, `${JSON.stringify(watchlist, null, 2)}\n`, 'utf8');
}

function keyFor(kind) {
  const key = KEY_BY_KIND[kind];

  if (!key) {
    throw new Error(`Expected one of ${Object.keys(KEY_BY_KIND).join(', ')} — got "${kind}"`);
  }

  return key;
}

export async function addToWatchlist(kind, name) {
  const key = keyFor(kind);
  const watchlist = await loadWatchlist();

  if (watchlist[key].some((entry) => entry.toLowerCase() === name.toLowerCase())) {
    return { watchlist, changed: false };
  }

  watchlist[key] = [...watchlist[key], name];
  await saveWatchlist(watchlist);

  return { watchlist, changed: true };
}

export async function removeFromWatchlist(kind, name) {
  const key = keyFor(kind);
  const watchlist = await loadWatchlist();
  const next = watchlist[key].filter((entry) => entry.toLowerCase() !== name.toLowerCase());
  const changed = next.length !== watchlist[key].length;

  watchlist[key] = next;
  await saveWatchlist(watchlist);

  return { watchlist, changed };
}
