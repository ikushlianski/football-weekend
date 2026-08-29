function outcomeOf(home, away) {
  if (home > away) return 'home';
  if (home < away) return 'away';

  return 'draw';
}

// Scoring rules (highest tier wins):
//   wrong result (win/draw/loss)      -10
//   correct result, wrong everything    0  (not specified by the rules given; the safe no-op default)
//   correct goal difference, non-draw  15
//   correct draw, wrong scoreline      20
//   exact score                        30
export function scoreGuess({ guessHome, guessAway, actualHome, actualAway }) {
  const guessOutcome = outcomeOf(guessHome, guessAway);
  const actualOutcome = outcomeOf(actualHome, actualAway);

  if (guessOutcome !== actualOutcome) return -10;
  if (guessHome === actualHome && guessAway === actualAway) return 30;
  if (actualOutcome === 'draw') return 20;
  if (guessHome - guessAway === actualHome - actualAway) return 15;

  return 0;
}
