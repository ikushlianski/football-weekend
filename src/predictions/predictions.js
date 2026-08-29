import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { scoreGuess } from './scoring.js';

const PREDICTIONS_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../../predictions.json');

export async function loadPredictions() {
  try {
    const parsed = JSON.parse(await readFile(PREDICTIONS_PATH, 'utf8'));

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;

    return [];
  }
}

async function savePredictions(predictions) {
  await writeFile(PREDICTIONS_PATH, `${JSON.stringify(predictions, null, 2)}\n`, 'utf8');
}

export async function addPrediction({ by, competition, home, away, kickoff, guessHome, guessAway }) {
  const predictions = await loadPredictions();
  const prediction = {
    id: randomUUID(),
    by: by ?? 'me',
    competition: competition ?? null,
    home,
    away,
    kickoff: kickoff ?? null,
    guessHome,
    guessAway,
    actualHome: null,
    actualAway: null,
    points: null,
    createdAt: new Date().toISOString(),
  };

  await savePredictions([...predictions, prediction]);

  return prediction;
}

function findById(predictions, idOrPrefix) {
  const matches = predictions.filter((p) => p.id === idOrPrefix || p.id.startsWith(idOrPrefix));

  if (matches.length === 0) {
    throw new Error(`No prediction matches id "${idOrPrefix}"`);
  }

  if (matches.length > 1) {
    throw new Error(`"${idOrPrefix}" matches ${matches.length} predictions — use a longer id`);
  }

  return matches[0];
}

export async function settlePrediction(idOrPrefix, { actualHome, actualAway }) {
  const predictions = await loadPredictions();
  const prediction = findById(predictions, idOrPrefix);

  prediction.actualHome = actualHome;
  prediction.actualAway = actualAway;
  prediction.points = scoreGuess({
    guessHome: prediction.guessHome,
    guessAway: prediction.guessAway,
    actualHome,
    actualAway,
  });

  await savePredictions(predictions);

  return prediction;
}

export async function totalScore(by) {
  const predictions = await loadPredictions();

  return predictions
    .filter((p) => !by || p.by === by)
    .reduce((sum, p) => sum + (p.points ?? 0), 0);
}

export async function leaderboard() {
  const predictions = await loadPredictions();
  const byPredictor = new Map();

  for (const p of predictions) {
    const name = p.by ?? 'me';
    const entry = byPredictor.get(name) ?? { by: name, points: 0, settled: 0, pending: 0, exact: 0 };

    if (p.points === null) {
      entry.pending += 1;
    } else {
      entry.points += p.points;
      entry.settled += 1;
      if (p.points === 30) entry.exact += 1;
    }

    byPredictor.set(name, entry);
  }

  return [...byPredictor.values()].sort((a, b) => b.points - a.points || b.exact - a.exact);
}
