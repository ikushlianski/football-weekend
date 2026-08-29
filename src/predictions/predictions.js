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

export async function addPrediction({ competition, home, away, kickoff, guessHome, guessAway }) {
  const predictions = await loadPredictions();
  const prediction = {
    id: randomUUID(),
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

export async function totalScore() {
  const predictions = await loadPredictions();

  return predictions.reduce((sum, p) => sum + (p.points ?? 0), 0);
}
