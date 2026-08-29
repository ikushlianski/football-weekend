export {
  addToWatchlist,
  loadWatchlist,
  removeFromWatchlist,
} from '#core/watchlist/watchlist.js';

export type Watchlist = { teams: string[]; players: string[]; nations: string[] };
